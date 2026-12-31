// 与模块对照实施表同名。分组、状态和中文说明从实施表读取。
export const scopes: Record<string, string> = {
  'Agent Actions':
    'Use the same permissions and audit trail as other actions. Recheck access even for previously discovered tools.',
  'Agentforce Sessions':
    'Keep conversation state and human confirmation in the app. Authorize each call as the acting user.',
  'Model Integration / Prompt Templates':
    'Sora selects the model. Restrict templates and context by caller permissions before sending data to a model.',
  'Metadata API':
    'Validate, deploy, quick deploy or cancel using REST. Each Org activates the resulting version separately.',
  'Metadata REST Extensions':
    'Use REST for the other 11 metadata operations, including discovery, reads, component edits and asynchronous retrieval. Recheck access on download.',
  'sObjects':
    'Describe standard and custom objects and enforce field access on reads and writes. In the example, invoices are read-only and reviews are writable.',
  'Fields & Relationships':
    'Validate field constraints and relationships, including visibility of referenced records.',
  'Record Types / Formulas / Validation Rules':
    'Manage record types, formulas, validation rules and custom metadata. Check dependencies and migration of existing values.',
  'Page Layouts / List Views':
    'Load layouts, lists and quick actions. Return only authorized logical object SQL in view definitions.',
  'Data Ingestion / Sharing':
    'Link sources by explicit business identifiers and track mappings, ownership and access.',
  'REST API':
    'Discover versions at /services/data and authorized resources at /services/data/v1.',
  'Query / Logical Object SQL':
    'Use read-only PostgreSQL SELECT on logical objects defined by metadata. Check projected and filtered fields and restrict rows before counting or paging.',
  'Search / Suggestions':
    'Search by business ID or keyword and offer full-text search and suggestions. Check permissions on filtered and sorted fields.',
  'Invocable Actions':
    'Discover standard and custom actions, recheck access and return results in input order. Recover review submissions by request ID.',
  'Platform Events':
    'Discover event schemas by name or ID. Deliver committed events and authorize log downloads separately.',
  'Pub/Sub API':
    'Use flow control and replay positions to resume subscriptions. Deduplicate by event ID and restrict publishing to authorized producers.',
  'Change Data Capture':
    'Track record changes and reconcile updates and deletions by business key after replay expires.',
  'Bulk API 2.0':
    'Use logical object SQL for asynchronous queries. Recheck access on execution and download. Reconcile successful, failed and unprocessed rows.',
  'Composite':
    'Keep collections, composite, batch and tree requests. Authorize each subrequest and handle partial success within resource-specific rollback boundaries.',
  'Flow / Approval Processes':
    'Orchestrate flows and retain approvals and work items. Recheck business eligibility after reassignment, recall or recovery.',
  'Named / External Credentials':
    'Separate connection settings from delegated access. Isolate sandbox credentials from live devices and payment services.',
  'Custom Notifications':
    'Track acceptance, delivery, reading and action separately so delivery cannot imply approval.',
  'Connect REST API':
    'Keep shared resources such as files. Check access to the linked record and file version and audit downloads.',
  'Salesforce Connect / External Services':
    'Access external objects and services as the caller with bounded requests, paging and explicit failure handling.',
  'Connectors / Integration':
    'Manage connector permissions, mappings and limits per app. Call external systems outside transactions and honor provider retry rules.',
  'Identity':
    'Identify employees, customers and partners in the same identity system. Verify Org, app and actor, distinguish delegated access and reject revoked tokens.',
  'Permission Sets':
    'Assign or revoke object, field and action permissions within app limits. Installation grants no user access.',
  'Sharing / Organization-Wide Defaults':
    'Determine visible records from defaults, ownership, rules and explicit shares. Recheck queries and lookups after revocation.',
  'Setup Audit Trail / Event Monitoring':
    'Trace installations, permissions and settings. Look up business decisions and amounts at the source of the change.',
  'Consent and Portability':
    'Check consent by purpose, channel and time. Authorize export requests and downloads separately.',
  'Shield / Data Mask':
    'Control sensitive field access and retention and mask customer data copied to test environments.',
  'Backup & Recover':
    'Scope backups and recovery to an Org. Check dependencies and conflicts before restoration.',
  'Reports and Dashboards':
    'Enforce the same data access for reports, dashboards, details and exports. Reconcile totals by grain, currency and cutoff.',
  'Analytics Datasets / Warehouse Integration':
    'Connect warehouses and authorize datasets and metrics. Trace totals to details using consistent metric definitions.',
  'Sales / Service / Marketing / Commerce':
    'Products own business data. Apps use common object, action and event contracts to access authorized records.',
  'Knowledge':
    'Filter articles by category, channel and language. Recheck access when reading the full article.',
  'Scheduler':
    'Find candidates and time slots. Field service verifies skills, territory and availability before assignment.',
  'Files':
    'Manage file versions and links. Pin evidence to a version and reject old download links after revocation.',
  'Messaging Channels / Callbacks':
    'Link external messages to business records. Recheck callback permissions and prevent duplicate effects.',
  'Industries / Decision Tables':
    'Reuse decision tables, constrained expressions and dynamic forms. Products own quotes, loyalty and subscription state.',
  'Tooling API':
    'Query management objects using logical object SQL. Authorize component, dependency and deployment operations separately.',
  'Sandboxes':
    'Provision isolated sandboxes. Mask copied or refreshed data and keep production credentials out.',
  'Packaging / Managed 2GP':
    'Validate dependencies and manage installation and activation per Org. Retain versions needed by in-flight work.',
  'Deployment / Release Management':
    'Validate staged delivery, recovery and traceability. Record the basis for each version change.',
  'OpenKindo CLI':
    'Use public contracts for environment management, definition sync, deployment and automated checks.',
  'User Interface API':
    'Load objects, forms, lists and lookups. Use equality filters on logical fields and verify read access for filtering and sorting.',
  'Lightning App Builder / App Manager':
    'Configure applications, layouts and navigation. External apps can connect independently through public interfaces.',
  'Custom Logic / Asynchronous Jobs':
    'Run isolated TypeScript extensions, custom APIs, actions and event handlers. Bind jobs to an identity, quotas and an audit trail.',
  'Web Components / Page Integration':
    'Render metadata-driven pages with React and the UI API. Scope fields and actions to the caller.',
  'Customer / Partner Portals':
    'Scope self-service tasks by customer or partner identity and active delegation. Authorize guests separately.',
  'Mobile Access / Offline Sync':
    'On reconnect, deduplicate by operation ID and check permissions and version conflicts. Syncing receipts must never repeat a physical action.',
  'Private App Catalog / Distribution':
    'Distribute apps and extensions privately to designated Orgs. Verify publishers, licenses and version dependencies.',
  'Org / Licenses':
    'Distinguish production from sandboxes. Isolate data, credentials, entitlements and regions by Org.',
  'Governor Limits':
    'Inspect remaining limits and bound page sizes, batches and concurrency by app and workload.',
  'Regional Deployment / Recovery':
    'Validate multi-cloud deployment, regional isolation, data residency and recovery against tenant requirements. Operations manages clusters.',
}
