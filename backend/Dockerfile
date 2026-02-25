FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Set up a non-root user (appuser) for security hardening
RUN addgroup --system appuser && adduser --system --group appuser

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

COPY . /app/

# Transfer ownership to non-root user
RUN chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Start the application 
EXPOSE 8000
