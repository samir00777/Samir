"""Sends email through Resend or SMTP. On a developer's machine it only writes a log line."""

import logging
from dataclasses import dataclass
from email.message import EmailMessage
from html import escape
from typing import Protocol

import aiosmtplib
import resend
from starlette.concurrency import run_in_threadpool

from api._core.config import Settings
from api._core.models.requests import REASON_LABELS, ContactIn

log = logging.getLogger("api")


@dataclass(frozen=True)
class Email:
    to: str
    subject: str
    text: str
    reply_to: str | None = None

    @property
    def html(self) -> str:
        """The same words as the plain text, with every special character made harmless."""
        paragraphs = escape(self.text).split("\n\n")
        body = "".join(f"<p>{part.replace(chr(10), '<br>')}</p>" for part in paragraphs)
        return (
            '<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;'
            f'max-width:36em">{body}</div>'
        )


class Mailer(Protocol):
    async def send(self, email: Email) -> None: ...


class MailerNotReady(Exception):
    """No email service is set up, so nothing can be sent."""


class ResendMailer:
    def __init__(self, api_key: str, sender: str) -> None:
        self._api_key = api_key
        self._sender = sender

    async def send(self, email: Email) -> None:
        params: resend.Emails.SendParams = {
            "from": self._sender,
            "to": [email.to],
            "subject": email.subject,
            "text": email.text,
            "html": email.html,
        }
        if email.reply_to:
            params["reply_to"] = email.reply_to
        resend.api_key = self._api_key
        await run_in_threadpool(resend.Emails.send, params)


class SmtpMailer:
    def __init__(self, host: str, port: int, user: str, password: str, sender: str) -> None:
        self._host = host
        self._port = port
        self._user = user
        self._password = password
        self._sender = sender

    async def send(self, email: Email) -> None:
        message = EmailMessage()
        message["From"] = self._sender
        message["To"] = email.to
        message["Subject"] = email.subject
        if email.reply_to:
            message["Reply-To"] = email.reply_to
        message.set_content(email.text)
        message.add_alternative(email.html, subtype="html")
        await aiosmtplib.send(
            message,
            hostname=self._host,
            port=self._port,
            username=self._user,
            password=self._password,
            use_tls=self._port == 465,
            start_tls=self._port != 465,
            timeout=6,
        )


class LogMailer:
    """For local work. It logs that an email would go out, and nothing of what is in it."""

    async def send(self, email: Email) -> None:
        log.info("email not sent, no service is set up")


class NoMailer:
    """In production a missing service is an error, so the form offers the email address."""

    async def send(self, email: Email) -> None:
        raise MailerNotReady


def create_mailer(settings: Settings) -> Mailer:
    sender = settings.contact_from_email or settings.smtp_user
    if settings.resend_api_key and settings.contact_from_email:
        return ResendMailer(settings.resend_api_key.get_secret_value(), sender)
    if settings.smtp_host and settings.smtp_password:
        password = settings.smtp_password.get_secret_value()
        return SmtpMailer(
            settings.smtp_host, settings.smtp_port, settings.smtp_user, password, sender
        )
    return NoMailer() if settings.is_production else LogMailer()


def notification(contact: ContactIn, to: str) -> Email:
    """The message as Samir gets it. Answering it writes to the sender."""
    reason = REASON_LABELS[contact.reason]
    details = [f"Name: {contact.name}", f"Email: {contact.email}", f"Reason: {reason}"]
    if contact.company:
        details.insert(2, f"Company: {contact.company}")
    return Email(
        to=to,
        subject=f"New message from {contact.name} ({reason})",
        text="\n".join(details) + f"\n\n{contact.message}",
        reply_to=str(contact.email),
    )


def confirmation(contact: ContactIn, owner_email: str) -> Email:
    """A short thank you. It repeats nothing from the form, so nobody can send spam through it."""
    return Email(
        to=str(contact.email),
        subject="Thanks, I got your message",
        text=(
            "Hello,\n\nThanks for writing through my portfolio. I got your message and will "
            "reply to this address.\n\nIf you did not write to me, you can ignore this email.\n\n"
            "Samir Karavadara\nPython Backend Developer"
        ),
        reply_to=owner_email,
    )
