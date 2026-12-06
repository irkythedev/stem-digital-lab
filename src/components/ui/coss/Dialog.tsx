/**
 * coss ui pilot：Dialog 的最小适配版（Base UI）。
 * 原始结构来自 coss.com/ui（MIT），保留 Base UI 的焦点/遮罩语义，视觉走纸墨 token。
 */
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';

export function CossDialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>{children}</DialogPrimitive.Root>;
}

export function CossDialogPortal({ children }: { children: ReactNode }) {
  return <DialogPrimitive.Portal>{children}</DialogPrimitive.Portal>;
}

export function CossDialogBackdrop({ className = '' }: { className?: string }) {
  return <DialogPrimitive.Backdrop className={`fixed inset-0 z-dropdown bg-black/40 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 ${className}`} />;
}

export function CossDialogPopup({ className = '', children, ...props }: { className?: string; children: ReactNode } & DialogPrimitive.Popup.Props) {
  return <DialogPrimitive.Popup className={`fixed z-tooltip outline-none transition-[opacity,scale] data-ending-style:opacity-0 data-starting-style:opacity-0 ${className}`} {...props}>{children}</DialogPrimitive.Popup>;
}

export const CossDialogClose = DialogPrimitive.Close;
