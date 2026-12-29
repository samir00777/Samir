"""The résumé PDF is Samir's own file, so these tests check that it can be read and reached."""

import re

import pytest
from pypdf import PdfReader

from api._core.config import ROOT
from api._core.services import content_loader

PDF = ROOT / "public" / content_loader.load_profile().resume_pdf.lstrip("/")


def squash(text: str) -> str:
    """Line breaks fall in different places on paper, so all white space is ignored."""
    return re.sub(r"\s+", "", text)


@pytest.fixture(scope="module")
def reader() -> PdfReader:
    return PdfReader(PDF)


@pytest.fixture(scope="module")
def text(reader: PdfReader) -> str:
    return squash("".join(page.extract_text() for page in reader.pages))


def test_is_small_and_fits_two_pages(reader: PdfReader) -> None:
    assert PDF.stat().st_size < 300 * 1024
    assert len(reader.pages) <= 2


def test_has_name_contacts_and_python(text: str) -> None:
    profile = content_loader.load_profile()
    for wanted in (profile.name, profile.email, profile.phone, "Python"):
        assert squash(wanted).upper() in text.upper()


def test_links_work(reader: PdfReader) -> None:
    notes = [note.get_object() for page in reader.pages for note in page.get("/Annots") or []]
    links = {note["/A"].get("/URI") for note in notes if "/A" in note}
    profile = content_loader.load_profile()
    assert {f"mailto:{profile.email}", str(profile.github), str(profile.linkedin)} <= links
