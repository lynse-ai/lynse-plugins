import type { MailAccount, MailFolder, MailMessage, MailThreadSummary } from "@lynse/plugin-sdk";

export type MailFilterMode = "all" | "unread" | "in_context" | "has_attachments";

/**
 * State model for the right-hand 3-pane read-only mail client at `/mail`:
 *   Pane 1: accounts & folders
 *   Pane 2: searchable, filterable thread list
 *   Pane 3: sandboxed reader + per-thread AI context toggle
 */
export interface MailClientState {
  accounts: readonly MailAccount[];
  selectedAccountId: string | null;
  folders: readonly MailFolder[];
  selectedFolderId: string | null;
  threads: readonly MailThreadSummary[];
  selectedThreadId: string | null;
  messages: readonly MailMessage[];
  searchQuery: string;
  filter: MailFilterMode;
  /** External images stay blocked until the user opts in for the current thread. */
  allowExternalImages: boolean;
}

export function createInitialMailClientState(): MailClientState {
  return {
    accounts: [],
    selectedAccountId: null,
    folders: [],
    selectedFolderId: null,
    threads: [],
    selectedThreadId: null,
    messages: [],
    searchQuery: "",
    filter: "all",
    allowExternalImages: false,
  };
}
