/**
 * coss ui pilot：Popover 的最小适配版。
 * 原始结构来自 coss.com/ui（MIT），颜色/圆角/阴影换成项目纸墨 token。
 */
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';

export function CossPopover({ content, children, side = 'bottom' }: { content: ReactNode; children: ReactElement; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger render={children} />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner side={side} sideOffset={5} className="z-modal-top">
          <PopoverPrimitive.Popup className="max-w-[min(18rem,calc(100vw-2rem))] rounded-lg border border-[var(--border)] bg-[var(--card-bg)] p-2.5 text-[0.6875rem] leading-relaxed text-[var(--fg)] shadow-[var(--elev-lg)]">
            {content}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
