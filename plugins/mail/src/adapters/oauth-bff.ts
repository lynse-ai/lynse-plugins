import {
  buildMailContextDocumentId,
  type ContextDocument,
  type MailAdapter,
  type MailFolder,
  type MailListThreadsParams,
  type MailListThreadsResult,
  type MailMessage,
  type MailProvider,
  type MailSyncResult,
  type PluginClient,
} from "@lynse/plugin-sdk";

export type OAuthMailProvider = Extract<MailProvider, "gmail" | "outlook-mail">;

/**
 * Phase A read-only adapter backed by the host `connectors.oauthRead` RPC.
 * OAuth access/refresh tokens stay exclusively inside the host BFF.
 */
export function createOAuthMailAdapter(
  client: PluginClient,
  provider: OAuthMailProvider,
): MailAdapter {
  return {
    async listFolders(accountId: string): Promise<readonly MailFolder[]> {
      const response = await client.connectors.oauthRead<{ data?: { folders?: MailFolder[] } }>({
        provider,
        operation: "list_folders",
        accountId,
      });
      return response.data?.folders ?? [];
    },

    async listThreads(params: MailListThreadsParams): Promise<MailListThreadsResult> {
      const response = await client.connectors.oauthRead<{
        data?: { threads?: MailListThreadsResult["threads"]; next_page_token?: string | null };
      }>({
        provider,
        operation: "list_threads",
        accountId: params.accountId,
        arguments: {
          folder_id: params.folderId,
          query: params.query ?? "",
          page_token: params.cursor ?? "",
          max_results: params.limit ?? 50,
        },
      });
      return {
        threads: response.data?.threads ?? [],
        nextCursor: response.data?.next_page_token ?? null,
      };
    },

    async readThread(accountId: string, threadId: string): Promise<readonly MailMessage[]> {
      const response = await client.connectors.oauthRead<{ data?: { messages?: MailMessage[] } }>({
        provider,
        operation: "read_thread",
        accountId,
        arguments: { thread_id: threadId },
      });
      return response.data?.messages ?? [];
    },

    async syncIncremental(accountId: string, cursor?: string): Promise<MailSyncResult> {
      const list = await this.listThreads({
        accountId,
        folderId: "inbox",
        cursor,
        limit: 100,
      });
      return {
        updatedThreads: list.threads.length,
        nextCursor: list.nextCursor,
      };
    },
  };
}

/** Project a sanitized read-only message into a Lynse AI context document. */
export function toContextDocument(
  provider: MailProvider,
  accountId: string,
  message: MailMessage,
  aiContextEnabled: boolean,
): ContextDocument {
  return {
    id: buildMailContextDocumentId(provider, accountId, message.id),
    kind: provider === "gmail" ? "gmail" : "mail",
    title: message.subject || "Untitled message",
    markdown: message.cleanMarkdown || message.textBody,
    createdAt: message.sentAt,
    updatedAt: message.sentAt,
    tags: [message.from],
    aiContextEnabled,
    metadata: {
      source: "mail",
      provider,
      accountId,
      threadId: message.threadId,
      messageId: message.id,
    },
  };
}
