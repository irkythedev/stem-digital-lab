/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 *
 * 三幕式探究 · 幕 3「结论」：学生自拟结论，系统对照「他的猜想 + 他的观察记录」，
 * 给出基于证据的反馈，而不是灌输标准答案。
 */
import { Check, X } from 'lucide-react';
import type { Prediction } from './PredictStage';
import type { Observation } from './ExploreStage';

export type Conclusion = 'eq' | 'neq' | 'unsure';

interface ConclusionStageProps {
  prediction: Prediction | null;
  observations: Observation[];
  conclusion: Conclusion | null;
  onConclude: (c: Conclusion) => void;
  labels: {
    title: string;
    question: string;
    eq: string;
    neq: string;
    unsure: string;
    submit: string;
    feedbackTitle: string;
    feedbackText: string;
    predictionTitle: string;
    predictionEq: string;
    predictionGt: string;
    predictionLt: string;
    predictionUnsure: string;
    evidenceTitle: string;
    evidenceRight: string;
    evidenceWrong: string;
    evidenceNone: string;
  };
}

const CHECK_ICON = <Check className="inline-block h-3.5 w-3.5 shrink-0 align-[-0.15em]" aria-hidden="true" />;
const X_ICON = <X className="inline-block h-3.5 w-3.5 shrink-0 align-[-0.15em]" aria-hidden="true" />;

export default function ConclusionStage({
  prediction,
  observations,
  conclusion,
  onConclude,
  labels,
}: ConclusionStageProps) {
  const options: { value: Conclusion; label: string }[] = [
    { value: 'eq', label: labels.eq },
    { value: 'neq', label: labels.neq },
    { value: 'unsure', label: labels.unsure },
  ];

  const rightObs = observations.filter((o) => o.balanced);
  const wrongObs = observations.filter((o) => !o.balanced);

  return (
    <div className="border border-[var(--border)] p-4 space-y-4 rounded-sm">
      <h3 className="text-xs 2xl:text-sm font-bold tracking-widest text-[var(--muted)] mono-font uppercase">
        // {labels.title}
      </h3>
      <p className="text-sm 2xl:text-base serif-font leading-relaxed text-[var(--fg)]" data-ai-selectable="">{labels.question}</p>

      <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label={labels.question}>
        {options.map((opt) => {
          const isSel = conclusion === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSel}
              onClick={() => onConclude(opt.value)}
              className={`min-h-[44px] text-left text-sm 2xl:text-base px-3.5 py-2.5 border transition-[border-color,background-color,transform] rounded-sm flex items-center justify-between touch-manipulation active:scale-[0.99] ${
                isSel
                  ? 'border-[var(--fg)] bg-[var(--accent-light)] text-[var(--fg)] font-medium shadow-xs'
                  : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]'
              }`}
            >
              <span>{opt.label}</span>
              {isSel && <span className="text-xs mono-font font-bold">●</span>}
            </button>
          );
        })}
      </div>

      {conclusion && (
        <div className="border-l-2 border-[var(--fg)] pl-3.5 space-y-3 pt-1" data-ai-selectable="">
          {/* 对照：学生的猜想 */}
          <div>
            <p className="text-xs 2xl:text-sm font-bold tracking-widest text-[var(--muted)] mono-font uppercase">
              {labels.predictionTitle}
            </p>
            <p className="text-xs 2xl:text-sm text-[var(--fg)] serif-font mt-0.5">
              {prediction === 'eq' && labels.predictionEq}
              {prediction === 'gt' && labels.predictionGt}
              {prediction === 'lt' && labels.predictionLt}
              {prediction === 'unsure' && labels.predictionUnsure}
              {prediction === null && '—'}
            </p>
          </div>

          {/* 对照：学生的观察记录（证据） */}
          <div>
            <p className="text-xs 2xl:text-sm font-bold tracking-widest text-[var(--muted)] mono-font uppercase">
              {labels.evidenceTitle}
            </p>
            {observations.length === 0 ? (
              <p className="text-xs 2xl:text-sm text-[var(--muted)] serif-font italic mt-0.5">{labels.evidenceNone}</p>
            ) : (
              <div className="space-y-1 mt-0.5">
                {rightObs.length > 0 && (
                  <p className="text-xs 2xl:text-sm text-[var(--fg)] serif-font">
                    {CHECK_ICON} {rightObs.length} {labels.evidenceRight}
                  </p>
                )}
                {wrongObs.length > 0 && (
                  <p className="text-xs 2xl:text-sm text-[var(--muted)] serif-font">
                    {X_ICON} {wrongObs.length} {labels.evidenceWrong}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 反馈 */}
          <div>
            <p className="text-xs 2xl:text-sm font-bold tracking-widest text-[var(--muted)] mono-font uppercase">
              {labels.feedbackTitle}
            </p>
            <p className="text-xs 2xl:text-sm text-[var(--fg)] serif-font leading-relaxed mt-0.5">{labels.feedbackText}</p>
          </div>
        </div>
      )}
    </div>
  );
}
