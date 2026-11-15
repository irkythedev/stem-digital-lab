/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 */
import { runEntry } from '../../run-entry';
import { registerAiHunyuanLongThinkingTests } from './ai-hunyuan-long-thinking.suite';

await runEntry({
  suite: 'AI 长思考 · 腾讯混元与流式体验',
  register: registerAiHunyuanLongThinkingTests,
});
