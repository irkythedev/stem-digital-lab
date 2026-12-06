/**
 * coss ui pilot：Tooltip 的最小适配版。
 * 原始结构来自 coss.com/ui（MIT），颜色/圆角/阴影换成项目纸墨 token。
 */
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

export function CossTooltip({ label, children, side = 'top' }: { label: ReactNode; children: ReactElement; side?: 'top' | 'bottom' | 'left' | 'right' }) {
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger render={children} />
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner side={side} sideOffset={5} className="z-modal-top">
            <TooltipPrimitive.Popup className="rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-2 py-1 text-[0.625rem] leading-snug text-[var(--fg)] shadow-[var(--elev-md)]">
              {label}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
