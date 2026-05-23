.PHONY: up down logs restart smoke-test rest-test mqtt-test opcua-test bacnet-test drift-test ui-test

up:
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f

restart:
	docker compose down
	docker compose up --build

smoke-test:
	python3 scripts/smoke_test_rest.py

rest-test:
	PYTHONPATH=services/simulator_core:services/rest_api pytest tests/test_rest_api.py

mqtt-test:
	python3 scripts/test_mqtt_subscriber.py

opcua-test:
	python3 scripts/test_opcua_client.py

bacnet-test:
	python3 scripts/test_bacnet_client.py

drift-test:
	PYTHONPATH=services/simulator_core:services/rest_api pytest tests/test_drifts.py

ui-test:
	cd services/web_ui && npm run build
