"""The content files are data, so they are tested like data."""

import re

import pytest
from pydantic import ValidationError

from api._core.models.content import (
    Architecture,
    CodeExcerpt,
    Home,
    Note,
    Project,
    Repo,
    Skill,
)
from api._core.services import content_loader as loader

ALL_SLUGS = {
    "gainzfit",
    "preloved",
    "balmoral-running",
    "blood-bank",
    "task-api",
    "skystay",
    "passdrive",
    "secure-complaint",
    "cinebook-ai",
    "setu",
    "java-ecommerce",
}


def read(name: str) -> object:
    return loader.read_content(loader.CONTENT_DIR / f"{name}.json", loader.CONTENT_FILES[name])


@pytest.mark.parametrize(
    "name", [name for name in loader.CONTENT_FILES if name not in {"project", "note"}]
)
def test_every_content_file_matches_its_model(name: str) -> None:
    assert read(name)


def test_all_eleven_projects_load_in_order_with_unique_slugs() -> None:
    projects = loader.load_all_projects()

    assert {project.slug for project in projects} == ALL_SLUGS
    assert [project.order for project in projects] == list(range(1, 12))


def test_every_published_slug_resolves_and_held_ones_do_not() -> None:
    for project in loader.load_all_projects():
        found = loader.get_project(project.slug)
        assert (found == project) if project.published else (found is None)


def test_projects_that_wait_for_fixes_are_held_back() -> None:
    held = {project.slug for project in loader.load_all_projects() if not project.published}

    assert held == {"task-api", "skystay"}


def test_balmoral_running_links_to_no_code() -> None:
    project = loader.get_project("balmoral-running")

    assert project is not None
    assert project.repo.url is None
    assert project.screenshots == []
    assert all(metric.receipt.url is None for metric in project.metrics)


def test_the_project_count_on_the_home_page_is_true() -> None:
    home = read("home")

    assert isinstance(home, Home)
    stat = next(stat for stat in home.stats if stat.label.startswith("Projects on this site"))
    assert stat.value == str(len(loader.list_projects()))


def test_links_to_project_code_point_at_an_exact_commit() -> None:
    pattern = re.compile(
        r"github\.com/samir00777/(GYM|Pre-Loved|Blood-Bank-System|PassDrive[\w-]+)/"
    )
    for project in loader.list_projects():
        for metric in project.metrics:
            url = metric.receipt.url
            if url and pattern.search(url):
                assert re.search(r"/(blob|tree)/[0-9a-f]{40}/", url), url


def test_skills_leave_out_projects_that_are_not_published() -> None:
    published = {project.slug for project in loader.list_projects()}

    for group in loader.load_skills().groups:
        for skill in group.skills:
            assert set(skill.projects) <= published
            assert skill.projects or skill.receipt


def test_projects_filter_by_tag_and_featured() -> None:
    assert {project.slug for project in loader.list_projects(tag="flask")} == {"secure-complaint"}
    assert len(loader.list_projects(featured=True)) == 4
    assert loader.list_projects(tag="fastapi") == []


def project_data() -> dict[str, object]:
    return loader.load_all_projects()[0].model_dump(by_alias=True)


def test_a_full_case_study_needs_key_numbers_and_a_diagram() -> None:
    with pytest.raises(ValueError, match="3 or 4 key numbers"):
        Project.model_validate(project_data() | {"metrics": []})
    with pytest.raises(ValueError, match="architecture diagram"):
        Project.model_validate(project_data() | {"architecture": None})


def test_a_private_repository_cannot_have_a_link() -> None:
    with pytest.raises(ValueError, match="needs a url"):
        Repo(url="https://github.com/samir00777/x", public=False)


def test_a_diagram_edge_must_connect_known_nodes() -> None:
    node = {"id": "a", "label": "A", "icon": "user"}
    with pytest.raises(ValueError, match="unknown node: c"):
        Architecture.model_validate(
            {
                "explanation": ["One line."],
                "nodes": [node, node | {"id": "b"}],
                "edges": [{"from": "a", "to": "c"}],
            }
        )


def test_a_skill_without_proof_is_refused() -> None:
    with pytest.raises(ValueError, match="links to no proof"):
        Skill(name="Rust")


def test_an_illustration_cannot_claim_to_be_repository_code() -> None:
    excerpts = read("code")
    assert isinstance(excerpts, list)
    data = excerpts[0].model_dump() | {"illustration": True}
    with pytest.raises(ValueError, match="must not claim"):
        CodeExcerpt.model_validate(data)


def test_the_highlighted_words_must_be_in_the_headline() -> None:
    home = read("home")
    assert isinstance(home, Home)
    data = home.model_dump(by_alias=True)
    data["hero"]["highlight"] = "something else"
    with pytest.raises(ValueError, match="must be part of the headline"):
        Home.model_validate(data)


def test_notes_are_drafts_until_they_have_a_date() -> None:
    notes = [
        loader.read_content(file, Note) for file in (loader.CONTENT_DIR / "notes").glob("*.json")
    ]
    assert len(notes) == 3
    assert all(note.draft for note in notes)

    published = notes[0].model_dump() | {"draft": False}
    with pytest.raises(ValidationError, match="needs its date"):
        Note.model_validate(published)
    assert Note.model_validate(published | {"published_on": "2027-01-05"}).published_on


def test_public_projects_need_the_date_of_their_last_commit() -> None:
    project = loader.get_project("preloved")
    assert project is not None
    with pytest.raises(ValidationError, match="last commit"):
        Project.model_validate(project.model_dump() | {"last_commit": None})
