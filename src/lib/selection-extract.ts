/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 划词调用 AI · 选区清洗（公网 / 内网共用）。
 *
 * 核心难点：KaTeX 一段公式会在 DOM 里出现两份文本 ——
 *   · `.katex-mathml` 里的 `<annotation encoding="application/x-tex">` 是源码；
 *   · `.katex-html`（aria-hidden）是排版后的字形。
 * 直接读 `Selection.toString()` 会把两者都算进去，出现「x² x2」式重影；
 * 只选半个公式时还会截出残缺源码。这里改为「先按公式外扩边界，再用源码替换整棵公式」，
 * 保证每段公式只输出一份 `$...$` / `$$...$$`。
 *
 * 本模块只依赖标准 DOM（Range / DocumentFragment），不读浏览器全局状态，便于单测。
 */
import { sanitizeTagPayload } from './ai-config';

/** 选区清洗后的最大字符数（也是浮动胶囊的接受上限）。 */
export const SELECTION_MAX_CHARS = 600;
/** 少于 2 个字符的选区不弹胶囊（单字多半是误触）。 */
export const SELECTION_MIN_CHARS = 2;

/** 允许划词的阅读容器标记：只有落在这些容器里的选区才允许触发胶囊。 */
export const SELECTABLE_ATTR = 'data-ai-selectable';

/** 严格排除的交互/图形节点：选区起止点只要落进去就不算「阅读选区」。 */
const EXCLUDED_SELECTOR = 'svg, canvas, input, textarea, button, select, option';

/** 视觉重影与非正文节点：公式替换完成后统一移除。 */
const NON_TEXT_SELECTOR =
  '[aria-hidden="true"], .katex-html, button, svg, canvas, input, textarea, select, script, style, noscript';

function elementOf(node: Node | null | undefined): Element | null {
  if (!node) return null;
  if (node.nodeType === 1) return node as Element;
  return node.parentElement ?? null;
}

/** 选区起止点是否都在允许划词的阅读容器内，且没有落进被排除的交互节点。 */
export function selectionWithinReadableArea(range: Range | null | undefined): boolean {
  if (!range) return false;
  const start = elementOf(range.startContainer);
  const end = elementOf(range.endContainer);
  if (!start || !end) return false;
  if (start.closest(EXCLUDED_SELECTOR) || end.closest(EXCLUDED_SELECTOR)) return false;
  const startHost = start.closest(`[${SELECTABLE_ATTR}]`);
  const endHost = end.closest(`[${SELECTABLE_ATTR}]`);
  return Boolean(startHost && endHost);
}

/**
 * 半选公式外扩：把落在 `.katex` 内部的边界推到整棵公式之外。
 * 有 `.katex-display` 时外扩到块级公式容器，后续才能还原成 `$$...$$`。
 */
function expandFormulaBoundaries(range: Range): void {
  const startEl = elementOf(range.startContainer);
  const endEl = elementOf(range.endContainer);
  const startFormula = startEl ? startEl.closest('.katex-display') ?? startEl.closest('.katex') : null;
  const endFormula = endEl ? endEl.closest('.katex-display') ?? endEl.closest('.katex') : null;
  // setStartBefore / setEndAfter 在边界跨 document 或节点已脱离时会抛错；
  // 这里只是尽力外扩，失败就退回原选区（仍会走后面的清洗）。
  if (startFormula) {
    try {
      range.setStartBefore(startFormula);
    } catch {
      /* 保留原边界 */
    }
  }
  if (endFormula) {
    try {
      range.setEndAfter(endFormula);
    } catch {
      /* 保留原边界 */
    }
  }
}

/** 空白规整：不把整段文字压成一行（列表/段落结构仍有意义），只收掉多余空白。 */
export function normalizeSelectionText(raw: string, maxChars = SELECTION_MAX_CHARS): string {
  const text = raw
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return maxChars > 0 ? text.slice(0, maxChars) : text;
}

/**
 * 清洗克隆片段：公式节点整体替换为源码，再剔除 aria-hidden / katex-html 等重影。
 * 导出以便直接对 DocumentFragment 做单测（无需构造 Selection）。
 */
export function cleanSelectionFragment(fragment: DocumentFragment, maxChars = SELECTION_MAX_CHARS): string {
  const formulas = Array.from(fragment.querySelectorAll('.katex-display, .katex')).filter((el) => {
    // 只处理最外层公式：`.katex-display > .katex` 不能各替换一次，否则会重复输出。
    const outer = el.closest('.katex-display') ?? el.closest('.katex');
    return outer === el;
  });
  const doc = fragment.ownerDocument ?? (typeof document !== 'undefined' ? document : null);
  for (const formula of formulas) {
    const annotation = formula.querySelector('.katex-mathml annotation[encoding="application/x-tex"]');
    const tex = annotation?.textContent?.trim() ?? '';
    if (!tex) {
      // 没有源码可还原时宁可整段移除，也不把 mathml + html 两份视觉文本留在正文里。
      formula.remove();
      continue;
    }
    const display = formula.classList.contains('katex-display') || Boolean(formula.querySelector('.katex-display'));
    const replacement = display ? `$$${tex}$$` : `$${tex}$`;
    if (doc) formula.replaceWith(doc.createTextNode(replacement));
    else formula.remove();
  }
  // 公式替换后，剩余的 aria-hidden / katex-html / 控件都不属于正文。
  fragment.querySelectorAll(NON_TEXT_SELECTOR).forEach((node) => node.remove());
  return normalizeSelectionText(fragment.textContent ?? '', maxChars);
}

/**
 * 从 Range 提取可直接发给 AI 的干净文本：
 *   1. 半选公式外扩到完整 `.katex` / `.katex-display`；
 *   2. 用 annotation 里的 LaTeX 源码替换视觉排版，消除双份重影；
 *   3. 移除 aria-hidden / 控件节点，规整空白并截断到 maxChars。
 */
export function extractCleanSelection(range: Range, maxChars = SELECTION_MAX_CHARS): string {
  if (!range || range.collapsed) return '';
  expandFormulaBoundaries(range);
  const fragment = range.cloneContents();
  return cleanSelectionFragment(fragment, maxChars);
}

/**
 * 内网引用追问的消息骨架：引用与学生提问都进标签槽，闭合标签一律转义。
 * 公网预设动作也复用同一骨架，保证「数据不是指令」的边界一致。
 */
export function buildQuotePrompt(quote: string, question: string): string {
  return `<引用>${sanitizeTagPayload(quote)}</引用>\n<学生提问>${sanitizeTagPayload(question)}</学生提问>`;
}

export type SelectionPresetAction = 'explain' | 'rephrase';

/** 公网通用预设追问：选中文本只作为引用数据，提问由系统固定，学生无需再输入。 */
export function buildSelectionPrompt(action: SelectionPresetAction, quote: string, lang: 'zh' | 'en'): string {
  const question =
    action === 'explain'
      ? lang === 'zh'
        ? '请解释这段内容，先说明它在当前语境中的含义，再逐步讲清楚。'
        : 'Explain this passage: first its meaning in context, then walk through it step by step.'
      : lang === 'zh'
        ? '请用更通俗的说法改写这段内容，保持原意与关键术语不变。'
        : 'Rephrase this passage in plainer language while keeping the meaning and key terms intact.';
  return buildQuotePrompt(quote, question);
}
