/**
 * coss ui pilot：Select 的最小适配版（Base UI）。
 * 原始结构来自 coss.com/ui（MIT），视觉走项目纸墨 token。
 */
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';

export interface CossSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export function CossSelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = '—',
  className = '',
}: {
  value: string;
  options: CossSelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={(next) => onChange(next ?? '')}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={`flex min-h-10 w-full min-w-36 items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-left text-xs text-[var(--fg)] shadow-[0_1px_0_color-mix(in_srgb,var(--fg)_4%,transparent)] outline-none transition-shadow focus-visible:border-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--fg)]/15 ${className}`}
      >
        <SelectPrimitive.Value placeholder={placeholder} className="min-w-0 flex-1 truncate text-left" />
        <SelectPrimitive.Icon>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner side="bottom" sideOffset={4} align="start" className="z-modal-top">
          <SelectPrimitive.Popup className="max-h-60 min-w-[var(--anchor-width)] overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--card-bg)] p-1 shadow-[var(--elev-md)] outline-none">
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  label={option.label}
                  className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[var(--fg)] outline-none data-highlighted:bg-[var(--accent-light)]"
                >
                  <SelectPrimitive.ItemIndicator><Check className="h-3 w-3 shrink-0" aria-hidden="true" /></SelectPrimitive.ItemIndicator>
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.hint && <span className="shrink-0 mono-font text-[10px] text-[var(--muted)]">{option.hint}</span>}
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
