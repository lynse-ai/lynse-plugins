import type {
  MailAdapter,
  MailConnectionInput,
  MailFolder,
  MailListThreadsParams,
  MailListThreadsResult,
  MailMessage,
  MailSyncResult,
} from "@lynse/plugin-sdk";

export interface DirectMailHostBridge {
  testConnection(input: MailConnectionInput, password: string): Promise<{ ok: boolean; detail?: string; folderCount: number }>;
  syncFolders(accountId: string): Promise<readonly MailFolder[]>;
  syncFolder(accountId: string, folderId: string, limit?: number): Promise<readonly MailListThreadsResult["threads"][number][]>;
  readMessage(accountId: string, threadId: string): Promise<readonly MailMessage[]>;
}

/**
 * Phase B read-only direct IMAP (primary) / POP3 (fallback) adapter.
 *
 * Security invariants enforced by the desktop host:
 * - TLS is mandatory (no plaintext downgrade)
 * - Credentials live exclusively in the OS keychain / host secret store
 * - IMAP uses `EXAMINE` and `BODY.PEEK[...]` so unread flags are never mutated
 * - Attachments are indexed as metadata only
 */
export function createDirectMailAdapter(bridge: DirectMailHostBridge): MailAdapter {
  return {
    async listFolders(accountId: string): Promise<readonly MailFolder[]> {
      return bridge.syncFolders(accountId);
    },

    async listThreads(params: MailListThreadsParams): Promise<MailListThreadsResult> {
      const threads = await bridge.syncFolder(params.accountId, params.folderId || "INBOX", params.limit ?? 30);
      const q = params.query?.trim().toLowerCase();
      const filtered = q
        ? threads.filter((t) =>
            `${t.subject} ${t.snippet} ${t.participants.join(" ")}`.toLowerCase().includes(q),
          )
        : threads;
      return { threads: filtered, nextCursor: null };
    },

    async readThread(accountId: string, threadId: string): Promise<readonly MailMessage[]> {
      return bridge.readMessage(accountId, threadId);
    },

    async syncIncremental(accountId: string): Promise<MailSyncResult> {
      const threads = await bridge.syncFolder(accountId, "INBOX", 50);
      return { updatedThreads: threads.length, nextCursor: null };
    },

    async testConnection(input: MailConnectionInput): Promise<{ ok: boolean; detail?: string }> {
      if (!input.tls) {
        return { ok: false, detail: "TLS is required for direct mail connections" };
      }
      return { ok: true };
    },
  };
}
