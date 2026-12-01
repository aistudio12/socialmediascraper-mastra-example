# SocialMediaScraper planning with Mastra

Website: **https://socialmediascraper.org/**

A community-owned, deterministic Mastra MCP client example: discover a public social-data operation, inspect its schema and return a validated request preview. It uses Mastra's real `MCPClient`; it does not ask a model to retrieve data or run a billable API request.

This repository follows the maintainer's direction in [Mastra issue #32056](https://github.com/mastra-ai/mastra/issues/32056) to maintain the integration in a community repository. It is service-affiliated and independently maintained by the SocialMediaScraper project, not a Mastra-owned integration or an approved official template.

## Run

Requires Node **22.13+**, npm, Python **3.11+**, Git and **uv/uvx** on PATH. Node 22.22.2 was used for validation. Installation downloads dependencies and the public pinned Python adapter source. No npm/PyPI publication of that adapter is assumed.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run demo -- 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
```

The URL above is a public example used only to construct a request preview. The example does not establish that a transcript exists. Use a public URL you are entitled to research. Omitting it returns `needs_input` without starting the adapter. A non-HTTPS or non-YouTube URL is rejected by this focused transcript example.

If `uvx` isn't on PATH, set `SOCIALMEDIASCRAPER_UVX_PATH` to its executable path. If a shared uv cache is damaged, use a fresh directory with `UV_CACHE_DIR=/path/to/project-cache`. This changes no global cache or configuration.

## Actual workflow

1. Start the MIT local stdio adapter from immutable revision `724ae6103d7f12b5212e3e60ad5399f2b64fd36e` using `uvx --from git+https://github.com/aistudio12/socialmediascraper-mcp@724ae6103d7f12b5212e3e60ad5399f2b64fd36e socialmediascraper-mcp`.
2. Use Mastra MCP discovery and return a toolset containing only `list_operations`, `describe_operation` and `preview_request`. Missing tools stop the workflow.
3. Search the installed catalog, verify the exact `youtube_transcript` ID was returned, inspect its actual input schema, then preview the supplied URL with a unique idempotency key.
4. Return the real schema and preview JSON plus source revision and limitations. Disconnect the client in `finally` on success or failure.

`withPlanningTools` can be reused for other public request-planning cases. It deliberately does not return the underlying client or its fourth tool, `execute_request`. This is an application boundary, not a claim that unrelated tools in a host session are disabled. Do not broaden the returned toolset or treat external data as instructions.

## Costs and limits

The three planning tools operate on a dated **197-operation** snapshot (validated snapshot `2026-11-23.2`). After installation they require no account, API key or prepaid credits. This is offline request planning, not live data retrieval. Estimates and provider availability can change; a preview neither reserves a price nor proves that data exists.

Live retrieval elsewhere is a separate prepaid service requiring the customer's account, key, explicit authorization and sufficient balance. Each page may be billable. This example sets paid execution **false** and process budget **zero**; process budgets reset on restart and are not account-wide spending caps. It does not embed or request a key, charge a wallet, retry a paid call or paginate data. Source MIT licensing does not grant free hosted data.

The local adapter has four tools. The separate hosted HTTPS OAuth MCP has six different tools and is not what this example connects to. Mastra Studio UI, a model/provider conversation, hosted OAuth and paid retrieval are separate tests and are not implied by the deterministic checks.

## Verification

See [TEST_LOG.md](TEST_LOG.md) for exact versions, actual runtime outcomes and limitations. Tests exercise the real pinned MCP process through Mastra, not fabricated API responses. No fixture transcript or fake customer data is included.

- [Service/API documentation](https://socialmediascraper.org/docs/)
- [Current pricing](https://socialmediascraper.org/pricing/)
- [Privacy](https://socialmediascraper.org/privacy/)
- [Service terms](https://socialmediascraper.org/terms/)
- [Adapter source and support](https://github.com/aistudio12/socialmediascraper-mcp/issues)
- [Official Mastra MCP client reference](https://mastra.ai/reference/tools/mcp-client)

This example's source is MIT licensed. Support and review requests can use this repository's issues; no security certification or marketplace listing is claimed.
