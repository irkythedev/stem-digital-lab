/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 划词调用 AI · 浮动胶囊（公网 / 内网共用）。
 *
 * 状态机：idle → pending（selectionchange 后等 150ms）→ shown → hidden。
 *   · 只有清洗后长度在 [SELECTION_MIN_CHARS, SELECTION_MAX_CHARS] 且起止点都落在
 *     `AnswerRich`（其内部带 data-ai-selectable）或 `[data-ai-selectable]` 容器里时才 pending；
 *   · 滚动 / 缩放 / 在胶囊外按下 / Escape 立即 hidden，不做「跟着滚动漂移」的粘滞胶囊；
 *   · 胶囊本身按下时 preventDefault，保证文本选区不被浏览器清掉，点击才能拿到选区文本。
 *
 * 公网动作：解释这句 / 换个说法（固定提问，学生无需再输入）。
 * 内网动作：引用追问（仅当内网聊天条挂载时由调用方 allowQuote 打开）。
 */
import { useEffect, useRef, useState } from 'react';
import {
  extractCleanSelection,
  SELECTION_MAX_CHARS,
  SELECTION_MIN_CHARS,
  selectionWithinReadableArea,
} from '../../lib/selection-extract';

/** selectionchange 的防抖窗口：拖选过程中不闪胶囊，停手 150ms 才判定。 */
const SHOW_DELAY_MS = 150;
/** 胶囊与选区之间的间距（也用于「靠近视口顶部就翻到下方」的判定）。 */
const GAP = 8;
const CAPSULE_HEIGHT = 28;

type Phase = 'idle' | 'pending' | 'shown';

interface SelectionPayload {
  text: string;
  /** 取整后的视口坐标，避免子像素导致的模糊。 */
  top: number;
  bottom: number;
  center: number;
}

interface SelectionToolbarProps {
  lang: 'zh' | 'en';
  /** 生成中不弹胶囊：此时发送会被 busy 拦下，弹出来只会骗学生点一次空操作。 */
  busy: boolean;
  /** 内网聊天条挂载时才有「引用追问」；公网镜像恒为 false。 */
  allowQuote: boolean;
  onExplain: (text: string) => void;
  onRephrase: (text: string) => void;
  onQuote: (text: string) => void;
}

/** 读取当前选区；不可引用时返回 null。克隆 Range 再清洗，绝不改写学生看到的高亮范围。 */
function readSelection(): SelectionPayload | null {
  if (typeof window === 'undefined') return null;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  if (!selectionWithinReadableArea(range)) return null;
  const text = extractCleanSelection(range.cloneRange(), SELECTION_MAX_CHARS);
  if (text.length < SELECTION_MIN_CHARS || text.length > SELECTION_MAX_CHARS) return null;
  const rect = range.getBoundingClientRect();
  const fallback = range.getClientRects()[0];
  const box = rect && (rect.width > 0 || rect.height > 0) ? rect : fallback;
  if (!box) return null;
  return {
    text,
    top: Math.round(box.top),
    bottom: Math.round(box.bottom),
    center: Math.round(box.left + box.width / 2),
  };
}

/** 纸墨单色线性图标：1.5px 线宽、currentColor，禁止彩色 Emoji。 */
const ICON_CLASS = 'w-3.5 h-3.5 stroke-[1.6] fill-none stroke-current shrink-0';

function ExplainIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON_CLASS}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}

function RephraseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON_CLASS}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5" />
    </svg>
  );
}

function QuoteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON_CLASS}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5v6a4 4 0 0 0 4 4h10M14 11l5 5-5 5" />
    </svg>
  );
}

/** 纸墨分段器的单个按钮：悬停整格反白。 */
const SEG_BUTTON_CLASS =
  'h-full px-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)] active:opacity-80 transition-colors duration-150 whitespace-nowrap';

export default function SelectionToolbar({ lang, busy, allowQuote, onExplain, onRephrase, onQuote }: SelectionToolbarProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [payload, setPayload] = useState<SelectionPayload | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    const hide = () => {
      clearTimer();
      setPhase('idle');
      setPayload(null);
    };

    const schedule = () => {
      clearTimer();
      if (busyRef.current) {
        hide();
        return;
      }
      // 折叠选区（点一下、拖回原处）直接回到 idle，不进入 pending。
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        hide();
        return;
      }
      setPhase('pending');
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (busyRef.current) {
          hide();
          return;
        }
        const next = readSelection();
        if (!next) {
          hide();
          return;
        }
        setPayload(next);
        setPhase('shown');
      }, SHOW_DELAY_MS);
    };

    const onSelectionChange = () => schedule();
    const onHidden = () => hide();
    const onPointerDown = (event: MouseEvent) => {
      // 胶囊内部按下不隐藏（按钮自己 preventDefault 保选区）。
      if (rootRef.current?.contains(event.target as Node)) return;
      hide();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    document.addEventListener('selectionchange', onSelectionChange);
    // capture 监听滚动：聊天面板内部滚动不会冒泡到 window。
    window.addEventListener('scroll', onHidden, true);
    window.addEventListener('resize', onHidden);
    document.addEventListener('mousedown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      clearTimer();
      document.removeEventListener('selectionchange', onSelectionChange);
      window.removeEventListener('scroll', onHidden, true);
      window.removeEventListener('resize', onHidden);
      document.removeEventListener('mousedown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  // 生成中或胶囊被收起后，旧 payload 不得残留（例如 busy 从 false→true 的那一刻）。
  useEffect(() => {
    if (busy) {
      setPhase('idle');
      setPayload(null);
    }
  }, [busy]);

  const act = (fn: (text: string) => void) => {
    if (!payload) return;
    const text = payload.text;
    setPhase('idle');
    setPayload(null);
    fn(text);
  };

  if (phase !== 'shown' || !payload) return null;

  // 上方空间不够就翻到选区下方；再贴边收进视口，避免半截悬空。
  const above = payload.top >= CAPSULE_HEIGHT + GAP + 4;
  const top = above ? payload.top - CAPSULE_HEIGHT - GAP : payload.bottom + GAP;
  const zh = lang === 'zh';

  return (
    <div
      ref={rootRef}
      role="toolbar"
      aria-label={zh ? '划词操作' : 'Selection actions'}
      className="fixed z-modal-top inline-flex items-center h-7 max-w-[calc(100vw-16px)] overflow-hidden select-none rounded-md border border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)] shadow-[var(--elev-2)] divide-x divide-[var(--border)]"
      style={{
        top: Math.max(GAP, Math.min(top, (window.innerHeight || 0) - CAPSULE_HEIGHT - GAP)),
        left: payload.center,
        transform: 'translateX(-50%)',
      }}
      // 保住选区：按下胶囊时浏览器默认会清空 Selection，点击回调就取不到文本了。
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <button type="button" onClick={() => act(onExplain)} className={SEG_BUTTON_CLASS}>
        <ExplainIcon />
        {zh ? '解释这句' : 'Explain'}
      </button>
      <button type="button" onClick={() => act(onRephrase)} className={SEG_BUTTON_CLASS}>
        <RephraseIcon />
        {zh ? '换个说法' : 'Rephrase'}
      </button>
      {allowQuote && (
        <button type="button" onClick={() => act(onQuote)} className={SEG_BUTTON_CLASS}>
          <QuoteIcon />
          {zh ? '引用追问' : 'Quote'}
        </button>
      )}
    </div>
  );
}
