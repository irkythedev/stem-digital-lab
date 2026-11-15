/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * AI 回答富文本渲染（数学格式适配）：
 *   - 块级公式 $$...$$ / \[...\] → KaTeX 块级渲染（独立成行居中）
 *   - 行内公式 $...$ / \(...\) → KaTeX 行内渲染
 *   - **加粗**、# 标题、- 列表、--- 分隔线、空行段落
 *   - 渲染失败的公式退回原文（KaTeX throwOnError:false），绝不崩溃
 * 复用现有 Formula 组件（KaTeX 全局 CSS 已在 main.tsx 引入）。
 */
import { cloneElement, isValidElement, memo, useMemo, type ReactElement, type ReactNode } from 'react';
import Formula from '../ui/Formula';
import { compactChemicalSpacing } from '../../lib/chem-text';

/** 块级公式：$$...$$ 或 \[...\]（可跨行） */
const BLOCK_RE = /(\$\$[\s\S]+?\$\$|\\{1,2}\[[\s\S]+?\\{1,2}\])/g;
/** 行内 token：\(...\)、$...$、**加粗**（交替出现） */
const INLINE_RE = /(\\{1,2}\([\s\S]*?\\{1,2}\)|\$[^$\n]+?\$|\*\*[^*\n]+\*\*|\\{1,2}frac\{[^{}]*\}\{[^{}]*\}|\\{1,2}(?:mathrm|text|textrm|mbox)\{(?:[^{}]|\{[^{}]*\})*\})/g;
/** 把提取出的公式正文归一化：AI 常把 \\frac 写成 \\\\frac（双反斜杠），KaTeX 会当换行处理而原样泄漏 frac。 */
function normalizeFormulaTex(tex: string): string {
  return tex.replace(/\\\\/g, '\\');
}


function renderInline(text: string, keyBase: number): ReactNode[] {
  const parts = text.split(INLINE_RE);
  const out: ReactNode[] = [];
  parts.forEach((p, i) => {
    if (i % 2 === 1) {
      if (/^\\{1,2}\([\s\S]*\\{1,2}\)$/.test(p) && p.length > 4) {
        const tex = normalizeFormulaTex(p.replace(/^\\{1,2}\(/, '').replace(/\\{1,2}\)$/, ''));
        out.push(<Formula key={keyBase * 1000 + i} className="ai-answer-katex" tex={tex} />);
        return;
      }
      if (p.startsWith('$') && p.endsWith('$') && p.length > 2) {
        out.push(<Formula key={keyBase * 1000 + i} className="ai-answer-katex" tex={p.slice(1, -1)} />);
        return;
      }
      if (/^\\{1,2}(?:mathrm|text|textrm|mbox|frac)\{/.test(p)) {
        out.push(<Formula key={keyBase * 1000 + i} className="ai-answer-katex" tex={normalizeFormulaTex(p)} />);
        return;
      }
      if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
        // 加粗内部可能嵌套公式（如 **\(a\) 的作用**），递归解析
        out.push(
          <strong key={keyBase * 1000 + i} className="font-bold">
            {renderInline(p.slice(2, -2), keyBase + i)}
          </strong>,
        );
        return;
      }
    }
    out.push(<span key={keyBase * 1000 + i}>{compactChemicalSpacing(p)}</span>);
  });
  return out;
}

/** 渲染一个非公式文本块（按行处理标题/列表/分隔线/段落） */
function renderBlock(text: string, keyBase: number): ReactNode[] {
  const lines = text.split('\n');
  const out: ReactNode[] = [];
  let listBuf: string[] = [];
  let k = 0;
  const flushList = () => {
    if (listBuf.length > 0) {
      out.push(
        <ul key={keyBase * 100 + k++} className="list-disc pl-4 space-y-0.5 my-1">
          {listBuf.map((li, j) => (
            <li key={j}>{renderInline(li, keyBase + j)}</li>
          ))}
        </ul>,
      );
      listBuf = [];
    }
  };
  for (const raw of lines) {
    const t = raw.trim();
    if (t === '---') {
      flushList();
      out.push(<hr key={keyBase * 100 + k++} className="my-2 border-[var(--border)]" />);
      continue;
    }
    const heading = t.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushList();
      out.push(
        <p
          key={keyBase * 100 + k++}
          className={heading[1].length === 1 ? 'text-sm font-bold mt-1' : 'text-xs font-bold mt-1'}
        >
          {renderInline(heading[2], keyBase + k)}
        </p>,
      );
      continue;
    }
    const bullet = t.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      listBuf.push(bullet[1]);
      continue;
    }
    const numbered = t.match(/^\d+[.、)]\s+(.+)$/);
    if (numbered) {
      listBuf.push(numbered[1]);
      continue;
    }
    flushList();
    if (t === '') {
      out.push(<div key={keyBase * 100 + k++} className="h-2" />);
      continue;
    }
    out.push(
      <p key={keyBase * 100 + k++} className="min-h-[1em]">
        {renderInline(raw, keyBase + k)}
      </p>,
    );
  }
  flushList();
  return out;
}

/**
 * 流式呼吸光标：1.5px 竖条，取主题强调色。
 * 关键在「贴住最后一行」：它作为最后一个文本段落的行内子节点渲染，
 * 而不是另起一个块级元素 —— 否则会掉到段落下面去。
 */
function StreamCaret({ fading }: { fading: boolean; /** 列表渲染 key（只在类型里声明以放行 JSX key，与 Formula 同款处理） */ key?: string | number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block ml-0.5 rounded-full bg-[var(--accent)]"
      style={{
        width: '1.5px',
        height: '1em',
        verticalAlign: '-0.15em',
        opacity: fading ? 0 : 1,
        transition: 'opacity 200ms ease-out',
      }}
    />
  );
}

/** 把光标挂到最后一个文本段落末尾；最后一块不是段落（分隔线 / 块级公式）就自己另起一行 */
function withCaret(nodes: ReactNode[], caret: boolean, caretFading: boolean): ReactNode[] {
  if (!caret) return nodes;
  const mark = <StreamCaret key="stream-caret" fading={caretFading} />;
  const last = nodes.length > 0 ? nodes[nodes.length - 1] : null;
  if (isValidElement(last) && last.type === 'p') {
    const el = last as ReactElement<{ children?: ReactNode }>;
    const kids = Array.isArray(el.props.children) ? el.props.children : [el.props.children];
    return [...nodes.slice(0, -1), cloneElement(el, {}, ...kids, mark)];
  }
  return [...nodes, mark];
}

/** AI 回答富文本渲染入口 */
function AnswerRich({
  text,
  caret = false,
  caretFading = false,
  selectable = false,
}: {
  text: string;
  caret?: boolean;
  caretFading?: boolean;
  /** 允许划词调用 AI：用 display:contents 包一层标记，不产生任何布局盒。 */
  selectable?: boolean;
}) {
  const nodes = useMemo(() => {
    const parts = text.split(BLOCK_RE);
    const out: ReactNode[] = [];
    parts.forEach((p, i) => {
      if (i % 2 === 1) {
        // 块级公式：去掉 $$ 或 \[ \] 包裹
        const tex = p.startsWith('$$')
          ? p.slice(2, -2)
          : normalizeFormulaTex(p.replace(/^\\{1,2}\[/, '').replace(/\\{1,2}\]$/, ''));
        out.push(<Formula key={i} block className="ai-answer-katex-block" tex={tex} />);
      } else {
        out.push(...renderBlock(p, i + 1));
      }
    });
    return out;
  }, [text]);
  const content = <>{withCaret(nodes, caret, caretFading)}</>;
  // 只在显式要求划词时加标记：打印卷面等场景默认关闭，避免把整张卷子变成可引用区。
  return selectable ? (
    <div className="contents" data-ai-selectable="">
      {content}
    </div>
  ) : (
    content
  );
}

/**
 * 行内富文本（用于问题行 / 推荐追问按钮等单行场景）：
 * 只处理行内公式 \(...\) / $...$ 与 **加粗**，不引入块级结构。
 */
/** Unicode 上标表（幂次美化用） */
const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '-': '⁻', '+': '⁺', n: 'ⁿ',
};

/**
 * 幂次美化：把**行内纯文本**里的 `^2` / `^{2}` / `^-1` / `^n` 转成 Unicode 上标
 * （`(a+b)^2` → `(a+b)²`），避免脱字符裸露。
 * 只处理公式片段之外的文本：`$...$` 与 `\(...\)` 里的 `^` 留给 KaTeX，
 * 否则会把 `$x^2$` 的源码改坏（KaTeX 看到的是源码而非渲染结果）。
 */
export function prettyScripts(text: string): string {
  return text
    .split(/(\\{1,2}\([\s\S]*?\\{1,2}\)|\$[^$\n]+?\$|\\{1,2}(?:mathrm|text|textrm|mbox)\{(?:[^{}]|\{[^{}]*\})*\})/g)
    .map((seg, i) => {
      if (i % 2 === 1) return seg;                     // 公式片段：原样
      return seg.replace(/\^\{?([0-9n+\-]+)\}?/g, (_m, g1: string) =>
        [...g1].map((c) => SUP[c] ?? c).join(''));
    })
    .join('');
}

export function InlineAnswer({ text }: { text: string }) {
  const nodes = useMemo(() => renderInline(text, 1), [text]);
  return <>{nodes}</>;
}

/** 记忆化：props 只有一个字符串，拖拽/流式以外的高频重渲染不必重解析 KaTeX。 */
export default memo(AnswerRich);
