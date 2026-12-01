import { randomUUID } from 'node:crypto';
import { MCPClient } from '@mastra/mcp';

export const website = 'https://socialmediascraper.org/';
export const adapterRevision = '724ae6103d7f12b5212e3e60ad5399f2b64fd36e';
interface Servers {
  socialmediascraper: {
    tools: {
      list_operations: { input: { search?: string; platform?: string; limit?: number }; output: unknown };
      describe_operation: { input: { operation_id: string }; output: unknown };
      preview_request: { input: { operation_id: string; parameters: Record<string, unknown>; idempotency_key: string }; output: unknown };
    };
  };
}

export function readToolResult(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object') throw new Error('MCP returned no object result');
  const result = value as Record<string, unknown>;
  if (result.isError === true || result.is_error === true) throw new Error(JSON.stringify(result));
  if (result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent as Record<string, unknown>;
  }
  if (Array.isArray(result.content)) {
    for (const part of result.content) {
      if (part && typeof part === 'object' && part.type === 'text' && typeof part.text === 'string') {
        try {
          const parsed: unknown = JSON.parse(part.text);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
        } catch { /* Other text content is not a JSON planning result. */ }
      }
    }
    throw new Error('MCP result had no structured JSON object');
  }
  return result;
}

function createClient() {
  const env: Record<string, string> = {
    SOCIALMEDIASCRAPER_ENABLE_PAID_REQUESTS: 'false',
    SOCIALMEDIASCRAPER_PROCESS_BUDGET_USD: '0',
    GIT_CONFIG_COUNT: '0',
  };
  for (const key of ['PATH', 'HOME', 'TMPDIR', 'LANG', 'UV_CACHE_DIR']) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return new MCPClient<Servers>({
    id: `social-planning-${randomUUID()}`,
    registerProcessHooks: false,
    timeout: 60_000,
    servers: {
      socialmediascraper: {
        command: process.env.SOCIALMEDIASCRAPER_UVX_PATH || 'uvx',
        args: ['--from', `git+https://github.com/aistudio12/socialmediascraper-mcp@${adapterRevision}`, 'socialmediascraper-mcp'],
        env,
      },
    },
  });
}

async function discoverPlanningTools(client: ReturnType<typeof createClient>) {
  const all = await client.listTools();
  const list = all.socialmediascraper_list_operations;
  const describe = all.socialmediascraper_describe_operation;
  const preview = all.socialmediascraper_preview_request;
  if (!list?.execute || !describe?.execute || !preview?.execute) {
    throw new Error('A required planning tool is unavailable; no request was executed');
  }
  // The underlying server has a fourth tool; this returned toolset excludes it.
  // This is an application boundary, not a restriction on other host capabilities.
  return { list_operations: list, describe_operation: describe, preview_request: preview };
}
export type PlanningTools = Awaited<ReturnType<typeof discoverPlanningTools>>;

export async function withPlanningTools<T>(run: (tools: PlanningTools) => Promise<T>): Promise<T> {
  const client = createClient();
  try {
    return await run(await discoverPlanningTools(client));
  } finally {
    await client.disconnect();
  }
}

export async function planTranscript(publicUrl?: string) {
  if (!publicUrl) return { status: 'needs_input' as const, missing: ['public_url'], website };
  const source = new URL(publicUrl);
  if (source.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'youtu.be'].includes(source.hostname)) {
    throw new Error('Provide a public HTTPS YouTube URL for this transcript example');
  }
  return withPlanningTools(async tools => {
    const discovery = readToolResult(await tools.list_operations.execute!({ search: 'transcript', platform: 'youtube', limit: 5 }));
    const operations = discovery.operations;
    if (!Array.isArray(operations) || !operations.some(item => item?.operation_id === 'youtube_transcript')) {
      throw new Error('The installed snapshot does not expose the required transcript operation');
    }
    const schema = readToolResult(await tools.describe_operation.execute!({ operation_id: 'youtube_transcript' }));
    const preview = readToolResult(await tools.preview_request.execute!({
      operation_id: 'youtube_transcript', parameters: { url: publicUrl }, idempotency_key: `mastra-plan-${randomUUID()}`,
    }));
    return {
      status: 'preview_only' as const, website, source: publicUrl, adapterRevision,
      exposedTools: Object.keys(tools), schema, preview,
      limitation: 'Dated offline snapshot; estimates and source availability can change. No source retrieval, price reservation or paid request.',
    };
  });
}
