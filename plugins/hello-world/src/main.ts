import { createPluginClient, type PluginRpcTransport } from "@lynse/plugin-sdk";

export async function bootstrapHelloWorld(transport?: PluginRpcTransport): Promise<{
  mode: "light" | "dark";
  visits: number;
}> {
  const client = createPluginClient(transport);
  const theme = await client.ui.getThemeTokens();
  const previous = (await client.storage.get<number>("visits")) ?? 0;
  const visits = previous + 1;
  await client.storage.set("visits", visits);
  await client.events.subscribe("theme.changed");
  return { mode: theme.mode, visits };
}
