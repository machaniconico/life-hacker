'use client';

import { CircleCheck, RotateCcw } from 'lucide-react';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonPrimary, buttonSecondary } from '@/components/ui';
import { getStepChecks } from '@/lib/storage';
import type { HackStep } from '@/types/hack';

export function StepChecklist({ slug, steps }: { slug: string; steps: HackStep[] }) {
  const { state, hydrated, setStepCheck, resetStepChecks, toggleCompleted } = useUserProgress();
  const checked = new Set(getStepChecks(state, slug));
  // 記事の改訂で消えた step id は数えない
  const done = steps.filter((step) => checked.has(step.id)).length;
  const allDone = steps.length > 0 && done === steps.length;
  const completed = state.completed.includes(slug);

  return (
    <section aria-labelledby="steps-heading" className="print-steps">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="steps-heading" className="section-title font-serif text-2xl font-semibold">
          手順
        </h2>
        <p className="text-sm text-muted print:hidden">
          <span className="font-num text-xl font-bold tabular-nums text-ink">
            {done} / {steps.length}
          </span>{' '}
          完了
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="手順の進み具合"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
        className="mt-3 h-2 overflow-hidden rounded-sm bg-line print:hidden"
      >
        <div
          className="h-full origin-left bg-(--cat) transition-transform duration-300 ease-magazine"
          style={{ transform: `scaleX(${done / steps.length})` }}
        />
      </div>

      <ol className="mt-4 space-y-3 print:space-y-0 print:divide-y print:divide-line print:border-y print:border-line">
        {steps.map((step, index) => {
          const isChecked = checked.has(step.id);
          return (
            <li key={step.id} className="print-step">
              <label className="flex cursor-pointer gap-4 rounded-sm border border-line bg-card p-4 transition-[background-color,border-color,scale] duration-200 ease-magazine hover:border-(--cat) has-checked:border-(--cat-line) has-checked:bg-(--cat-tint) active:scale-[0.99] print:border-0">
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={!hydrated}
                  onChange={(e) => setStepCheck(slug, step.id, e.target.checked)}
                  aria-labelledby={`step-${step.id}-title`}
                  aria-describedby={`step-${step.id}-detail`}
                  className="mt-1 size-5 shrink-0 cursor-pointer accent-(--cat)"
                />
                <span>
                  <span id={`step-${step.id}-title`} className="block font-bold">
                    <span className="mr-2 inline-block min-w-6 rounded-sm bg-(--cat) px-1.5 text-center font-num text-sm tabular-nums text-white">
                      {index + 1}
                    </span>
                    {step.title}
                  </span>
                  <span
                    id={`step-${step.id}-detail`}
                    className={`mt-1 block leading-relaxed ${isChecked ? 'text-muted' : ''}`}
                  >
                    {step.detail}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" className="print:hidden">
        {allDone && !completed ? (
          <div className="enter-stagger mt-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border-2 border-accent bg-card p-4 shadow-lift">
            <p className="font-medium">すべての手順にチェックが入りました</p>
            <button type="button" onClick={() => toggleCompleted(slug)} className={buttonPrimary}>
              <CircleCheck aria-hidden="true" className="size-4" />
              この記事を実践済みにする
            </button>
          </div>
        ) : null}
        {allDone && completed ? (
          <p className="mt-4 flex items-center gap-2 font-medium text-accent">
            <CircleCheck aria-hidden="true" className="size-5" />
            実践済みに記録しました
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => resetStepChecks(slug)}
          disabled={done === 0}
          className={buttonSecondary}
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          チェックをリセット
        </button>
      </div>
    </section>
  );
}
