import type { ContextDocument, ContextUpsertResult } from "./context";
import type { PluginEventName } from "./manifest";

export const PLUGIN_RPC_CHANNEL = "lynse-plugin-rpc-v1";

export type PluginRpcMethod =
  | "context.upsertDocuments"
  | "context.removeDocuments"
  | "context.setExcluded"
  | "storage.get"
  | "storage.set"
  | "storage.delete"
  | "secrets.get"
  | "secrets.set"
  | "secrets.delete"
  | "ui.getThemeTokens"
  | "ui.navigate"
  | "ui.toast"
  | "events.subscribe"
  | "connectors.oauthRead"
  | "net.fetch";

export interface PluginRpcRequest {
  channel: typeof PLUGIN_RPC_CHANNEL;
  id: string;
  method: PluginRpcMethod;
  params?: unknown;
}

export interface PluginRpcResponse {
  channel: typeof PLUGIN_RPC_CHANNEL;
  id: string;
  ok: boolean;
  result?: unknown;
  error?: { code: string; message: string };
}

export interface ThemeTokens {
  mode: "light" | "dark";
  tokens: Readonly<Record<string, string>>;
}

export interface OAuthReadParams {
  provider: string;
  operation: string;
  accountId: string;
  arguments?: Readonly<Record<string, unknown>>;
}

export interface PluginClient {
  context: {
    upsertDocuments(docs: readonly ContextDocument[]): Promise<ContextUpsertResult>;
    removeDocuments(ids: readonly string[]): Promise<void>;
    setExcluded(id: string, excluded: boolean): Promise<void>;
  };
  storage: {
    get<T = unknown>(key: string): Promise<T | null>;
    set(key: string, value: unknown): Promise<void>;
    delete(key: string): Promise<void>;
  };
  secrets: {
    get(key: string): Promise<string | null>;
    set(key: string, value: string): Promise<void>;
    delete(key: string): Promise<void>;
  };
  ui: {
    getThemeTokens(): Promise<ThemeTokens>;
    navigate(path: string): Promise<void>;
    toast(message: string): Promise<void>;
  };
  events: {
    subscribe(eventName: PluginEventName): Promise<void>;
  };
  connectors: {
    oauthRead<T = unknown>(params: OAuthReadParams): Promise<T>;
  };
  net: {
    fetch(url: string, init?: { method?: "GET" | "POST"; headers?: Record<string, string>; body?: string }): Promise<{
      status: number;
      body: string;
    }>;
  };
}

export interface PluginRpcTransport {
  call<T = unknown>(method: PluginRpcMethod, params?: unknown): Promise<T>;
}

/** Create a typed plugin client over a `postMessage` or custom RPC transport. */
export function createPluginClient(transport?: PluginRpcTransport): PluginClient {
  const rpc = transport ?? createWindowPostMessageTransport();
  return {
    context: {
      upsertDocuments: (docs) => rpc.call<ContextUpsertResult>("context.upsertDocuments", { docs }),
      removeDocuments: (ids) => rpc.call<void>("context.removeDocuments", { ids }),
      setExcluded: (id, excluded) => rpc.call<void>("context.setExcluded", { id, excluded }),
    },
    storage: {
      get: <T = unknown>(key: string) => rpc.call<T | null>("storage.get", { key }),
      set: (key, value) => rpc.call<void>("storage.set", { key, value }),
      delete: (key) => rpc.call<void>("storage.delete", { key }),
    },
    secrets: {
      get: (key) => rpc.call<string | null>("secrets.get", { key }),
      set: (key, value) => rpc.call<void>("secrets.set", { key, value }),
      delete: (key) => rpc.call<void>("secrets.delete", { key }),
    },
    ui: {
      getThemeTokens: () => rpc.call<ThemeTokens>("ui.getThemeTokens"),
      navigate: (path) => rpc.call<void>("ui.navigate", { path }),
      toast: (message) => rpc.call<void>("ui.toast", { message }),
    },
    events: {
      subscribe: (eventName) => rpc.call<void>("events.subscribe", { eventName }),
    },
    connectors: {
      oauthRead: <T = unknown>(params: OAuthReadParams) => rpc.call<T>("connectors.oauthRead", params),
    },
    net: {
      fetch: (url, init) => rpc.call<{ status: number; body: string }>("net.fetch", { url, init }),
    },
  };
}

function createWindowPostMessageTransport(): PluginRpcTransport {
  let seq = 0;
  return {
    call<T = unknown>(method: PluginRpcMethod, params?: unknown): Promise<T> {
      if (typeof window === "undefined" || window.parent === window) {
        return Promise.reject(new Error("Plugin RPC host window is unavailable"));
      }
      const id = `rpc-${Date.now()}-${++seq}`;
      const payload: PluginRpcRequest = {
        channel: PLUGIN_RPC_CHANNEL,
        id,
        method,
        params,
      };
      return new Promise<T>((resolve, reject) => {
        const onMessage = (event: MessageEvent<unknown>) => {
          const data = event.data as Partial<PluginRpcResponse> | null;
          if (!data || data.channel !== PLUGIN_RPC_CHANNEL || data.id !== id) return;
          window.removeEventListener("message", onMessage);
          if (data.ok) {
            resolve(data.result as T);
          } else {
            reject(new Error(data.error?.message ?? data.error?.code ?? "plugin_rpc_failed"));
          }
        };
        window.addEventListener("message", onMessage);
        window.parent.postMessage(payload, "*");
      });
    },
  };
}
