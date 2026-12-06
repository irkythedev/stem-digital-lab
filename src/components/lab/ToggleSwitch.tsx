/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 二元显示开关（辅助线 / 外切多边形 / 顶点标注…）的统一外观。
 *
 * 为什么单独抽一个：这类开关在多个实验里出现，之前每个文件各写一遍
 * 「小圆点 + 文字」的胶囊按钮，既重复又看不出是开关（看起来像普通按钮）。
 * 这里统一成「轨道 + 滑块 + 文字」的拨动开关形态，触控目标仍保持 40px。
 *
 * 注意：开启轨道用 --fg、关闭轨道用 --border-strong；滑块在开启态用 --card-bg、关闭态用纯白，
 * 这样深浅主题下都不会出现「白点吞进白轨」或「暗点吞进暗轨」的回归。
 */
interface ToggleSwitchProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  /** 额外类名（布局用，如 flex-none） */
  className?: string;
  /** 顶栏工具条紧凑模式：与 h-7 图标按钮同高 */
  compact?: boolean;
  /** 视觉上隐藏标签但保留 aria-label（用于左侧已有独立标题的行） */
  hideLabel?: boolean;
}

export default function ToggleSwitch({ label, checked, onChange, className = '', compact = false, hideLabel = false }: ToggleSwitchProps) {
  /**
   * 尺寸全部走 px 变量，四件套同单位：
   *   轨道 36×20、内边距 2、圆球 16（= 轨道高 − 2×内边距）
   *   开启位移 = 轨道净宽 − 圆球 = w − 2·pad − c
   * 不再写 h-5/w-9/h-4/translate-x-4 这类 rem 类：≥1800px 时根字号被放大到 19px，
   * rem 轨道会变成 42.75×23.75，而 px 内联尺寸仍是 36×20 → 圆球下沉并越出右边缘。
   * 垂直居中交给 inline-flex + items-center，不再用 absolute top-*。
   */
  return (
    <span className={`inline-flex shrink-0 grow-0 whitespace-nowrap select-none items-center gap-1.5 rounded text-[0.6875rem] mono-font leading-none ${compact ? 'h-7' : 'min-h-[40px]'} ${
      checked ? 'text-[var(--fg)]' : 'text-[var(--muted)]'
    } ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        style={{
          '--sw-w': '36px',
          '--sw-h': '20px',
          '--sw-pad': '2px',
          '--sw-c': '16px',
        } as React.CSSProperties}
        onClick={() => onChange(!checked)}
        className={`toggle-switch inline-flex shrink-0 grow-0 items-center rounded-full border-0 transition-colors duration-150 ${
          checked ? 'bg-[var(--fg)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`toggle-switch__thumb pointer-events-none inline-block rounded-full border-0 shadow-sm transition-transform ${checked ? 'bg-[var(--card-bg)]' : 'bg-white'} duration-150 ease-in-out`}
          aria-hidden="true"
        />
      </button>
      <span className={hideLabel ? 'sr-only' : 'cursor-pointer leading-none'} onClick={() => onChange(!checked)}>{label}</span>
    </span>
  );
}
