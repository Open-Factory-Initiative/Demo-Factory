FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1

COPY services/sparkplug_edge_node/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/sparkplug_edge_node /app/services/sparkplug_edge_node

CMD ["python", "-m", "services.sparkplug_edge_node.app.main"]
