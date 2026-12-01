# Validation log — 2026-12-01

Real local validation, not an official Mastra release or marketplace approval.

Environment: macOS 15.5 arm64; Node 22.22.2; Mastra MCP 2.11.0; Mastra Core 1.86.0; TypeScript 7.0.2; tsx 4.23.15. The MIT Python stdio adapter is pinned to 724ae6103d7f12b5212e3e60ad5399f2b64fd36e.

- A fresh `npm ci --ignore-scripts` completed from the exact lockfile with zero audit advisories. Typecheck passed on the release layout.
- Real MCP session through Mastra discovered the server and executed list_operations, describe_operation and preview_request for youtube_transcript.
- The public planning toolset contained exactly those three tools; execute_request was absent. The underlying server still implements it. This verifies the application surface, not restrictions on unrelated host tools.
- Missing URL returned needs_input before session startup; a non-HTTPS/non-YouTube URL was rejected.
- Actual missing-required-input and unknown-operation MCP calls were refused. The error log lines are expected negative cases, not failed positive checks.
- Node's test runner reported one passing integration test containing these assertions, zero failed tests. These are not eight separate tests or a model conversation.
- Demo returned real preview_only metadata, GET, youtube_transcript, snapshot 2026-11-23.2 and estimated 0.002444000 USD under price version 2026-11-23.retail-1. This was not a live quote or transcript fetch. Snapshot live_status metadata does not establish current availability.
- Dependency audit after the tsx update reported zero advisories. This is a dated package report, not security certification. The initial low-severity esbuild development-server advisory was removed by updating the development dependency; no development server was run.
- Initial runtime attempt failed before tools were available because a shared uv cache entry lacked its WHEEL file. A project-local clean UV_CACHE_DIR fixed the environment. No global cache was deleted or failure represented as success.

No credentials, model/provider inference, paid retrieval, wallet spending, automatic pagination or retry of paid data occurred. No hosted OAuth, Mastra Studio UI, named-host conversation, source transcript availability or independent security certification was tested. Client disconnect runs in finally; the test process exited successfully.

The exact dependency lockfile and runnable checks are included. Installation can use the network to download public packages and fixed source; subsequent planning reads the bundled snapshot locally. Community maintenance follows issue #32056, rather than opening a core Mastra PR after maintainers directed it to an independent repository.
