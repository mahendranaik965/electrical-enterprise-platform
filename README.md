# Electrical Enterprise Platform

An AI-powered enterprise operations platform designed for electrical contractors, electrical maintenance companies, industrial electrical departments, facility operators, and electrical service providers.

**Project status:** Initial foundation and architecture setup.

## Product vision

Bring electrical project operations, procurement, materials, field work, inspections, maintenance, documents, reporting, and AI-assisted knowledge into one secure platform.

The goal is to reduce fragmented spreadsheets, manual registers, disconnected communication, and repetitive document work.

## Planned capabilities

- Organization, branches, sites, departments, users, teams, and permissions
- Customer, contracts, projects, milestones, and work planning
- Bill of quantities (BOQ), estimation, procurement, and vendors
- Inventory, materials, purchase orders, and stock movement
- Work orders, technician assignment, and field service workflows
- Electrical inspections, preventive maintenance, and safety records
- Technical documents, drawings, manuals, certificates, and reports
- Invoices, expenses, payments, dashboards, and analytics
- Customer portal and notifications
- AI-assisted document extraction, knowledge search, and report drafting
- Controlled agentic workflows with human approval

## Planned architecture

| Application | Responsibility | Technology |
|---|---|---|
| Web | Enterprise user interface | Angular and TypeScript |
| API | Business logic and REST APIs | NestJS and Node.js |
| AI service | AI, retrieval, and model integration | Python and FastAPI |
| Worker | Background and asynchronous jobs | To be finalized |
| Business database | Transactional data | PostgreSQL |
| Cache and queues | Caching and job coordination | Redis |
| Vector search | Semantic retrieval | Qdrant and/or pgvector |
| Document storage | Files and technical documents | S3-compatible storage |

Infrastructure and deployment choices will be finalized as the application is implemented and tested.

## Repository structure

```text
apps/
  web/                 Angular application
  api/                 NestJS business API
  ai-service/          Python AI service
  worker/              Background worker

packages/
  shared/              Shared utilities
  contracts/           Shared API contracts
  config/              Shared configuration

infrastructure/        Local and production infrastructure
docs/                  Product and engineering documentation
tests/                 Automated test suites
scripts/               Development and operations scripts
examples/              Integration examples
```

## Engineering principles

- Secure organization-level data isolation
- Role-based and permission-based access control
- API validation and consistent error handling
- Database migrations and recoverable backups
- Automated unit, integration, API, and end-to-end tests
- Observability, audit trails, and operational documentation
- Reproducible builds and controlled deployments
- AI outputs grounded in approved sources where applicable
- Human approval for safety-critical electrical decisions

AI assistance must not autonomously authorize electrical isolation, energization, protection settings, safety-critical work, or regulatory certification. Qualified personnel remain responsible for those decisions.

## Development status

This repository is under active development. Planned capabilities are not represented as completed features.

Implementation will proceed incrementally, with working functionality, tests, and documented checkpoints.

## Getting started

Development setup instructions will be added as the application toolchain and local infrastructure are established.

Do not commit real environment files or credentials. Start from `.env.example` when service configuration is introduced.

## Documentation

Project documentation is maintained under `docs/`, including:

- Business and functional requirements
- System architecture and architecture decisions
- Database design
- API specifications
- Security and threat models
- AI and retrieval design
- Agent workflows
- Testing and deployment
- Operations and user guides

## License

No open-source license has been selected yet. Until a license is added, all rights remain reserved by the copyright holder.
