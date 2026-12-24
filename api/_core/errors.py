"""One error format for the whole API: {"error": {"code", "message", "fields"?}}."""

from collections.abc import Mapping
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException

from api._core.models.requests import FIELD_ERRORS, TOO_FAST


class ErrorDetail(BaseModel):
    code: str
    message: str
    fields: dict[str, str] | None = None
    """What is wrong with each field of a form."""


class ErrorBody(BaseModel):
    error: ErrorDetail


class ApiError(Exception):
    """Raise it anywhere to answer with the error format."""

    def __init__(
        self,
        status: int,
        code: str,
        message: str,
        *,
        fields: dict[str, str] | None = None,
        headers: Mapping[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.headers = headers
        self.detail = ErrorDetail(code=code, message=message, fields=fields)


def error_response(error: ApiError) -> JSONResponse:
    body = ErrorBody(error=error.detail).model_dump(exclude_none=True)
    return JSONResponse(body, status_code=error.status, headers=error.headers)


def internal_error() -> ApiError:
    return ApiError(500, "internal_error", "Something broke on my side. Try again later.")


HTTP_CODES = {404: "not_found", 405: "method_not_allowed"}


async def _on_api_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, ApiError)  # noqa: S101 - registered for this type only
    return error_response(error)


async def _on_http_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, HTTPException)  # noqa: S101 - registered for this type only
    code = HTTP_CODES.get(error.status_code, "http_error")
    return error_response(
        ApiError(error.status_code, code, str(error.detail), headers=error.headers)
    )


async def _on_invalid_request(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, RequestValidationError)  # noqa: S101 - registered for this type only
    fields: dict[str, str] = {}
    for problem in error.errors():
        name = str(problem["loc"][-1])
        fields.setdefault(name, FIELD_ERRORS.get(name, str(problem["msg"])))
    if set(fields) == {"elapsed_ms"}:
        return error_response(ApiError(422, "too_fast", TOO_FAST))
    return error_response(
        ApiError(422, "validation_failed", "Check the marked fields.", fields=fields)
    )


def install_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ApiError, _on_api_error)
    app.add_exception_handler(HTTPException, _on_http_error)
    app.add_exception_handler(RequestValidationError, _on_invalid_request)


def documented(*statuses: int) -> dict[int | str, dict[str, Any]]:
    """The error answers of a route, for the API docs."""
    return {status: {"model": ErrorBody} for status in statuses}
