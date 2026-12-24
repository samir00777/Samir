"""The JSON routes, their headers, and the rules every request has to follow."""

import logging
import warnings

import pytest
from fastapi import FastAPI
from httpx import AsyncClient

from api._core.main import create_app
from api._core.security import JsonLogFormatter
from api._core.services import content_loader
from tests.api.conftest import MakeSettings

GET_ROUTES = [
    "/api/health",
    "/api/profile",
    "/api/projects",
    "/api/projects/preloved",
    "/api/skills",
    "/api/experience",
    "/api/docs",
    "/api/redoc",
    "/api/openapi.json",
]


@pytest.mark.parametrize("path", GET_ROUTES)
async def test_every_get_route_has_its_headers_and_answers_304(
    client: AsyncClient, path: str
) -> None:
    first = await client.get(path)
    assert first.status_code == 200
    assert first.headers["x-content-type-options"] == "nosniff"
    assert first.headers["referrer-policy"] == "strict-origin-when-cross-origin"
    assert first.headers["cache-control"]

    etag = first.headers["etag"]
    again = await client.get(path, headers={"If-None-Match": f'"other", W/{etag}'})
    if path != "/api/health":  # its body holds the time, so it never repeats
        assert again.status_code == 304
        assert again.content == b""
    assert again.headers["x-content-type-options"] == "nosniff"


async def test_content_routes_are_cached_for_an_hour(client: AsyncClient) -> None:
    for path in ("/api/profile", "/api/projects", "/api/skills", "/api/experience"):
        response = await client.get(path)
        assert "s-maxage=3600, stale-while-revalidate=86400" in response.headers["cache-control"]


async def test_profile_leaves_out_phone_and_email(client: AsyncClient) -> None:
    response = await client.get("/api/profile")
    profile = content_loader.load_profile()
    assert response.json()["name"] == "Samir Karavadara"
    assert profile.email not in response.text
    assert profile.phone[-5:] not in response.text


async def test_projects_can_be_filtered(client: AsyncClient) -> None:
    everything = (await client.get("/api/projects")).json()
    featured = (await client.get("/api/projects", params={"featured": True})).json()
    payments = (await client.get("/api/projects", params={"tag": "payments"})).json()
    assert len(everything) == 9
    assert [project["slug"] for project in featured][:2] == ["gainzfit", "preloved"]
    assert {project["slug"] for project in payments} == {"gainzfit", "preloved"}
    wrong = await client.get("/api/projects", params={"tag": "nonsense"})
    assert wrong.status_code == 422
    assert list(wrong.json()["error"]["fields"]) == ["tag"]


async def test_every_published_project_has_its_own_address(client: AsyncClient) -> None:
    for project in content_loader.list_projects():
        response = await client.get(f"/api/projects/{project.slug}")
        assert response.json()["title"] == project.title


@pytest.mark.parametrize("slug", ["xyz", "skystay", "task-api"])
async def test_an_unknown_project_is_a_clear_404(client: AsyncClient, slug: str) -> None:
    response = await client.get(f"/api/projects/{slug}")
    assert response.status_code == 404
    assert response.json() == {
        "error": {"code": "not_found", "message": f"No project with the slug '{slug}'."}
    }
    assert response.headers["cache-control"] == "no-store"


async def test_wrong_addresses_and_methods_use_the_same_format(client: AsyncClient) -> None:
    missing = await client.get("/api/nothing")
    assert (missing.status_code, missing.json()["error"]["code"]) == (404, "not_found")
    method = await client.get("/api/contact")
    assert (method.status_code, method.json()["error"]["code"]) == (405, "method_not_allowed")
    assert method.headers["allow"] == "POST"


async def test_the_61st_call_in_a_minute_has_to_wait(client: AsyncClient) -> None:
    for _ in range(60):
        assert (await client.get("/api/skills")).status_code == 200
    response = await client.get("/api/profile")
    assert response.status_code == 429
    assert response.json()["error"]["message"] == "Too many requests. Try again in 1 minute."
    assert 0 < int(response.headers["retry-after"]) <= 60
    assert (await client.get("/api/health")).status_code == 200


async def test_only_json_up_to_16_kb_is_accepted(client: AsyncClient) -> None:
    form = await client.post("/api/contact", data={"name": "Asha"})
    assert (form.status_code, form.json()["error"]["code"]) == (415, "json_only")
    large = await client.post("/api/contact", json={"message": "x" * 17_000})
    assert (large.status_code, large.json()["error"]["code"]) == (413, "too_large")
    broken = await client.post(
        "/api/contact", content=b"{", headers={"Content-Type": "application/json"}
    )
    assert broken.status_code == 422


async def test_only_the_own_site_may_call_from_a_browser(client: AsyncClient) -> None:
    ask = {
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
    }
    own = await client.options("/api/contact", headers={"Origin": "http://localhost:3000", **ask})
    assert own.headers["access-control-allow-origin"] == "http://localhost:3000"
    other = await client.options("/api/contact", headers={"Origin": "https://evil.example", **ask})
    assert other.status_code == 400
    assert "access-control-allow-origin" not in other.headers


async def test_a_crash_shows_no_details(
    client: AsyncClient, app: FastAPI, caplog: pytest.LogCaptureFixture
) -> None:
    @app.get("/api/crash")
    async def crash() -> None:
        raise RuntimeError("secret detail")

    logging.getLogger("api").addHandler(caplog.handler)
    try:
        response = await client.get("/api/crash")
    finally:
        logging.getLogger("api").removeHandler(caplog.handler)
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"
    assert "secret detail" not in response.text
    assert response.headers["x-content-type-options"] == "nosniff"
    lines = [JsonLogFormatter().format(record) for record in caplog.records]
    assert any('"exception"' in line and "secret detail" in line for line in lines)
    assert any('"path": "/api/crash", "status": 500' in line for line in lines)
    assert all("127.0.0.1" not in line for line in lines)


async def test_the_api_docs_describe_every_route_without_warnings(
    make_settings: MakeSettings,
) -> None:
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        schema = create_app(make_settings()).openapi()
    assert set(schema["paths"]) == {
        "/api/health",
        "/api/profile",
        "/api/projects",
        "/api/projects/{slug}",
        "/api/skills",
        "/api/experience",
        "/api/github/activity",
        "/api/contact",
        "/api/ask",
    }
    for path in schema["paths"].values():
        for operation in path.values():
            assert operation["summary"]
