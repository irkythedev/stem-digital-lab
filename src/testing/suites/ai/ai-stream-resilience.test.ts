/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * AI 流式容错底座守卫的独立入口：只做「登记 → 执行 → 传递退出码」。
 * 用例与断言全部在 ./ai-stream-resilience.suite.ts（注册模块）。
 *
 * 运行：npx tsx src/testing/suites/ai/ai-stream-resilience.test.ts
 */
import { testAsync } from '../../harness';
import { runEntry } from '../../run-entry';
import { registerAiStreamResilienceTests } from './ai-stream-resilience.suite';

await runEntry({
  suite: 'AI 流式容错底座 · 零信任加固',
  register: (test) => registerAiStreamResilienceTests(test, testAsync),
});
