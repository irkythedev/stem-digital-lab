/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 划词调用 AI · 选区清洗的独立入口：只做「登记 → 执行 → 传递退出码」。
 * 用例与断言全部在 `./ai-selection-extract.suite.ts`。
 *
 * 运行：npx tsx src/testing/suites/ai/ai-selection-extract.test.ts
 */
import { runEntry } from '../../run-entry';
import { registerAiSelectionExtractTests } from './ai-selection-extract.suite';

await runEntry({
  suite: 'AI 划词 · 选区清洗与引用骨架',
  register: registerAiSelectionExtractTests,
});
