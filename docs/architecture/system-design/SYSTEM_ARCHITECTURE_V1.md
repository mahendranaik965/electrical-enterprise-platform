# Electrical Enterprise Platform
# System Architecture Version 1

Status: Initial proposed architecture
Version: 1.0

## 1. Architecture Goals

- Build a secure multi-tenant enterprise platform.
- Keep core business operations independent of AI availability.
- Separate business responsibilities into clear modules.
- Support incremental deployment and future scaling.
- Maintain testability, observability and operational reliability.

## 2. Architecture Style

The initial business backend will use a modular monolith.

The AI service and background worker will be independently deployable applications.

Microservices will only be introduced when independently justified by scaling, deployment, ownership or operational requirements.

## 3. Technology Responsibilities

| Component | Technology | Responsibility |
|---|---|---|
| Web | Angular 22+ | User interface |
| API | NestJS | Business logic and APIs |
| AI service | Python FastAPI | AI, RAG and model integration |
| Worker | To be finalized | Background processing |
| Database | PostgreSQL | Transactional business records |
| Cache/queue | Redis | Cache and job coordination |
| Vector search | Qdrant and/or pgvector | Semantic retrieval |
| File storage | MinIO/S3-compatible | Documents and attachments |
| Local infrastructure | Docker Compose | Development environment |

## 4. Request Flow

1. User interacts with Angular.
2. Angular sends an HTTPS request to NestJS.
3. NestJS authenticates the user.
4. NestJS verifies organization membership and permissions.
5. NestJS validates input and business rules.
6. NestJS performs database operations.
7. NestJS returns a structured response.
8. Angular updates the interface.

## 5. Business Modules

- Identity and access management.
- Organization management.
- Customer and contract management.
- Project management.
- BOQ and estimation.
- Procurement.
- Inventory.
- Work orders.
- Asset management.
- Inspections and maintenance.
- Safety management.
- Finance.
- Documents.
- Reporting.
- Audit management.

## 6. Multi-Tenant Security

- Tenant-owned records must be associated with an organization.
- Tenant context must be verified by the backend.
- Client-provided organization identifiers are not authorization evidence.
- Database queries must enforce tenant scope.
- PostgreSQL RLS will be evaluated as defense in depth.
- File storage and vector retrieval must enforce tenant scope.
- Cross-tenant access tests are mandatory.

## 7. AI Architecture

AI functionality is provided by a separate Python service.

The business API controls authentication, authorization and access to business resources.

Document processing uses background jobs where appropriate.

AI answers should provide source references when grounded in enterprise documents.

AI must not autonomously authorize safety-critical electrical decisions.

## 8. Background Processing

Long-running work is delegated to a worker through a queue.

Jobs must support:
- Idempotency.
- Bounded retries.
- Failure tracking.
- Dead-letter or equivalent recovery handling.
- Monitoring.
- Safe handling of duplicate delivery.

## 9. Reliability

- AI outages must not stop core business workflows.
- Database failures must never result in false success.
- Critical jobs must be recoverable.
- File operations must report failure clearly.
- Backups and restoration must be tested.
- Service health and dependencies must be observable.

## 10. Initial Deployment

Local development will use Docker Compose.

Production deployment will use controlled container releases, managed data services where appropriate, TLS, secrets management, monitoring and tested recovery procedures.

Kubernetes remains a future option subject to operational requirements.

## 11. Open Architecture Decisions

- Authentication and session strategy.
- ORM and database migration strategy.
- Worker and queue implementation.
- Qdrant versus pgvector deployment.
- Object storage deployment.
- API contract and error format.
- Cloud provider and deployment topology.
- Availability, RPO and RTO objectives.
- Regional data residency and compliance.

## 12. Architecture Status

This is the initial architecture baseline.

It is a design document, not evidence that any component has been implemented or deployed.
