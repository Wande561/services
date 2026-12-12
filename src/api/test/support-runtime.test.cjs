const test = require('node:test');
const assert = require('node:assert/strict');
const { Module } = require('@nestjs/common');
const { NestFactory } = require('@nestjs/core');
const { SupportService } = require('../dist/ai/support/support.service.js');
const { SupportConversationService } = require('../dist/ai/support/support-conversation.service.js');
const { SupportKnowledgeService } = require('../dist/ai/support/support-knowledge.service.js');
const { SupportRuntimeClient, runtimeSupportEnabled } = require('../dist/ai/support/support-runtime.client.js');

function aiService(provider = 'openai') {
  return {
    getProviderConfiguration: () => ({ provider, apiKey: 'server-secret', model: 'configured-model' }),
    selectedProvider: () => provider,
  };
}

function runtimeClient(overrides = {}) {
  return {
    enabled: () => true,
    complete: async () => ({ text: 'Runtime answer', tokenUsage: 9 }),
    ...overrides,
  };
}

test('support runtime feature flag is opt-in only', () => {
  for (const value of ['1', 'true', 'on', 'enabled', 'ON']) {
    assert.equal(runtimeSupportEnabled({ AI_SUPPORT_RUNTIME: value }), true, value);
  }
  for (const value of [undefined, '', '0', 'false', 'off', 'yes', 'enabled-sometimes']) {
    assert.equal(runtimeSupportEnabled({ AI_SUPPORT_RUNTIME: value }), false, String(value));
  }
});

test('runtime client resolves through Nest without a loader provider', async () => {
  class TestModule {}
  Module({ providers: [SupportRuntimeClient] })(TestModule);
  const app = await NestFactory.createApplicationContext(TestModule, { logger: false });
  try {
    const client = app.get(SupportRuntimeClient);
    assert.equal(client.enabled(), false);
  } finally {
    await app.close();
  }
});

test('runtime client maps provider, bounds output, and exposes no tools', async () => {
  let captured = {};
  const fakeRuntimeModule = {
    createProviderModelAdapter: options => { captured.provider = options; return { id: 'fake-model' }; },
    createLocalExecutionAdapter: () => ({ id: 'local' }),
    createAgentRuntime: config => {
      captured.runtime = config;
      return {
        run: async (agent, input, options) => {
          captured.agent = agent;
          captured.input = input;
          captured.options = options;
          return { status: 'Completed', output: ' Grounded answer. ', counters: { totalTokens: 42 } };
        },
      };
    },
  };
  const client = new SupportRuntimeClient(async () => fakeRuntimeModule);
  const result = await client.complete(
    { provider: 'openai', apiKey: 'server-key', model: 'configured-model' },
    'Approved rules',
    [{ role: 'user', content: 'Question' }],
    250,
    1000,
  );
  assert.deepEqual(captured.provider, { provider: 'openai-responses', apiKey: 'server-key' });
  assert.equal(captured.runtime.model.id, 'fake-model');
  assert.equal(captured.runtime.executionAdapter.id, 'local');
  assert.equal(captured.agent.instructions, 'Approved rules');
  assert.equal(captured.agent.model.model, 'configured-model');
  assert.equal(captured.agent.model.maxOutputTokens, 250);
  assert.equal(captured.agent.model.timeoutMs, 1000);
  assert.deepEqual(captured.agent.tools, []);
  assert.equal(captured.agent.limits.maxTurns, 1);
  assert.equal(Object.hasOwn(captured.agent.limits, 'maxToolCalls'), false);
  assert.deepEqual(captured.input.messages, [{ role: 'user', content: 'Question' }]);
  assert.ok(captured.options.signal instanceof AbortSignal);
  assert.deepEqual(result, { text: 'Grounded answer.', tokenUsage: 42 });
});

test('runtime client uses the OpenRouter preset for an OpenRouter provider', async () => {
  let selectedProvider;
  const fakeRuntimeModule = {
    createProviderModelAdapter: options => { selectedProvider = options.provider; return { id: 'fake-model' }; },
    createLocalExecutionAdapter: () => ({}),
    createAgentRuntime: () => ({ run: async () => ({ status: 'Completed', output: 'ok', counters: { totalTokens: 1 } }) }),
  };
  const client = new SupportRuntimeClient(async () => fakeRuntimeModule);
  await client.complete({ provider: 'openrouter', apiKey: 'key', model: 'model' }, 'Rules', [{ role: 'user', content: 'Question' }], 100, 1000);
  assert.equal(selectedProvider, 'openrouter');
});

test('runtime client maps incomplete and failed runs to a safe error', async () => {
  const fakeRuntimeModule = {
    createProviderModelAdapter: () => ({}),
    createLocalExecutionAdapter: () => ({}),
    createAgentRuntime: () => ({ run: async () => ({ status: 'Failed', error: { code: 'x', message: 'upstream key sk-private', retryable: false }, counters: {} }) }),
  };
  const client = new SupportRuntimeClient(async () => fakeRuntimeModule);
  await assert.rejects(
    client.complete({ provider: 'openai', apiKey: 'key', model: 'model' }, 'Rules', [{ role: 'user', content: 'Question' }], 100, 1000),
    error => /Support runtime unavailable/.test(error.message) && !/sk-private/.test(error.message),
  );
});

test('runtime failures log a redacted detail and map to a safe error', async () => {
  const { Logger } = require('@nestjs/common');
  const previousWarn = Logger.prototype.warn;
  let logged = '';
  Logger.prototype.warn = message => { logged = String(message); };
  try {
    const fakeRuntimeModule = {
      createProviderModelAdapter: () => ({}),
      createLocalExecutionAdapter: () => ({}),
      createAgentRuntime: () => { throw new Error('provider rejected sk-private-key'); },
    };
    const client = new SupportRuntimeClient(async () => fakeRuntimeModule);
    await assert.rejects(
      client.complete({ provider: 'openai', apiKey: 'key', model: 'model' }, 'Rules', [{ role: 'user', content: 'Question' }], 100, 1000),
      error => /Support runtime unavailable/.test(error.message) && !/sk-private-key/.test(error.message),
    );
    assert.match(logged, /Support runtime failed/);
    assert.match(logged, /\[redacted\]/);
    assert.doesNotMatch(logged, /sk-private-key/);
  } finally {
    Logger.prototype.warn = previousWarn;
  }
});

test('published runtime executes a bounded support completion through OpenRouter', async () => {
  const previousFetch = global.fetch;
  let sent;
  const sse = events => {
    const text = events.map(event => `data: ${JSON.stringify(event)}\n\n`).join('') + 'data: [DONE]\n\n';
    return {
      ok: true,
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(text));
          controller.close();
        },
      }),
    };
  };
  global.fetch = async (url, options) => {
    sent = { url: String(url), options };
    return sse([
      { choices: [{ delta: { content: 'Grounded runtime answer.' }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 } },
    ]);
  };
  try {
    const client = new SupportRuntimeClient();
    const result = await client.complete(
      { provider: 'openrouter', apiKey: 'server-key', model: 'configured-model' },
      'Approved rules',
      [{ role: 'user', content: 'Question' }],
      100,
      5000,
    );
    assert.deepEqual(result, { text: 'Grounded runtime answer.', tokenUsage: 15 });
    assert.match(sent.url, /openrouter\.ai/);
    const body = JSON.parse(sent.options.body);
    assert.equal(body.stream, true);
    assert.equal(Object.hasOwn(body, 'tools'), false);
  } finally {
    global.fetch = previousFetch;
  }
});

test('support service uses the runtime when the flag is on and keeps role-scoped knowledge', async () => {
  let captured;
  const usageEvents = [];
  const support = new SupportService(
    aiService(),
    { complete: async () => assert.fail('legacy provider must not be called') },
    new SupportKnowledgeService(),
    new SupportConversationService(),
    { record: event => usageEvents.push(event) },
    runtimeClient({
      complete: async (config, system, messages, maxTokens, timeoutMs) => {
        captured = { config, system, messages, maxTokens, timeoutMs };
        return { text: 'Open the published service and request a quote.', tokenUsage: 21 };
      },
    }),
  );
  const result = await support.reply({ userId: 'client-a', role: 'client' }, { message: 'How do I request a quote?' });
  assert.equal(result.answer, 'Open the published service and request a quote.');
  assert.match(captured.system, /authenticated client/);
  assert.doesNotMatch(captured.system, /provider may require a 25% deposit/);
  assert.equal(captured.messages.at(-1).content, 'How do I request a quote?');
  assert.deepEqual(usageEvents, [{ userId: 'client-a', endpoint: 'support', provider: 'openai', success: true, tokenUsage: 21, runtime: true }]);
});

test('support service falls back to the legacy provider when the runtime fails', async () => {
  const support = new SupportService(
    aiService(),
    { complete: async () => ({ text: 'Legacy answer', tokenUsage: 5 }) },
    new SupportKnowledgeService(),
    new SupportConversationService(),
    { record: () => {} },
    runtimeClient({ complete: async () => { throw new Error('runtime unavailable'); } }),
  );
  const result = await support.reply({ userId: 'client-a', role: 'client' }, { message: 'How do I request a quote?' });
  assert.equal(result.answer, 'Legacy answer');
});

test('support service keeps the legacy provider when the feature flag is off', async () => {
  const support = new SupportService(
    aiService(),
    { complete: async () => ({ text: 'Legacy answer', tokenUsage: 5 }) },
    new SupportKnowledgeService(),
    new SupportConversationService(),
    { record: () => {} },
    runtimeClient({ enabled: () => false, complete: async () => assert.fail('runtime must not be called') }),
  );
  const result = await support.reply({ userId: 'client-a', role: 'client' }, { message: 'How do I request a quote?' });
  assert.equal(result.answer, 'Legacy answer');
});
