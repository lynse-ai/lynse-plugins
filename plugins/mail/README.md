# Read-Only Mail Plugin (`lynse.mail`)

Reference implementation for the Lynse read-only email client plugin (`v0.2.0`, Phase A + Phase B):

- **Route**: `/mail` (left sidebar entry opens a 3-pane mail client on the right)
- **Phase A (OAuth BFF)**: Read-only `gmail` (`gmail.readonly`) and `outlook-mail` (`Mail.Read`) adapters via `connectors.oauthRead` RPC — OAuth tokens never enter this plugin
- **Phase B (Direct TLS)**: Read-only `imap` (primary: `EXAMINE`, `BODY.PEEK`, RFC 2971 `ID` for 163/126 compatibility, Modified UTF-7 folder names) and `pop3` (fallback: `UIDL`, `TOP`, `RETR` dot-unstuffing) with presets (`src/presets.ts`) and host OS keychain storage (`secrets.*`)
- **Security**:
  - Read-only in v1 (no SMTP sending)
  - TLS mandatory for direct IMAP (993) / POP3 (995); CR/LF injection rejected
  - HTML email bodies must render inside `<iframe sandbox="" referrerPolicy="no-referrer">` with remote images blocked by default
  - Only explicit user-allowed, sanitized Markdown is projected into AI context; attachments are metadata-only
