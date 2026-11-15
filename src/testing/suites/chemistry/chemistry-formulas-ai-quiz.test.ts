/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 化学式与化合价练习 AI 考考我入口测试独立入口。
 */
import { runEntry } from '../../run-entry';
import { registerChemistryFormulasAiQuizTests } from './chemistry-formulas-ai-quiz.suite';

await runEntry({
  suite: '化学式与化合价 · AI 考考我入口与分类上下文',
  register: registerChemistryFormulasAiQuizTests,
});
