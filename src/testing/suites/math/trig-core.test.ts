/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 三角函数纯函数测试独立入口：只做「登记 → 执行 → 传递退出码」。
 * 用例与断言全部在 `./trig-core.suite.ts`。
 */
import { runEntry } from '../../run-entry';
import { registerTrigCoreTests } from './trig-core.suite';

await runEntry({
  suite: '数学纯函数 · 锐角三角函数核',
  register: registerTrigCoreTests,
});
