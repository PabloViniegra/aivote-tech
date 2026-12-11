PROJECT ?= aivote-tech
BACKEND ?= my-web-app
REGION ?= europe-west4
LIMIT ?= 50
FRESHNESS ?= 1h
FIREBASE ?= npx -y firebase-tools@latest
GCLOUD ?= gcloud

LOG_FILTER = resource.type=cloud_run_revision AND resource.labels.service_name=$(BACKEND)
LOG_FORMAT = table(timestamp,severity,httpRequest.status,httpRequest.requestUrl,textPayload)

.DEFAULT_GOAL := help
.PHONY: help install dev build lint check auth deploy deploy-app deploy-firestore status url revisions logs logs-errors tail

help:
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

install: ## Instala dependencias
	pnpm install

dev: ## Servidor local de desarrollo
	pnpm dev

build: ## Build de producción local
	pnpm build

lint: ## Lint y formato
	pnpm lint

check: lint build ## Lint + build antes de desplegar

auth: ## Login en Firebase y credenciales ADC para firebase-admin local
	$(FIREBASE) login
	$(GCLOUD) auth application-default login

deploy: check ## Despliega Firestore + Cloud Functions y después App Hosting
	$(FIREBASE) deploy --only firestore,functions --project $(PROJECT)
	$(FIREBASE) deploy --only apphosting --project $(PROJECT)

deploy-app: check ## Despliega solo App Hosting desde el código local
	$(FIREBASE) deploy --only apphosting --project $(PROJECT)

deploy-firestore: ## Despliega solo reglas e índices de Firestore
	$(FIREBASE) deploy --only firestore --project $(PROJECT)

status: ## Estado del backend de App Hosting
	$(FIREBASE) apphosting:backends:get $(BACKEND) --project $(PROJECT)

url: ## URL pública del backend
	@echo https://$(BACKEND)--$(PROJECT).$(REGION).hosted.app

revisions: ## Últimas revisiones de Cloud Run
	$(GCLOUD) run revisions list --service=$(BACKEND) --region=$(REGION) --project=$(PROJECT) --limit=10 --quiet

logs: ## Logs recientes (LIMIT=50 FRESHNESS=1h)
	$(GCLOUD) logging read '$(LOG_FILTER)' --project=$(PROJECT) --freshness=$(FRESHNESS) --limit=$(LIMIT) --format='$(LOG_FORMAT)' --quiet

logs-errors: ## Solo errores recientes (severity>=ERROR)
	$(GCLOUD) logging read '$(LOG_FILTER) AND severity>=ERROR' --project=$(PROJECT) --freshness=$(FRESHNESS) --limit=$(LIMIT) --format='$(LOG_FORMAT)' --quiet

tail: ## Sigue los logs en tiempo real
	$(GCLOUD) beta run services logs tail $(BACKEND) --region=$(REGION) --project=$(PROJECT)
