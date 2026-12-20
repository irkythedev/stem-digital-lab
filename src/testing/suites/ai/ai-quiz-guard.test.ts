/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * Quiz 零 Token 自洽校验守卫的独立入口：只做「登记 → 执行 → 传递退出码」。
 * 用例与断言全部在 ./ai-quiz-guard.suite.ts（注册模块）。
 *
 * 运行：npx tsx src/testing/suites/ai/ai-quiz-guard.test.ts
 */
import { testAsync } from '../../harness';
import { runEntry } from '../../run-entry';
import { registerAiQuizGuardTests } from './ai-quiz-guard.suite';

await runEntry({
  suite: 'Quiz 零 Token 自洽校验 · 零信任加固',
  register: (test) => registerAiQuizGuardTests(test, testAsync),
});
