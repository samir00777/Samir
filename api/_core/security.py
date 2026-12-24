"""What protects the API: request rules, response headers, visitor hashing."""

import hashlib
import hmac
import json
import logging
import time
from datetime import UTC, datetime

import sentry_sdk
from starlette.datastructures import Headers, MutableHeaders
from starlette.requests import HTTPConnection
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from api._core.config import Settings
from api._core.errors import ApiError, error_response, internal_error

MAX_BODY_BYTES = 16 * 1024
NO_STORE = "no-store"
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
}

log = logging.getLogger("api")


def client_ip(connection: HTTPConnection, settings: Settings) -> str:
    """The visitor's address. The header is trusted only on Vercel, which always sets it itself."""
    if settings.vercel:
        forwarded = connection.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return connection.client.host if connection.client else "unknown"


def visitor_hash(connection: HTTPConnection, settings: Settings) -> str:
    """Tells visitors apart without keeping their address."""
    salt = settings.ip_hash_salt.get_secret_value()
    return hmac.new(
        salt.encode(), client_ip(connection, settings).encode(), hashlib.sha256
    ).hexdigest()


class SafetyMiddleware:
    """The outermost layer: headers on every answer, one log line, and no stack trace ever."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = time.perf_counter()
        status = 0

        async def send_with_headers(message: Message) -> None:
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                headers = MutableHeaders(scope=message)
                for name, value in SECURITY_HEADERS.items():
                    headers.setdefault(name, value)
                headers.setdefault("Cache-Control", NO_STORE)
            await send(message)

        try:
            await self.app(scope, receive, send_with_headers)
        except Exception as error:
            sentry_sdk.capture_exception(error)
            log.exception("unhandled error")
            if status:
                raise  # The answer has already started, so it can only be cut off.
            await error_response(internal_error())(scope, receive, send_with_headers)
        finally:
            log.info(
                "request",
                extra={
                    "method": scope["method"],
                    "path": scope["path"],
                    "status": status,
                    "ms": round((time.perf_counter() - started) * 1000),
                },
            )


class RequestRulesMiddleware:
    """JSON only, and never more than 16 KB."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope["method"] not in {"POST", "PUT", "PATCH"}:
            await self.app(scope, receive, send)
            return

        media_type = Headers(scope=scope).get("content-type", "").split(";")[0].strip().lower()
        if media_type != "application/json":
            error = ApiError(415, "json_only", "Send the request as application/json.")
            await error_response(error)(scope, receive, send)
            return

        # The size header can be missing or wrong, so the body itself is counted.
        body = bytearray()
        more = True
        while more:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body += message.get("body", b"")
            more = message.get("more_body", False)
            if len(body) > MAX_BODY_BYTES:
                error = ApiError(413, "too_large", "The request is larger than 16 KB.")
                await error_response(error)(scope, receive, send)
                return

        delivered = False

        async def replay() -> Message:
            nonlocal delivered
            if delivered:
                return await receive()
            delivered = True
            return {"type": "http.request", "body": bytes(body), "more_body": False}

        await self.app(scope, replay, send)


class ETagMiddleware:
    """Gives every successful GET a fingerprint, and answers 304 when the visitor has it."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope["method"] != "GET":
            await self.app(scope, receive, send)
            return

        start: Message | None = None
        body = bytearray()

        async def collect(message: Message) -> None:
            nonlocal start
            if message["type"] == "http.response.start":
                start = message
                return
            if message["type"] == "http.response.body":
                body.extend(message.get("body", b""))
                if message.get("more_body", False):
                    return
            if start is not None:
                await finish(start)

        async def finish(first: Message) -> None:
            content = bytes(body)
            if first["status"] == 200:
                etag = f'"{hashlib.sha256(content).hexdigest()[:32]}"'
                headers = MutableHeaders(scope=first)
                headers["ETag"] = etag
                if etag in _etags(Headers(scope=scope).get("if-none-match", "")):
                    first["status"] = 304
                    content = b""
                    del headers["content-length"]
                    del headers["content-type"]
            await send(first)
            await send({"type": "http.response.body", "body": content})

        await self.app(scope, receive, collect)


def _etags(header: str) -> set[str]:
    return {tag.strip().removeprefix("W/") for tag in header.split(",")}


class JsonLogFormatter(logging.Formatter):
    """One JSON object per line. Nothing about the visitor is ever part of it."""

    FIELDS = ("method", "path", "status", "ms", "detail")

    def format(self, record: logging.LogRecord) -> str:
        entry: dict[str, object] = {
            "time": datetime.fromtimestamp(record.created, UTC).isoformat(timespec="seconds"),
            "level": record.levelname.lower(),
            "event": record.getMessage(),
        }
        entry |= {name: getattr(record, name) for name in self.FIELDS if hasattr(record, name)}
        if record.exc_info:
            entry["exception"] = self.formatException(record.exc_info)
        return json.dumps(entry, ensure_ascii=False)


def configure_logging() -> None:
    if log.handlers:
        return
    handler = logging.StreamHandler()
    handler.setFormatter(JsonLogFormatter())
    log.addHandler(handler)
    log.setLevel(logging.INFO)
    log.propagate = False
