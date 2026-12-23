# Read-Only Mail Plugin (`lynse.mail`)

Reference implementation skeleton for the Lynse read-only email client plugin:

- **Route**: `/mail` (left sidebar entry opens a 3-pane mail client on the right)
- **Phase A**: OAuth read-only adapters (`gmail`, `outlook-mail`) via `connectors.oauthRead` RPC — tokens never enter this plugin
- **Phase B**: Desktop-local direct `imap` (primary) and `pop3` (fallback) adapters backed by host OS keychain storage (`secrets.*`)
- **Security**:
  - Read-only in v1 (no SMTP sending)
  - HTML email bodies must render inside `<iframe sandbox="" referrerPolicy="no-referrer">` with remote images blocked by default
  - Only explicit user-allowed, sanitized Markdown is projected into AI context
