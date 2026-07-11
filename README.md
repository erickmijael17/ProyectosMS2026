# ecom — Plataforma de Microservicios 2026

Proyecto educativo de arquitectura distribuida con **Spring Boot**, **Spring Cloud**, **PostgreSQL 16**, **Kafka (KRaft)**, **Angular 21** y stack completo de observabilidad (**Prometheus + Loki + Grafana**).

## Stack tecnológico

| Área | Tecnologías |
|------|-------------|
| Backend | Java 17, Spring Boot 3.5, Spring Cloud 2025 |
| Frontend | Angular 21, TypeScript 5.9, Vitest |
| Base de datos | PostgreSQL 16 (5 bases) |
| Mensajería | Apache Kafka 4.2 (KRaft), Kafka UI, Kafka Exporter |
| Infraestructura | Spring Cloud Config, Eureka, Spring Cloud Gateway |
| Observabilidad | Prometheus 3.5, Loki 3.4, Grafana 11.6, Promtail |
| Seguridad | JWT (JJWT 0.12), OAuth2 Resource Server, Spring Security |
| Documentación | Swagger/OpenAPI (springdoc), MkDocs Material |
| DevOps | Docker, Docker Compose, GitHub Actions |

---

## Microservicios

| Servicio | Artefacto | BD | Puerto PROD | Comunicación |
|---|---|---|---|---|
| **auth-ms** | `ecom-auth-ms` | `ecom_auth_db` | 8042 | Login JWT, roles ADMIN/USER |
| **catalogo-ms** | `ecom-catalogo-ms` | `ecom_catalogo_db` | vía Gateway | CRUD categorías |
| **producto-ms** | `ecom-producto-ms` | `ecom_producto_db` | 9092 | Feign + Circuit Breaker a catalogo-ms |
| **orden-ms** | `ecom-orden-ms` | `ecom_orden_db` | 29051 | Kafka producer → `orden-eventos` |
| **pago-ms** | `ecom-pago-ms` | `ecom_pago_db` | 29061 | Kafka consumer/producer `orden-eventos`/`pago-eventos` |

### Comunicación entre servicios

```
Síncrona:   producto-ms ──Feign──→ catalogo-ms
Asíncrona:  orden-ms ─→ [orden-eventos] ─→ pago-ms ─→ [pago-eventos] ─→ orden-ms
```

### Kafka Topics

| Topic | Particiones | Replicación | Producer | Consumer |
|---|---|---|---|---|
| `orden-eventos` | 3 | 1 | orden-ms, extras/orden-py-del | pago-ms |
| `pago-eventos` | 3 | 1 | pago-ms | orden-ms |

---

## Inicio rápido (DEV) — Maven + Docker

```bash
# 1. Redes Docker (una sola vez)
docker network create ecom-prod-net
docker network create ecom-dev-net

# 2. Infraestructura (Maven, cada uno en su terminal)
cd infra/config    && mvn spring-boot:run   # http://localhost:18888
cd infra/eureka    && mvn spring-boot:run   # http://localhost:18761
cd infra/gateway   && mvn spring-boot:run   # http://localhost:18080

# 3. PostgreSQL para cada servicio
cd services/auth-ms     && docker compose -f compose-dev.yml up -d   # :15431
cd services/catalogo-ms && docker compose -f compose-dev.yml up -d   # :15432
cd services/producto-ms && docker compose -f compose-dev.yml up -d   # :15433

# 4. Microservicios (cada uno en su terminal)
cd services/auth-ms      && mvn spring-boot:run -Dspring-boot.run.profiles=dev
cd services/catalogo-ms  && mvn spring-boot:run -Dspring-boot.run.profiles=dev
cd services/producto-ms  && mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

## Inicio rápido (PROD) — Docker

```bash
# 1. Red
docker network create ecom-prod-net

# 2. Kafka
cd kafka && docker compose up -d --build

# 3. Observabilidad
cd ../obs && docker compose up -d --build

# 4. Infraestructura
cd ../infra && docker compose up -d --build
# http://localhost:28888 — Config Server
# http://localhost:28761  — Eureka Dashboard
# http://localhost:28080  — API Gateway

# 5. Servicios (cada uno en su carpeta)
cd ../services/auth-ms      && docker compose up -d --build
cd ../catalogo-ms           && docker compose up -d --build [--scale catalogo-ms=3]
cd ../producto-ms           && docker compose up -d --build
cd ../orden-ms              && docker compose up -d --build
cd ../pago-ms               && docker compose up -d --build

# 6. Frontend
cd ../../clients/ecom-ng && ng serve
```

## Puertos

| Componente | Puerto DEV (Maven) | Puerto PROD (Docker) |
|---|---:|---:|
| Config Server | 18888 | 28888 |
| Eureka Server | 18761 | 28761 |
| API Gateway | 18080 | 28080 |
| auth-ms | dinámico | 8042 |
| catalogo-ms | dinámico | vía Gateway |
| producto-ms | dinámico | 9092 |
| orden-ms | dinámico | 29051 |
| pago-ms | dinámico | 29061 |
| PostgreSQLs | 15431–15435 | 25431–25435 |
| Kafka Broker | 41092 | 29092 |
| Kafka UI | 41085 | 28085 |
| Prometheus | 19090 | 29090 |
| Loki | 13100 | 23100 |
| Grafana | 13000 | 23000 |

## Seguridad

- **auth-ms**: Login/register con Spring Security + JJWT. Usuarios seed: `admin/admin123` (ROLE_ADMIN), `user/user123` (ROLE_USER).
- **Gateway**: OAuth2 Resource Server reactivo. El JWT se valida en el borde. Endpoints `/auth/**`, `/actuator/health`, Swagger son públicos; el resto requiere token.
- **producto-ms**: OAuth2 Resource Server interno. `POST/PUT/DELETE` requieren `ROLE_ADMIN`.
- **catalogo-ms**: Sin seguridad directa, protegido por Gateway.

## Estructura del proyecto

```
ecom/
├── infra/              ← Config Server, Eureka, API Gateway
│   ├── config/         ← Config Server + config-repo/ (14 YAMLs dev/prod)
│   ├── eureka/         ← Eureka Service Discovery
│   └── gateway/        ← Spring Cloud Gateway + JWT validation
├── services/           ← Microservicios Spring Boot
│   ├── auth-ms/        ← Autenticación JWT
│   ├── catalogo-ms/    ← CRUD categorías
│   ├── producto-ms/    ← CRUD productos (Feign + Circuit Breaker)
│   ├── orden-ms/       ← Órdenes (Kafka producer)
│   └── pago-ms/        ← Pagos (Kafka consumer/producer)
├── clients/
│   └── ecom-ng/        ← Angular 21 standalone
├── kafka/              ← Kafka KRaft + UI + Exporter
├── obs/                ← Prometheus, Loki, Grafana, Promtail
├── docs/               ← Libro digital (MkDocs Material)
├── extras/
│   └── orden-py-del/   ← Laboratorio Python Kafka
└── .github/workflows/  ← CI/CD (MkDocs deploy a GitHub Pages)
```

## Documentación

Libro digital: [`docs/`](docs/) construido con **MkDocs Material**. Contiene 10 sesiones, 3 laboratorios, guías y rúbrica.

Para servir localmente:
```bash
# Usando Docker
cd docs && docker compose up

# O con Python
pip install mkdocs-material
mkdocs serve
```

Swagger UI de cada microservicio (en PROD):
- Gateway: `http://localhost:28080/swagger-ui.html`
- auth-ms: `http://localhost:8042/swagger-ui.html`
- producto-ms: `http://localhost:9092/swagger-ui.html`

## Configuración centralizada

Todos los YAML de configuración están en `infra/config/config-repo/` con perfiles `dev` y `prod` para cada servicio.

| Variable clave | Dev | Prod |
|---|---|---|
| `server.port` | `0` (aleatorio) | `8080` |
| JPA DDL | `update` | `validate` |
| Flyway | deshabilitado | habilitado |
| Swagger | habilitado | deshabilitado |
| Logging | DEBUG | INFO |
