# Electrical Enterprise Platform
# Initial Database Architecture

Version: 1.0
Status: Proposed design - not yet approved for migrations

## 1. Database Objectives

- PostgreSQL is the transactional source of truth.
- Every organization-owned record must be tenant scoped.
- Relationships must prevent cross-organization references.
- Important business changes must be auditable.
- Inventory and financial operations must be transaction safe.
- Database migrations must be version controlled.
- AI services must not bypass business authorization.

## 2. Proposed Database Technology

- Database: PostgreSQL
- Backend ORM: Prisma (proposed)
- Schema changes: reviewed SQL migrations
- Identifiers: UUID
- Timestamps: TIMESTAMPTZ stored in UTC
- Monetary values: NUMERIC, never floating-point
- Quantities: NUMERIC with explicit unit of measure

## 3. Tenant Architecture

### Global identity

users
- id
- email
- password_hash or external_identity_reference
- full_name
- status
- created_at
- updated_at

organizations
- id
- name
- legal_name
- organization_code
- status
- created_at
- updated_at

organization_memberships
- id
- organization_id
- user_id
- membership_status
- joined_at
- created_at

A user may belong to multiple organizations.
An organization may contain multiple users.

### Tenant authorization

roles
permissions
role_permissions
membership_roles

Roles and permissions must be organization scoped.
A role name alone never grants access.
Authorization must be checked by the backend.

## 4. Organization Structure

branches
- id
- organization_id
- branch_code
- name
- address
- status

sites
- id
- organization_id
- branch_id
- site_code
- name
- address
- status

Departments and teams can be added when the approved workflow requires them.

## 5. Customer Management

customers
- id
- organization_id
- customer_code
- name
- customer_type
- email
- phone
- billing_address
- status

customer_contacts
- id
- organization_id
- customer_id
- name
- email
- phone
- designation

## 6. Project Management

projects
- id
- organization_id
- branch_id
- site_id
- customer_id
- project_code
- name
- description
- start_date
- planned_end_date
- actual_end_date
- status
- created_at
- updated_at

project_milestones
- id
- organization_id
- project_id
- name
- planned_date
- completed_at
- status

project_tasks
- id
- organization_id
- project_id
- milestone_id
- title
- description
- assigned_membership_id
- priority
- status
- due_date

## 7. BOQ and Estimation

project_boqs
- id
- organization_id
- project_id
- version
- status
- currency_code
- created_at

project_boq_items
- id
- organization_id
- boq_id
- item_number
- description
- unit_of_measure
- quantity
- unit_rate
- tax_rate
- line_total

BOQ revisions and approvals must preserve historical versions.
Approved estimates must not be silently overwritten.

## 8. Vendor and Procurement

vendors
- id
- organization_id
- vendor_code
- name
- contact_details
- status

purchase_orders
- id
- organization_id
- vendor_id
- project_id
- purchase_order_number
- order_date
- expected_delivery_date
- status
- currency_code

purchase_order_items
- id
- organization_id
- purchase_order_id
- material_id
- quantity
- unit_price
- tax_rate

Goods receipts and supplier invoice matching require separate
records and validation rules.

## 9. Inventory

materials
- id
- organization_id
- material_code
- name
- description
- unit_of_measure
- status

warehouses
- id
- organization_id
- branch_id
- warehouse_code
- name
- status

inventory_balances
- id
- organization_id
- warehouse_id
- material_id
- quantity_on_hand
- quantity_reserved
- updated_at

stock_movements
- id
- organization_id
- warehouse_id
- material_id
- movement_type
- quantity
- reference_type
- reference_id
- reason
- created_by_membership_id
- created_at

Stock movement history is authoritative.
Balances must be reconciled against movements.
Concurrent stock changes must be transaction safe.

## 10. Assets and Work Orders

assets
- id
- organization_id
- site_id
- parent_asset_id
- asset_code
- name
- manufacturer
- model
- serial_number
- installation_date
- status

work_orders
- id
- organization_id
- site_id
- asset_id
- project_id
- work_order_number
- title
- description
- priority
- assigned_membership_id
- status
- scheduled_at
- completed_at

## 11. Inspections and Safety

inspections
- id
- organization_id
- site_id
- asset_id
- work_order_id
- inspection_type
- inspection_date
- inspector_membership_id
- result
- status

inspection_items
- id
- organization_id
- inspection_id
- checklist_item
- result
- remarks
- evidence_document_id

Safety permits, risk assessments and incidents require
their own controlled records and approval workflows.

## 12. Documents and Audit

documents
- id
- organization_id
- entity_type
- entity_id
- storage_key
- original_filename
- content_type
- file_size
- checksum
- uploaded_by_membership_id
- created_at

audit_events
- id
- organization_id
- actor_membership_id
- action
- entity_type
- entity_id
- before_data
- after_data
- request_id
- created_at

Document metadata and audit history must be protected
from unauthorized tenant access.

## 13. Tenant-Safe Relationship Rules

For tenant-owned tables:

- Include organization_id.
- Use composite uniqueness where required.
- Use composite foreign keys to enforce same-tenant relationships.
- Validate membership and permissions in the backend.
- Never trust organization_id supplied by the browser.
- Test cross-tenant reads, writes, updates and deletes.

PostgreSQL Row Level Security may provide defense in depth.
Its connection-pool context and database roles must be tested
before enabling it in production.

## 14. Transaction and Concurrency Rules

- Use database transactions for multi-record business operations.
- Prevent negative inventory through database and business rules.
- Use conditional updates or appropriate locking for stock changes.
- Enforce idempotency for retryable business operations.
- Preserve financial and stock movement history.
- Never report success when a transaction fails.

## 15. Decisions Still Requiring Approval

1. Authentication: secure cookie session or token strategy.
2. ORM and migration workflow.
3. Role and permission hierarchy.
4. Inventory costing: FIFO, weighted average or another policy.
5. Currency, tax and financial accounting rules.
6. BOQ revision and approval rules.
7. Asset hierarchy and maintenance scheduling.
8. Document versioning and retention.
9. Audit retention and archival.
10. Database backup and recovery objectives.
11. Regional electrical and safety compliance requirements.

## 16. Implementation Boundary

This document is a logical design proposal.

It is NOT:
- An implemented database.
- An approved final schema.
- A production migration.
- Evidence of tenant isolation.
- Evidence of tested application functionality.

The schema must be reviewed, refined and approved before
creating migrations or application entities.
