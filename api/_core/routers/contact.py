"""POST /api/contact: a message to Samir."""

import asyncio
import logging

import sentry_sdk
from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from api._core.db import ContactMessage, Database
from api._core.errors import ApiError, documented
from api._core.models.requests import ContactIn, ContactOut
from api._core.services.container import ServicesDep, VisitorDep
from api._core.services.mailer import confirmation, notification
from api._core.services.rate_limit import CONTACT_LIMIT, too_many

log = logging.getLogger("api")

router = APIRouter(tags=["Contact"])

# Together they stay well under the time limit of the function (see vercel.json).
SEND_SECONDS = 8
CONFIRM_SECONDS = 4


async def _save(database: Database | None, row: ContactMessage) -> ContactMessage:
    """A broken database must not stop the email, so its error is only reported."""
    if database is None:
        return row
    try:
        return await run_in_threadpool(database.save, row)
    except Exception as error:
        sentry_sdk.capture_exception(error)
        log.exception("message not stored")
        return row


@router.post(
    "/contact",
    status_code=201,
    summary="Send Samir a message",
    responses=documented(413, 415, 422, 429, 502),
)
async def send_message(
    contact: ContactIn, request: Request, services: ServicesDep, visitor: VisitorDep
) -> ContactOut:
    if contact.website:
        log.info("trap filled, message dropped")
        return ContactOut()

    wait = await services.limiter.wait_seconds(CONTACT_LIMIT, visitor)
    if wait:
        raise too_many(wait, "messages")

    row = await _save(
        services.database,
        ContactMessage(
            name=contact.name,
            email=str(contact.email),
            company=contact.company,
            reason=contact.reason,
            message=contact.message,
            visitor_hash=visitor,
            user_agent=request.headers.get("user-agent", "")[:300],
        ),
    )

    owner = services.settings.contact_to_email
    try:
        async with asyncio.timeout(SEND_SECONDS):
            await services.mailer.send(notification(contact, owner))
    except Exception as error:
        # The form says "in my inbox" only when that is true. Otherwise it offers the address.
        sentry_sdk.capture_exception(error)
        log.exception("message not emailed")
        row.status = "email_failed"
        await _save(services.database, row)
        raise ApiError(
            502, "email_failed", "The message could not be sent. Email Samir directly."
        ) from error

    row.status = "emailed"
    await _save(services.database, row)
    try:
        async with asyncio.timeout(CONFIRM_SECONDS):
            await services.mailer.send(confirmation(contact, owner))
    except Exception:
        log.warning("confirmation not sent")
    return ContactOut()
