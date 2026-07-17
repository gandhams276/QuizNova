FROM python:3.10-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY reqs.txt .
RUN pip install --no-cache-dir -r reqs.txt
COPY . .

EXPOSE 8080

CMD ["python", "app.py"]
