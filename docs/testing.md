# Testing

Start the stack:

```bash
docker compose up --build
```

Smoke test:

```bash
make smoke-test
```

REST and drift pytest tests:

```bash
make rest-test
make drift-test
```

Protocol tests:

```bash
make opcua-test
make mqtt-test
make bacnet-test
```

UI build test:

```bash
make ui-test
```

The Python protocol scripts assume their client libraries are installed locally. When in doubt, run the equivalent checks from containers or install the service-specific requirements files.
