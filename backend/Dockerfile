FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install gunicorn psycopg2-binary dj-database-url python-decouple

COPY . /app/

# Create a non-root user
RUN adduser --disabled-password --no-create-home django-user
USER django-user

EXPOSE 8000

CMD ["gunicorn", "mfish_backend.wsgi:application", "--bind", "0.0.0.0:8000"]
