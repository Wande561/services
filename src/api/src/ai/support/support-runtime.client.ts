import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import type { AiCompletion, AiMessage } from '../providers/ai-provider.client';
import type { AiProviderConfiguration, AiProviderName } from '../ai.service';

type RuntimeModule = Pick<
  typeof import('@kasitek/runtime'),
  'createAgentRuntime' | 'createLocalExecutionAdapter' | 'createProviderModelAdapter'
>;

export type RuntimeLoader = () => Promise<RuntimeModule>;

export const SUPPORT_RUNTIME_LOADER = 'SERVICE_CONNECT_SUPPORT_RUNTIME_LOADER';

/**
 * TypeScript compiles a normal import() to require() under module: commonjs.
 * Vercel's Node function runtime rejects require() of this ESM-only package,
 * so keep a real dynamic import behind an indirect call.
 */
const dynamicImport = new Function('specifier', 'return import(specifier)') as (
  specifier: string,
) => Promise<unknown>;

/**
 * The static resolve call is what lets Vercel's file tracer include this
 * ESM-only package in the serverless function. The package is still loaded
 * with import(), never require().
 */
const runtimeEntry = require.resolve('@kasitek/runtime');

const defaultRuntimeLoader: RuntimeLoader = () =>
  dynamicImport(runtimeEntry) as Promise<RuntimeModule>;

/** The published runtime uses Chat Completions for OpenAI; the existing client uses Responses. */
function runtimeProviderName(provider: AiProviderName): string {
  return provider === 'openai' ? 'openai-responses' : provider;
}

export function runtimeSupportEnabled(environment: NodeJS.ProcessEnv = process.env): boolean {
  const value = (environment.AI_SUPPORT_RUNTIME ?? '').trim().toLowerCase();
  return value === '1' || value === 'true' || value === 'on' || value === 'enabled';
}

/**
 * Optional runtime-backed execution for the read-only support assistant.
 *
 * The approved support knowledge is still supplied by SupportService and is
 * preloaded into the system prompt. This client exposes no tools, no database
 * access, and no write actions. It is only selected when AI_SUPPORT_RUNTIME is
 * explicitly enabled; the legacy provider path remains the default and the
 * fallback.
 */
@Injectable()
export class SupportRuntimeClient {
  private readonly logger = new Logger(SupportRuntimeClient.name);
  private readonly loadRuntime: RuntimeLoader;

  constructor(@Optional() @Inject(SUPPORT_RUNTIME_LOADER) loadRuntime?: RuntimeLoader) {
    this.loadRuntime = loadRuntime ?? defaultRuntimeLoader;
  }

  enabled(): boolean {
    return runtimeSupportEnabled();
  }

  async complete(
    config: AiProviderConfiguration,
    system: string,
    messages: AiMessage[],
    maxTokens: number,
    timeoutMs: number,
  ): Promise<AiCompletion> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const runtimeModule = await this.loadRuntime();
      const runtime = runtimeModule.createAgentRuntime({
        model: runtimeModule.createProviderModelAdapter({
          provider: runtimeProviderName(config.provider),
          apiKey: config.apiKey,
        }),
        executionAdapter: runtimeModule.createLocalExecutionAdapter(),
      });

      const outcome = await runtime.run(
        {
          id: 'serviceconnect-support',
          name: 'ServiceConnect Support Assistant',
          instructions: system,
          model: {
            model: config.model,
            temperature: 0.2,
            maxOutputTokens: maxTokens,
            timeoutMs,
          },
          tools: [],
          limits: { maxTurns: 1 },
        },
        {
          messages: messages.map(message => ({ role: message.role, content: message.content })),
        },
        { signal: controller.signal },
      );

      if (outcome.status !== 'Completed') throw new Error('Support runtime did not complete');
      const text = outcome.output.trim().slice(0, 4000);
      if (!text) throw new Error('Support runtime returned no answer');
      const tokenUsage = outcome.counters.totalTokens;
      return {
        text,
        ...(Number.isSafeInteger(tokenUsage) && tokenUsage >= 0 ? { tokenUsage } : {}),
      };
    } catch (error) {
      const detail = error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error';
      this.logger.warn(`Support runtime failed: ${detail.replace(/sk-[A-Za-z0-9_-]+/g, '[redacted]').slice(0, 300)}`);
      throw new Error('Support runtime unavailable');
    } finally {
      clearTimeout(timer);
    }
  }
}
