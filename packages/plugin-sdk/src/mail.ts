export type MailProvider = "gmail" | "outlook-mail" | "imap" | "pop3";

export type MailFolderRole =
  | "inbox"
  | "starred"
  | "sent"
  | "archive"
  | "trash"
  | "custom";

export type MailContextStatus = "included" | "excluded" | "filtered";

export interface MailAccount {
  id: string;
  provider: MailProvider;
  email: string;
  displayName: string;
  authMode: "oauth" | "credentials";
  status: "ok" | "reauth_required" | "error";
  syncEnabled: boolean;
  syncWindowDays: 30 | 90 | 180;
  lastSyncedAt: string | null;
  error?: string;
}

export interface MailFolder {
  id: string;
  accountId: string;
  name: string;
  role: MailFolderRole;
  unreadCount: number;
  selectedForContext: boolean;
}

export interface MailThreadSummary {
  id: string;
  accountId: string;
  folderIds: readonly string[];
  subject: string;
  snippet: string;
  participants: readonly string[];
  lastMessageAt: string;
  messageCount: number;
  hasAttachments: boolean;
  isUnread: boolean;
  contextStatus: MailContextStatus;
}

export interface MailAttachmentMeta {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface MailMessage {
  id: string;
  threadId: string;
  from: string;
  to: readonly string[];
  cc: readonly string[];
  subject: string;
  sentAt: string;
  htmlBody?: string;
  textBody: string;
  /** Sanitized Markdown projected into Lynse AI context when enabled. */
  cleanMarkdown: string;
  attachments: readonly MailAttachmentMeta[];
}

export interface MailListThreadsParams {
  accountId: string;
  folderId: string;
  query?: string;
  cursor?: string;
  limit?: number;
}

export interface MailListThreadsResult {
  threads: readonly MailThreadSummary[];
  nextCursor: string | null;
}

export interface MailSyncResult {
  updatedThreads: number;
  nextCursor: string | null;
}

export interface MailConnectionInput {
  provider: "imap" | "pop3";
  host: string;
  port: number;
  tls: boolean;
  username: string;
  secretKeyRef: string;
}

/** Unified read-only adapter contract shared across OAuth (Phase A) and IMAP/POP3 (Phase B). */
export interface MailAdapter {
  listFolders(accountId: string): Promise<readonly MailFolder[]>;
  listThreads(params: MailListThreadsParams): Promise<MailListThreadsResult>;
  readThread(accountId: string, threadId: string): Promise<readonly MailMessage[]>;
  syncIncremental(accountId: string, cursor?: string): Promise<MailSyncResult>;
  testConnection?(input: MailConnectionInput): Promise<{ ok: boolean; detail?: string }>;
}

/** Preserve existing Gmail IDs while scoping new providers unambiguously. */
export function buildMailContextDocumentId(
  provider: MailProvider,
  accountId: string,
  messageId: string,
): string {
  if (provider === "gmail") return `gmail:${accountId}:${messageId}`;
  return `mail:${provider}:${accountId}:${messageId}`;
}
