export interface ContextDocument {
  /** Must start with the plugin manifest's declared `contextSource.idPrefix`. */
  id: string;
  kind: string;
  title: string;
  markdown: string;
  createdAt: string;
  updatedAt: string;
  tags?: readonly string[];
  aiContextEnabled: boolean;
  metadata?: Readonly<Record<string, string | number | boolean>>;
}

export interface ContextUpsertResult {
  accepted: number;
  rejected: readonly { id: string; reason: string }[];
}
