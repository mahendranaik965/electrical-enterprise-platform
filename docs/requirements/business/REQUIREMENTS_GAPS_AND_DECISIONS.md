# Requirements Gaps and Product Decisions

Version: 0.1
Status: Proposed for validation

## 1. Initial Target Customer

Proposed primary segment:
Electrical contracting companies.

Secondary segments:
Industrial electrical service providers and facility maintenance organizations.

This is a provisional product decision pending business validation.

## 2. Additional Enterprise Requirements

### Asset Management
- Equipment register and unique equipment identifiers.
- Equipment hierarchy by organization, site, building and area.
- Manufacturer, model, serial number and installation date.
- Equipment documents and service history.
- Equipment status and lifecycle tracking.

### Field Operations
- Responsive technician application.
- Work assignment and scheduling.
- Work logs, photographs and attachments.
- Completion evidence and customer acknowledgement.
- Offline drafts and controlled synchronization.

### Approval Management
- Configurable approval workflows.
- Approval limits and authorized approvers.
- Approval history and rejection reasons.
- Separation of request, review and approval responsibilities.

### Inventory Controls
- Multiple warehouses and storage locations.
- Stock transfers and reservations.
- Serial and batch tracking where applicable.
- Inventory adjustments with reasons and audit history.
- Reorder thresholds and stock alerts.

### Business Governance
- Tenant onboarding and configuration.
- Customer data export and offboarding.
- Data retention and archival policies.
- Audit event history.
- Integration management.
- Subscription and usage management for SaaS deployments.

### AI Governance
- Model and prompt version tracking.
- AI request and cost monitoring.
- Retrieval evaluation and source citations.
- Agent execution history.
- Permission checks for every agent tool.
- Human approval for consequential actions.
- Tenant isolation for documents, embeddings and AI conversations.

## 3. Non-Functional Requirements Requiring Targets

The following targets must be agreed before production release:

- Expected organizations and users.
- Peak concurrent users.
- API response-time objectives.
- Availability objective and support hours.
- Backup frequency and recovery point objective.
- Recovery time objective.
- Document storage limits.
- Data retention requirements.
- Regional hosting and data residency.
- Accessibility conformance target.
- Security assessment and penetration testing scope.

Do not treat unapproved performance or availability targets as guarantees.

## 4. Safety Boundary

AI may assist with technical document interpretation, maintenance summaries and recommendations.

AI must not autonomously authorize:
- Electrical isolation.
- Energization.
- Protection settings.
- Safety-critical work.
- Regulatory certification.

Qualified and authorized personnel must retain decision authority.

## 5. Initial Release Strategy

Release 1:
Core enterprise operations and organization isolation.

Release 2:
Equipment, maintenance, inspections and advanced field operations.

Release 3:
AI document intelligence, RAG and controlled agentic workflows.

## 6. Open Business Decisions

- Confirm the primary customer segment.
- Define the first real customer workflow.
- Identify applicable regional electrical and safety standards.
- Define approval hierarchies.
- Confirm tax and financial requirements.
- Decide offline mobile requirements.
- Identify required external integrations.
- Decide SaaS versus private deployment priorities.

## 7. Approval Status

This document records proposed requirements and decisions.
It does not represent customer approval or implemented functionality.
