"""What visitors send to the API."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

MIN_ELAPSED_MS = 3_000

Reason = Literal["internship", "full_time", "freelance", "other"]

REASON_LABELS: dict[Reason, str] = {
    "internship": "Internship",
    "full_time": "Full-time role",
    "freelance": "Freelance project",
    "other": "Something else",
}

OneLine = StringConstraints(strip_whitespace=True, pattern=r"^[^\x00-\x1f\x7f]*$")
"""No line breaks or control characters: the text ends up in an email subject."""


class ContactIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[str, OneLine, Field(min_length=2, max_length=80)]
    email: EmailStr
    company: Annotated[str, OneLine, Field(max_length=120)] = ""
    reason: Reason
    message: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=20, max_length=4_000)
    ]
    website: Annotated[str, Field(max_length=2_000)] = ""
    """A trap. People never see this field, so only bots fill it in."""
    elapsed_ms: Annotated[int, Field(ge=MIN_ELAPSED_MS)]
    """How long the form was open. Nobody writes a message in under three seconds."""


class ContactOut(BaseModel):
    status: Literal["sent"] = "sent"


class AskIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=400)]


FIELD_ERRORS = {
    "name": "Enter your name, between 2 and 80 characters.",
    "email": "Enter an email address like name@example.com.",
    "company": "Keep the company under 120 characters.",
    "reason": "Choose a reason.",
    "message": "Write between 20 and 4,000 characters.",
    "question": "Ask a question between 3 and 400 characters.",
}

TOO_FAST = "That was very fast. Wait a moment, then send it again."
