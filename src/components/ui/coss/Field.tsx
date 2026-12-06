/**
 * coss ui pilot：Field 系列的最小适配版。
 * 原始实现来自 coss.com/ui（MIT），这里把 shadcn/coss token 换成项目纸墨 token。
 */
import { Field as FieldPrimitive } from '@base-ui/react/field';
import type { ReactNode } from 'react';

export function Field({ className = '', children, ...props }: { className?: string; children: ReactNode } & Omit<FieldPrimitive.Root.Props, 'children'>) {
  return <FieldPrimitive.Root className={`flex flex-col items-start gap-1.5 ${className}`} {...props}>{children}</FieldPrimitive.Root>;
}

export function FieldLabel({ className = '', ...props }: FieldPrimitive.Label.Props) {
  return <FieldPrimitive.Label className={`inline-flex items-center gap-2 text-xs font-medium text-[var(--fg)] ${className}`} {...props} />;
}

export function FieldDescription({ className = '', ...props }: FieldPrimitive.Description.Props) {
  return <FieldPrimitive.Description className={`text-[0.625rem] leading-snug text-[var(--muted)] ${className}`} {...props} />;
}

export const FieldControl = FieldPrimitive.Control;
export const FieldError = FieldPrimitive.Error;
