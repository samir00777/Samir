"""Loads and validates everything in content/. Files are read once and kept in memory."""

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

from pydantic import TypeAdapter

from api._core.config import ROOT
from api._core.models.content import (
    Certification,
    CodeExcerpt,
    Education,
    Experience,
    ExperienceBundle,
    FaqItem,
    Home,
    Note,
    Now,
    Pages,
    Profile,
    Project,
    Skills,
)

CONTENT_DIR = ROOT / "content"

CONTENT_FILES: dict[str, Any] = {
    "profile": Profile,
    "skills": Skills,
    "experience": list[Experience],
    "education": list[Education],
    "certifications": list[Certification],
    "faq": list[FaqItem],
    "now": Now,
    "home": Home,
    "pages": Pages,
    "code": list[CodeExcerpt],
    "project": Project,
    "note": Note,
}
"""Every content file (without .json) and its model.

"project" covers content/projects/*.json, and "note" covers content/notes/*.json.
"""


def read_content(path: Path, content_type: Any) -> Any:
    """Reads one JSON file and validates it, so a mistake names the file and the field."""
    data = json.loads(path.read_text(encoding="utf-8"))
    return TypeAdapter(content_type).validate_python(data)


@lru_cache
def load_all_projects() -> tuple[Project, ...]:
    """Every project file, also the unpublished ones, in site order."""
    files = sorted((CONTENT_DIR / "projects").glob("*.json"))
    projects = [read_content(file, Project) for file in files]
    return tuple(sorted(projects, key=lambda project: project.order))


def list_projects(tag: str | None = None, featured: bool | None = None) -> list[Project]:
    """Published projects, filtered the same way as the website's /work page."""
    return [
        project
        for project in load_all_projects()
        if project.published
        and (tag is None or tag in project.tags)
        and (featured is None or project.featured == featured)
    ]


def get_project(slug: str) -> Project | None:
    return next((project for project in list_projects() if project.slug == slug), None)


def load_project_text(slug: str) -> str:
    """The case study without its page parts, for the assistant."""
    text = (CONTENT_DIR / "projects" / f"{slug}.mdx").read_text(encoding="utf-8")
    return re.sub(r"<[A-Z][^>]*/>", "", text).strip()


@lru_cache
def load_profile() -> Profile:
    profile: Profile = read_content(CONTENT_DIR / "profile.json", Profile)
    return profile


@lru_cache
def load_skills() -> Skills:
    """Skill groups. References to unpublished projects are left out."""
    skills: Skills = read_content(CONTENT_DIR / "skills.json", Skills)
    published = {project.slug for project in list_projects()}
    for group in skills.groups:
        for skill in group.skills:
            skill.projects = [slug for slug in skill.projects if slug in published]
        group.skills = [skill for skill in group.skills if skill.projects or skill.receipt]
    return skills


@lru_cache
def load_experience() -> ExperienceBundle:
    return ExperienceBundle(
        experience=read_content(CONTENT_DIR / "experience.json", list[Experience]),
        education=read_content(CONTENT_DIR / "education.json", list[Education]),
        certifications=read_content(CONTENT_DIR / "certifications.json", list[Certification]),
    )


@lru_cache
def load_faq() -> tuple[FaqItem, ...]:
    return tuple(read_content(CONTENT_DIR / "faq.json", list[FaqItem]))
