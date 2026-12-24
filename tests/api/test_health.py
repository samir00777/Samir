from httpx import AsyncClient


async def test_health_answers_with_status_version_and_time(client: AsyncClient) -> None:
    response = await client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["version"] == "1.0.0"
    assert body["commit"]
    assert body["time"].endswith("Z")
    assert response.headers["cache-control"] == "no-store"
