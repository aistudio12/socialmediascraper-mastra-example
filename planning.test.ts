import assert from 'node:assert/strict';
import test from 'node:test';
import { planTranscript, readToolResult, withPlanningTools } from './planning.js';

test('real Mastra MCP planning, input refusals and restricted tool surface', { timeout: 120_000 }, async () => {
  const missing = await planTranscript();
  assert.equal(missing.status, 'needs_input');
  await assert.rejects(() => planTranscript('http://example.com/private'), /public HTTPS YouTube URL/);
  const result = await planTranscript('https://www.youtube.com/watch?v=jfKfPfyJRdk');
  assert.equal(result.status, 'preview_only');
  assert.ok('preview' in result);
  assert.equal(result.preview.operation_id, 'youtube_transcript');
  assert.equal(result.preview.method, 'GET');
  assert.deepEqual(result.exposedTools.sort(), ['describe_operation', 'list_operations', 'preview_request']);

  await withPlanningTools(async tools => {
    assert.equal('execute_request' in tools, false);
    await assert.rejects(async () => readToolResult(await tools.preview_request.execute!({
      operation_id: 'youtube_transcript', parameters: {}, idempotency_key: 'mastra-missing-input-001',
    })));
    await assert.rejects(async () => readToolResult(await tools.describe_operation.execute!({
      operation_id: 'not_a_real_operation',
    })));
  });
});
