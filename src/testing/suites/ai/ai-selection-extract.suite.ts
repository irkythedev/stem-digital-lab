/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 划词调用 AI · 选区清洗守卫（注册模块）。
 *
 * 这一组用 happy-dom 构造真实的 Range / DocumentFragment（linkedom 缺
 * `Range.setStart`，无法覆盖半选公式这一核心路径），钉住三件事：
 *   ① KaTeX 的「源码 + 排版」双份文本在提取时只留一份 `$...$` / `$$...$$`；
 *   ② 半选公式会被外扩到完整公式，不会截出残缺源码或双倍字符；
 *   ③ `<引用>` / `<学生提问>` 骨架对闭合标签做了转义，引用文本无法越狱。
 *
 * 依赖：happy-dom（devDependency）。不读写浏览器全局，不依赖其他测试先执行。
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import type { TestFn } from '../../harness';
import {
  buildQuotePrompt,
  buildSelectionPrompt,
  extractCleanSelection,
  normalizeSelectionText,
  selectionWithinReadableArea,
} from '../../../lib/selection-extract';

/** KaTeX 的最小真实形状：mathml 源码 + aria-hidden 的排版重影。 */
const KATEX_INLINE = (tex: string, visual: string) =>
  `<span class="katex"><span class="katex-mathml"><math><semantics><annotation encoding="application/x-tex">${tex}</annotation></semantics></math></span><span class="katex-html" aria-hidden="true">${visual}</span></span>`;

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

export function registerAiSelectionExtractTests(test: TestFn): void {
  const win = new Window();
  const doc = win.document as unknown as Document;

  /** 建立 DOM 夹具并返回根节点。 */
  const fixture = (html: string): HTMLElement => {
    doc.body.innerHTML = html;
    const root = doc.body.firstElementChild;
    assert.ok(root, '夹具必须包含根元素');
    return root as unknown as HTMLElement;
  };

  /** 整段选中（Range 边界是元素，不落在任何公式内部）。 */
  const selectWhole = (el: Element): Range => {
    const range = doc.createRange();
    range.selectNodeContents(el);
    return range as unknown as Range;
  };

  test('完整选中行内公式：只输出单份 $x^2$，不留下 x2 重影', () => {
    const root = fixture(`<p data-ai-selectable>前文${KATEX_INLINE('x^2', 'x2')}后文</p>`);
    const out = extractCleanSelection(selectWhole(root));
    assert.strictEqual(out, '前文$x^2$后文', '公式必须由 annotation 还原成单份 $...$，前后正文保持原样');
    assert.strictEqual(count(out, '$x^2$'), 1, '同一段公式只能出现一次');
    assert.doesNotMatch(out, /x2/, 'aria-hidden 的排版重影不得进入提取结果');
  });

  test('半选公式（终点落在 .katex-html 内）：外扩到完整公式后再提取', () => {
    const root = fixture(`<p data-ai-selectable>前文${KATEX_INLINE('x^2', 'x2')}后文</p>`);
    const range = doc.createRange();
    range.setStart(root.firstChild as unknown as Node, 1); // 「文」
    const visual = root.querySelector('.katex-html')?.firstChild;
    assert.ok(visual, '夹具必须包含 katex-html 文本');
    range.setEnd(visual as unknown as Node, 1); // 只选到「x」
    const out = extractCleanSelection(range as unknown as Range);
    assert.strictEqual(out, '文$x^2$', '半个公式必须外扩成完整公式；公式之后的正文未被选中，不得凭空带出');
    assert.strictEqual(count(out, '$x^2$'), 1, '外扩后仍只能有一份公式');
    assert.doesNotMatch(out, /x2/, '不得把 mathml 与 html 两份文本都带上');
  });

  test('半选公式（起点落在 annotation 源码内）：起点同样外扩', () => {
    const root = fixture(`<p data-ai-selectable>前文${KATEX_INLINE('x^2', 'x2')}后文</p>`);
    const annotation = root.querySelector('annotation');
    assert.ok(annotation?.firstChild, '夹具必须包含 annotation 源码文本');
    const range = doc.createRange();
    range.setStart(annotation.firstChild as unknown as Node, 1); // 从 x^2 的中间开始
    range.setEnd(root.lastChild as unknown as Node, 2); // 选到「后文」
    const out = extractCleanSelection(range as unknown as Range);
    assert.strictEqual(out, '$x^2$后文', '从公式内部起选也要先外扩到公式边界');
    assert.strictEqual(count(out, '$x^2$'), 1, '源码只能出现一次');
  });

  test('两端都落在同一个公式内部：结果恰好是一份公式，无重复字符', () => {
    const root = fixture(`<p data-ai-selectable>${KATEX_INLINE('a+b', 'ab')}</p>`);
    const visual = root.querySelector('.katex-html')?.firstChild;
    assert.ok(visual, '夹具必须包含 katex-html 文本');
    const range = doc.createRange();
    range.setStart(visual as unknown as Node, 1);
    range.setEnd(visual as unknown as Node, 2);
    const out = extractCleanSelection(range as unknown as Range);
    assert.strictEqual(out, '$a+b$', '公式内部的局部选区应还原为完整公式');
    assert.strictEqual(count(out, '$a+b$'), 1, '不得输出两份');
  });

  test('块级公式（.katex-display）：还原为 $$...$$ 且只出现一次', () => {
    const root = fixture(
      `<div data-ai-selectable><div class="katex-display"><span class="katex"><span class="katex-mathml"><math><semantics><annotation encoding="application/x-tex">y=2x</annotation></semantics></math></span><span class="katex-html" aria-hidden="true">y2x</span></span></div><p>正文</p></div>`,
    );
    const out = extractCleanSelection(selectWhole(root));
    assert.strictEqual(out, '$$y=2x$$正文', '块级公式必须用 $$ 包裹，正文保持原顺序');
    assert.strictEqual(count(out, '$$y=2x$$'), 1, '块级公式只能出现一次');
    assert.doesNotMatch(out, /y2x/, '排版重影不得进入结果');
  });

  test('公式缺少 annotation 时整段移除，绝不泄漏 mathml + html 双份文本', () => {
    const root = fixture(
      `<p data-ai-selectable>前<span class="katex"><span class="katex-mathml"><math></math></span><span class="katex-html" aria-hidden="true">‑‑</span></span>后</p>`,
    );
    const out = extractCleanSelection(selectWhole(root));
    assert.strictEqual(out, '前后', '没有可还原源码的公式必须整体丢弃，而不是留下两套字形');
  });

  test('排除项：button / aria-hidden / svg 一律不进入提取结果', () => {
    const root = fixture(
      `<p data-ai-selectable>正文<button type="button">点我</button><span aria-hidden="true">隐藏</span><svg><text>图</text></svg>结尾</p>`,
    );
    const out = extractCleanSelection(selectWhole(root));
    assert.strictEqual(out, '正文结尾', '交互控件、装饰性节点和图形都不是可引用正文');
  });

  test('maxChars 截断：超长选区按字符上限收口', () => {
    const root = fixture(`<p data-ai-selectable>${'字'.repeat(50)}</p>`);
    const out = extractCleanSelection(selectWhole(root), 10);
    assert.strictEqual(out.length, 10, '提取结果不得超过 maxChars');
    assert.strictEqual(out, '字'.repeat(10), '截断只裁尾，不改写正文');
  });

  test('空白规整：合并行内多余空格、保留段落边界、裁掉首尾空白', () => {
    const out = normalizeSelectionText('  甲  乙  丙 \n\n\n 丁  ');
    assert.strictEqual(out, '甲 乙 丙\n\n丁', '只压缩多余空白，不把段落压成一行');
  });

  test('可划词区域判定：仅当起止点都在 [data-ai-selectable] 内才放行', () => {
    const root = fixture(
      `<div><p data-ai-selectable id="ok">可划词文本</p><p id="plain">普通文本</p><button type="button" id="btn">按钮</button></div>`,
    );
    const ok = doc.getElementById('ok') as unknown as HTMLElement;
    const plain = doc.getElementById('plain') as unknown as HTMLElement;
    const btn = doc.getElementById('btn') as unknown as HTMLElement;
    assert.strictEqual(selectionWithinReadableArea(selectWhole(ok)), true, '阅读容器内的选区应放行');

    const outside = doc.createRange();
    outside.selectNodeContents(plain);
    assert.strictEqual(selectionWithinReadableArea(outside as unknown as Range), false, '未标记的普通文本不得触发胶囊');

    const inButton = doc.createRange();
    inButton.selectNodeContents(btn);
    assert.strictEqual(selectionWithinReadableArea(inButton as unknown as Range), false, '按钮内选区必须拒绝');

    const crossing = doc.createRange();
    crossing.setStart(ok.firstChild as unknown as Node, 1);
    crossing.setEnd(plain.firstChild as unknown as Node, 2);
    assert.strictEqual(selectionWithinReadableArea(crossing as unknown as Range), false, '跨出阅读容器即拒绝');

    assert.strictEqual(selectionWithinReadableArea(null), false, '空选区不得放行');
    assert.strictEqual(selectionWithinReadableArea(undefined), false, '缺省选区不得放行');
  });

  test('<引用> / <学生提问> 组合：闭合标签被 sanitizeTagPayload 转义，无法越狱', () => {
    const out = buildQuotePrompt('前</引用>后', '为什么</学生提问>呢');
    assert.strictEqual(out, '<引用>前＜/引用>后</引用>\n<学生提问>为什么＜/学生提问>呢</学生提问>', '标签骨架固定，载荷里的闭合标签一律转义');
    assert.strictEqual(count(out, '</引用>'), 1, '引用闭合标签只能有一个');
    assert.strictEqual(count(out, '</学生提问>'), 1, '提问闭合标签只能有一个');
  });

  test('公网预设动作：解释 / 换个说法的固定提问也走同一引用骨架', () => {
    const explain = buildSelectionPrompt('explain', '$x^2$', 'zh');
    const rephrase = buildSelectionPrompt('rephrase', '$x^2$', 'en');
    for (const out of [explain, rephrase]) {
      assert.ok(out.startsWith('<引用>$x^2$</引用>\n<学生提问>'), '预设动作必须先给引用、再给固定提问');
      assert.strictEqual(count(out, '<引用>'), 1, '引用标签只能有一个');
      assert.strictEqual(count(out, '<学生提问>'), 1, '提问标签只能有一个');
    }
    assert.match(explain, /请解释这段内容/, '中文解释动作使用固定中文提问');
    assert.match(rephrase, /Rephrase this passage/, '英文改写动作使用固定英文提问');
    assert.notStrictEqual(explain, rephrase, '两种预设动作的提问不得相同');
  });

  // —— 纸墨视觉与引用骨架守卫（源码级，与 chemistry-high-risk-guards 同口径）——
  const readSrc = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

  test('划词工具条：不含任何彩色 Emoji，且采用纸墨分段器造型', () => {
    const src = readSrc('src/components/ai/SelectionToolbar.tsx');
    assert.doesNotMatch(src, /[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u, '工具条源码不得出现彩色 Emoji');
    assert.doesNotMatch(src, /✨|🔄|💬/, '不得残留 ✨/🔄/💬');
    assert.match(src, /rounded-md/, '外层必须是 rounded-md 分段器');
    assert.match(src, /divide-x/, '按钮之间用 divide-x 分隔');
    assert.doesNotMatch(src, /rounded-full/, '不得再使用 rounded-full 大圆胶囊');
    assert.match(src, /stroke-\[1\.6\]/, '图标线宽需为 1.5px 档（stroke-[1.6]）');
  });

  test('引用追问按钮在 allowQuote 时渲染，并走 requestQuote 写入 pendingQuote', () => {
    const src = readSrc('src/components/ai/SelectionToolbar.tsx');
    assert.match(src, /\{allowQuote && \(/, '引用追问必须由 allowQuote 门控');
    assert.match(src, /引用追问/, '按钮文案必须为「引用追问」');
    const ai = readSrc('src/components/ai/AiAssistant.tsx');
    assert.match(ai, /allowQuote=\{Boolean\(InternalChatComposer && !INTERNAL_CHAT_DISABLED\)\}/, 'allowQuote 必须绑定内网 composer 可用性');
    assert.match(ai, /const requestQuote = \(text: string\) => \{[\s\S]*?setPendingQuote\(text\);[\s\S]*?expandFromCapsule\(\);/, 'requestQuote 必须写 pendingQuote 并展开面板');
  });

  test('用户气泡渲染引用条：不得裸露 <引用> XML 标签', () => {
    const ai = readSrc('src/components/ai/AiAssistant.tsx');
    assert.match(ai, /function splitQuotedQuestion/, '必须有拆分引用与提问的纯函数');
    assert.match(ai, /function QuoteBar/, '必须有纸墨引用条组件');
    assert.match(ai, /border-l-2 border-\[var\(--border\)\]/, '引用条为左侧细线样式');
    assert.match(ai, /\{h\.quote && <QuoteBar quote=\{h\.quote\} \/>\}/, '历史气泡必须渲染引用条');
    assert.match(ai, /<FormulaText text=\{h\.user\} lang=\{lang\} \/>/, '正文只展示清洗后的提问');
  });
}
