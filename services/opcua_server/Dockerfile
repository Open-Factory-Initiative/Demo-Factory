FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1

COPY services/opcua_server/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/opcua_server /app/services/opcua_server

EXPOSE 4840
CMD ["python", "-m", "services.opcua_server.app.main"]
