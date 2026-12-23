# Plugin Security Guidelines

1. **Zero secrets in plugin bundles**: Never embed OAuth client secrets, API keys, or service tokens inside frontend plugin code. Use host `connectors.oauthRead` for OAuth providers or `secrets.*` (OS keychain) for user-provided app passwords/authorization codes.
2. **Untrusted HTML rendering**: Plugins that display external HTML (such as email bodies) must never use `dangerouslySetInnerHTML`. Render inside `<iframe sandbox="" referrerPolicy="no-referrer" srcDoc={...}>` and block remote tracking images by default.
3. **Prompt injection boundaries**: External text synced into AI context must carry explicit provenance metadata (`kind`, `source`, sender/author, ID) and must never autonomously trigger write actions (such as sending mail).
4. **TLS by default**: Direct protocol adapters (IMAP/POP3) must default to TLS (993/995) and never silently downgrade to plaintext.
5. **Immediate revocation**: Disconnecting an account or disabling a plugin must immediately mark its projected context items as excluded.
