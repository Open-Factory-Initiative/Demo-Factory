FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/services/simulator_core:/app/services/rest_api

COPY services/rest_api/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/simulator_core /app/services/simulator_core
COPY services/rest_api /app/services/rest_api

EXPOSE 8000
CMD ["uvicorn", "services.rest_api.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
