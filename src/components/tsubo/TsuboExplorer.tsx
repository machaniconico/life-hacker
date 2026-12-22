'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { buttonPressed, buttonPrimary, buttonSecondary } from '@/components/ui';
import {
  TSUBO_AREAS, TSUBO_CONCERNS, TSUBO_POINTS, filterTsuboPoints,
  type Area, type Concern, type TsuboPoint,
} from '@/lib/tsubo';
import { BodyMap } from './BodyMap';

function Filters<T extends string>({ label, options, value, onChange, labels }: {
  label: string;
  labels?: Record<T, string>;
  options: readonly T[];
  value: T | 'all';
  onChange: (value: T | 'all') => void;
}) {
  return (
    <fieldset className="min-w-0">
      {/* 広い画面では見出しをボタン列の左に置き、人体図を最初の画面へ引き上げる */}
      <legend className="mb-2 text-sm font-bold lg:float-left lg:mb-0 lg:w-20 lg:leading-[3rem]">{label}</legend>
      <div className="flex flex-wrap gap-2 lg:ml-20">
        {(['all', ...options] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            className={`${value === key ? buttonPressed : buttonSecondary} active:opacity-75 focus-visible:transition-none forced-colors:aria-pressed:underline`}
            onClick={() => onChange(key)}
          >
            {key === 'all' ? 'すべて' : labels?.[key] ?? key}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Detail({ point }: { point: TsuboPoint }) {
  return (
    <>
      <h3 className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-num text-2xl font-bold text-accent">{point.indexLabel}</span>
        <span className="font-serif text-3xl font-bold print:text-xl">{point.name}</span>
        <span className="text-sm">{point.reading}</span>
        <span className="ml-auto text-sm text-muted">{point.areaLabel}</span>
      </h3>
      <dl className="mt-5 space-y-4 border-t border-line pt-5 leading-relaxed print:mt-1 print:space-y-1 print:border-0 print:pt-0">
        {[
          ['位置の見つけ方', point.locationGuide],
          ['期待される主な働き', point.benefits],
          ['押し方の目安', point.pressMethod],
          ['個別の注意点', point.caution],
        ].map(([label, body]) => (
          <div key={label} className="last:[&>dt]:text-caution print:grid print:grid-cols-[11em_1fr]">
            <dt className="mb-1 text-sm font-bold text-accent print:text-base">{label}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function TsuboExplorer() {
  const [area, setArea] = useState<Area | 'all'>('all');
  const [concern, setConcern] = useState<Concern | 'all'>('all');
  const [choice, setChoice] = useState(TSUBO_POINTS[0]);
  const results = useRef<HTMLHeadingElement>(null);
  const detail = useRef<HTMLElement>(null);
  const points = filterTsuboPoints(area, concern);
  const selected = points.includes(choice) ? choice : points[0];

  function select(point: TsuboPoint) {
    flushSync(() => setChoice(point));
    detail.current?.focus();
  }

  return (
    <>
      <section aria-labelledby="tsubo-heading" className="print:hidden">
        <h2 id="tsubo-heading" className="section-title font-serif text-2xl font-semibold">ツボを探す</h2>
        <div className="mt-5 space-y-4 lg:mt-3 lg:space-y-2">
          <Filters<Area> label="部位" labels={TSUBO_AREAS} options={Object.keys(TSUBO_AREAS) as Area[]} value={area} onChange={setArea} />
          <Filters label="お悩み" options={TSUBO_CONCERNS} value={concern} onChange={setConcern} />
        </div>
        <h3 ref={results} tabIndex={-1} className="mt-7 border-t-2 border-accent py-3 text-sm font-medium lg:mt-3 lg:py-2">
          <span role="status">{points.length}件{selected && `　図の番号か一覧から選べます`}</span>
        </h3>
        {selected ? (
          <>
            <div className="grid items-start gap-5 md:grid-cols-[2fr_3fr] lg:gap-10">
              <div className="rounded-sm border border-line bg-subsurface py-3">
                <BodyMap points={points} selected={selected} onSelect={select} />
              </div>
              <article
                id="tsubo-detail"
                ref={detail}
                tabIndex={-1}
                aria-label={`${selected.name}の詳細`}
                className="rounded-sm border border-t-[0.375rem] border-line border-t-accent bg-card p-5 shadow-lift sm:p-8"
              >
                <Detail point={selected} />
              </article>
            </div>
            <h3 className="section-title mt-8 font-serif text-xl font-semibold">ツボ一覧</h3>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
              {points.map((point) => (
                <li key={point.id} className="border-b border-line">
                  <button
                    type="button"
                    aria-pressed={point.id === selected.id}
                    aria-controls="tsubo-detail"
                    onClick={() => select(point)}
                    className="flex min-h-14 w-full cursor-pointer flex-wrap items-baseline gap-x-3 border-l-4 border-transparent px-2 py-3 text-left transition-[background-color,border-color,scale] duration-200 ease-magazine hover:border-gold hover:text-accent active:scale-[0.99] aria-pressed:border-accent aria-pressed:bg-subsurface aria-pressed:text-accent aria-pressed:underline aria-pressed:underline-offset-4"
                  >
                    <span className="font-num text-sm font-bold tabular-nums text-accent">{point.indexLabel}</span>
                    <span className="font-serif text-lg font-semibold">{point.name}</span>
                    <span className="text-sm">{point.reading}</span>
                    <span className="ml-auto text-sm text-muted">{point.areaLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="bg-subsurface p-6">
            <p>この部位とお悩みに合うツボはありません。どちらかを「すべて」にすると、ほかのツボを探せます。</p>
            <button type="button" className={`${buttonPrimary} mt-4`} onClick={() => {
              setArea('all');
              setConcern('all');
              setChoice(TSUBO_POINTS[0]);
              results.current?.focus();
            }}>
              絞り込みを戻す
            </button>
          </div>
        )}
      </section>
      <section className="hidden print:block">
        <h2 className="font-serif text-xl font-bold">ツボ一覧</h2>
        {TSUBO_POINTS.map((point) => (
          <article key={point.id} className="break-inside-avoid border-t border-line py-2">
            <Detail point={point} />
          </article>
        ))}
      </section>
    </>
  );
}
