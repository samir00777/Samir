# The API on its own, for any server that runs containers. The live site uses Vercel instead.
#   docker build -t portfolio-api .
#   docker run --rm -p 8000:8000 portfolio-api
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt uvicorn==0.58.0

COPY api ./api
COPY content ./content

RUN useradd --create-home app && mkdir .data && chown app .data
USER app
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s CMD ["python", "-c", "import urllib.request as r; r.urlopen('http://127.0.0.1:8000/api/health', timeout=2)"]
CMD ["uvicorn", "api.index:app", "--host", "0.0.0.0", "--port", "8000"]
