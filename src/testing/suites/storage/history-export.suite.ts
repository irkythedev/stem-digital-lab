/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 历史/错题导出纯函数与状态栏分段器守卫。
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import type { TestFn } from '../../harness';
import { repoPath } from '../../repo-paths';
import { filterHistoryForExport, formatHistoryJson, formatHistoryMarkdown, formatHistoryPrintHtml, type HistoryExportFilters } from '../../../lib/history-export';

export function registerHistoryExportTests(test: TestFn): void {
  const now = 1_760_000_000_000;
  const history = [
    { id: 'h-math', ts: now - 1000, path: '/', subject: '数学', topic: '二次函数', question: '求 \\(y=x^2\\) 的顶点', answer: '顶点为 \\( (0,0) \\)', model: 'm' },
    { id: 'h-chem-old', ts: now - 10 * 864e5, path: '/', subject: '化学', topic: '化合价', question: 'Fe₂O₃', answer: '+3', model: 'm' },
  ];
  const quiz = [
    { id: 'q-chem-fill', ts: now - 2000, path: '/', subject: '化学', topic: '化合价', question: '铁离子与氧离子组成的化学式？', options: ['Fe2O3'], answerIdx: 0, pickedIdx: -1, correct: false, type: 'fill' as const, fillAnswers: ['Fe2O3'], userAnswer: 'FeO', explanation: '十字交叉', model: 'm' },
    { id: 'q-math-choice', ts: now - 3000, path: '/', subject: '数学', topic: '二次函数', question: '开口方向？', options: ['上', '下'], answerIdx: 0, pickedIdx: 0, correct: true, type: 'choice' as const, model: 'm' },
  ];

  test('多维筛选：仅错题 + 化学 + 填空 + 近 7 天', () => {
    const filters: HistoryExportFilters = { category: 'wrong', subject: 'chemistry', qtype: 'fill', range: '7d' };
    const out = filterHistoryForExport(history, quiz, filters, now);
    assert.equal(out.length, 1);
    assert.equal(out[0].id, 'q-chem-fill');
    assert.equal(out[0].kind, 'quiz');
    assert.equal(out[0].answer, 'Fe2O3');
  });

  test('Markdown 保留 LaTeX 并结构化', () => {
    const out = formatHistoryMarkdown(filterHistoryForExport(history, quiz, { category: 'all', subject: 'all', qtype: 'all', range: 'all' }, now), 'zh');
    assert.ok(out.includes('# 学习笔记导出'));
    assert.ok(out.includes('二次函数'));
    assert.ok(out.includes('$y=x^2$'), '行内 LaTeX 应转为 $...$');
    assert.ok(out.includes('错题') && out.includes('我的作答'));
  });

  test('JSON 是筛选后的结构化记录，打印隐藏答案时不含答案正文', () => {
    const records = filterHistoryForExport(history, quiz, { category: 'wrong', subject: 'all', qtype: 'all', range: 'all' }, now);
    const json = JSON.parse(formatHistoryJson(records));
    assert.equal(json.length, 1);
    assert.equal(json[0].id, 'q-chem-fill');
    const html = formatHistoryPrintHtml(records, { hideAnswers: true, lang: 'zh' });
    assert.ok(html.includes('重做模式'));
    assert.ok(!html.includes('十字交叉'), '隐藏答案时不得输出解析');
  });

  test('保留上限是联排分段框，不再使用 rounded-full 胶囊', () => {
    const panel = readFileSync(repoPath('src/components/ai/panels/HistoryPanel.tsx'), 'utf8');
    assert.ok(panel.includes('divide-x divide-[var(--border)]'), '须使用联排工程分段器');
    assert.ok(panel.includes('font-mono text-[11px]'), '数字须为等宽 11px');
    assert.ok(!panel.includes("lang === 'zh' ? ' 条' : ''"), '档位不得重复拼接「条」字');
  });
}
