# Use official slim Python runtime
FROM python:3.10-slim

# Set working directory inside container
WORKDIR /app

# Install build dependencies for compiling C packages (like cryptography/bcrypt)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for Docker caching
COPY reqs.txt .

# Install python dependencies
RUN pip install --no-cache-dir -r reqs.txt

# Copy backend app source code
COPY . .

# Expose backend port
EXPOSE 8080

# Run Flask server
CMD ["python", "app.py"]
