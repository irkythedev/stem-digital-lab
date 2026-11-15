/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 化学式与化合价练习 Tab 的 AI 考考我入口与分类上下文守卫。
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import type { TestFn } from '../../harness';
import { repoPath } from '../../repo-paths';

export function registerChemistryFormulasAiQuizTests(test: TestFn): void {
  const src = readFileSync(repoPath('src/pages/ChemistryFormulas.tsx'), 'utf8');

  test('练习 Tab 提供局部 AI 考考我入口并绑定 openQuiz', () => {
    assert.ok(src.includes("'考考你'") && src.includes("'Quiz'"), '须使用与全站一致的考考你/Quiz 文案');
    assert.ok(src.includes('onClick={openQuiz}'), '按钮须绑定现有 openQuiz');
    assert.ok(!src.includes('AskQuizButton'), '不得引用 AskQuizButton，保持 smoke 守卫原样通过');
    assert.ok(src.includes('compact tap32 h-7'), '入口须保持 h-7 紧凑纸墨按钮契约');
  });

  test('practiceCategory 纳入 aiCtx 依赖并按分类注入 topic', () => {
    assert.ok(src.includes('practiceCategory, setAiCtx'), 'practiceCategory 必须进入 aiCtx effect 依赖');
    assert.ok(src.includes('化学式与化合价 · ${categoryName}'), '须生成含分类的中文 topic');
    assert.ok(src.includes('Chemical Formulas & Valency · ${categoryName}'), '须生成含分类的英文 topic');
  });

  test('分类知识范围不得包含固定题的 answer / explanation', () => {
    const start = src.indexOf('const PRACTICE_AI_SCOPE');
    const end = src.indexOf('\n};', start);
    assert.ok(start >= 0 && end > start, 'PRACTICE_AI_SCOPE 必须可定位');
    const scope = src.slice(start, end);
    assert.ok(!/question\.answer|question\.explanation|\banswer\s*:/.test(scope), '分类知识范围不得注入固定题答案或解析');
    for (const category of ['basic', 'pitfall', 'formula', 'order']) {
      assert.ok(scope.includes(`${category}:`), `缺分类 ${category} 的 AI 范围`);
    }
  });
}
