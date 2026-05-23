FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1

COPY services/bacnet_server/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/bacnet_server /app/services/bacnet_server

EXPOSE 47808/udp
CMD ["python", "-m", "services.bacnet_server.app.main"]
