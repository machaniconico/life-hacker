import { ArrowRight, CalendarClock, LayoutGrid, Monitor, Search, Timer } from 'lucide-react';
import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { HackMeta, Duration } from '@/components/hacks/HackMeta';
import { BookmarkToggle, CompletedToggle } from '@/components/hacks/ProgressToggles';
import { NotebookSummary } from '@/components/home/NotebookSummary';
import { MotionReveal } from '@/components/MotionReveal';
import { buttonPrimary, buttonSecondary, container, field, textLink } from '@/components/ui';
import { assetPath } from '@/lib/asset-path';
import { sortHacks } from '@/lib/filter';
import { getAllHacks, toSummary } from '@/lib/hacks';
import { CATEGORIES, CATEGORY_IDS, type HackSummary } from '@/types/hack';

const QUICK_LINKS = [
  { href: '/hacks/?category=digital', label: 'デジタル・仕事', Icon: Monitor, accent: '!border-(--cat-digital) [&>svg]:text-(--cat-digital)' },
  { href: '/hacks/?category=time', label: '時短・習慣', Icon: CalendarClock, accent: '!border-gold [&>svg]:text-gold' },
  { href: '/hacks/?time=5', label: '5分以内', Icon: Timer, accent: '!border-shu [&>svg]:text-shu' },
  { href: '/hacks/', label: 'すべて見る', Icon: LayoutGrid, accent: '!border-accent [&>svg]:text-accent' },
];

/** 棚は6件にそろえて、2列でも3列でも空きが出ないようにする */
const SHELF_SIZE = 6;

const OVERSEAS_TAG = '海外発メソッド';
const FOUNDATION_TAG = '暮らしの土台';
const WORK_FOCUS_TAG = '仕事と集中';

const PICKUP_SLUGS = [
  'science-backed-focus-block',
  'digital-detox-half-day-reset',
  'dopamine-detox-low-stimulation-reset',
  'three-three-three-workday',
];
const WORK_FOCUS_SLUGS = [...PICKUP_SLUGS, 'workday-shutdown-ritual', 'phone-focus-mode'];

/** 主役の横に並べる件数。増やすと右列だけ伸びて、主役のカードに空白ができる */
const PICKUP_SIDE_SIZE = 3;

function Shelf({
  tone,
  headingId,
  title,
  href,
  linkLabel,
  hacks,
}: {
  /** 棚の色。globals.css の data-tone に対応する */
  tone: 'shu' | 'ai' | 'hisui';
  headingId: string;
  title: string;
  href: string;
  linkLabel: string;
  hacks: HackSummary[];
}) {
  return (
    <section data-tone={tone} aria-labelledby={headingId} className={`${container} pb-14`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b-2 border-(--cat) pb-2">
        <h2 id={headingId} className="section-title font-serif text-2xl font-semibold">
          {title}
        </h2>
        <Link href={href} className={`${textLink} group ml-auto !text-(--cat)`}>
          {linkLabel}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-[translate] duration-200 ease-magazine group-hover:translate-x-1"
          />
        </Link>
      </div>
      <MotionReveal as="ul" className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
        {hacks.map((hack) => (
          <li key={hack.slug}>
            <Link
              href={`/hacks/${hack.slug}/`}
              className="card-lift card-sheen group flex h-full min-h-24 items-center gap-4 rounded-sm border border-(--cat-line) bg-card p-3 hover:border-(--cat)"
            >
              <span className="grid h-16 min-w-16 shrink-0 place-content-center rounded-sm bg-(--cat) px-2 text-sm text-white [&_.font-num]:text-3xl">
                <Duration minutes={hack.durationMinutes} />
              </span>
              <span className="min-w-0">
                <span className="block text-balance font-medium [word-break:auto-phrase] group-hover:text-(--cat)">
                  {hack.title}
                </span>
                <span
                  data-category={hack.category}
                  className="mt-1 flex items-center gap-1.5 text-xs font-bold text-(--cat)"
                >
                  <CategoryIcon category={hack.category} className="size-3.5" />
                  {CATEGORIES[hack.category].label}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </MotionReveal>
    </section>
  );
}

export default function HomePage() {
  const hacks = getAllHacks();
  const summaries = hacks.map(toSummary);
  const bySlug = new Map(summaries.map((hack) => [hack.slug, hack]));
  const preferred = PICKUP_SLUGS.map((slug) => bySlug.get(slug)).filter((hack) => hack !== undefined);
  const fallback = sortHacks(
    summaries.filter((hack) => hack.featured && !PICKUP_SLUGS.includes(hack.slug)),
    'recommended',
  );
  const [lead, ...others] = [...preferred, ...fallback].slice(0, 1 + PICKUP_SIDE_SIZE);
  const workFocus = WORK_FOCUS_SLUGS.map((slug) => bySlug.get(slug)).filter((hack) => hack !== undefined);
  const quick = sortHacks(summaries, 'shortest').filter((hack) => hack.durationMinutes <= 5);
  const overseas = sortHacks(
    summaries.filter((hack) => hack.tags.includes(OVERSEAS_TAG)),
    'recommended',
  );
  const foundation = sortHacks(
    summaries.filter((hack) => hack.tags.includes(FOUNDATION_TAG)),
    'recommended',
  );

  return (
    <>
      <section className="hero-paper border-b border-line">
        {/* 広い画面では表紙として1画面に収め、次の見出しだけが下にのぞく高さにする */}
        <div
          className={`${container} relative z-10 grid gap-7 py-6 sm:gap-10 sm:py-8 md:py-10 lg:min-h-[min(calc(100svh-10rem),52rem)] lg:grid-cols-[6fr_7fr] lg:items-center lg:gap-12`}
        >
          <div className="enter-stagger">
            <p>
              <span className="ribbon-shimmer inline-block bg-shu-deep py-1.5 pl-3 pr-6 text-sm font-bold text-white [clip-path:polygon(0_0,100%_0,calc(100%-0.75rem)_50%,100%_100%,0_100%)]">
                <span className="relative z-10">全{hacks.length}の知恵を収録</span>
              </span>
            </p>
            <h1 className="mt-4 font-serif text-3xl font-bold leading-snug sm:text-4xl lg:text-3xl xl:text-[2.125rem]">
              集中・時短・回復まで、
              <br />
              今日から使える<wbr /><span className="whitespace-nowrap"><span className="marker">ライフハック</span>。</span>
            </h1>
            <p className="mt-4 text-balance leading-relaxed text-muted [word-break:auto-phrase]">仕事の時短、集中、デトックスから睡眠や日々の暮らしまで、手順チェックリストつきで。</p>
            <Form action="/hacks/" role="search" className="mt-5 sm:mt-7">
              <label htmlFor="home-q" className="mb-2 block text-sm font-medium">
                {hacks.length}件の知恵から探す
              </label>
              <div className="search-glow flex gap-2 rounded-sm border border-line bg-card p-1.5">
                <input
                  id="home-q"
                  name="q"
                  type="search"
                  maxLength={100}
                  autoComplete="off"
                  placeholder="例: 集中、デトックス、睡眠、習慣"
                  className={`${field} min-w-0 !px-2 placeholder:text-[0.8125rem] sm:!px-3 sm:placeholder:text-sm`}
                />
                <button type="submit" className={`${buttonPrimary} shrink-0 !px-2.5 sm:!px-4`}>
                  <Search aria-hidden="true" className="size-4" />
                  検索
                </button>
              </div>
            </Form>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:grid xl:flex xl:gap-x-1.5">
              {QUICK_LINKS.map(({ Icon, ...link }) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`${buttonSecondary} w-full !gap-1.5 !px-2.5 border-b-4 ${link.accent} !ease-[cubic-bezier(0.34,1.56,0.64,1)] group hover:-translate-y-1 motion-reduce:hover:translate-y-0`}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:pointer-fine:group-hover:-rotate-6 motion-safe:pointer-fine:group-hover:scale-110"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="enter-photo group relative mb-3 mr-3 print:hidden">
            <div
              aria-hidden="true"
              className="hero-frame-drift absolute inset-0 rounded-sm bg-[linear-gradient(135deg,var(--color-gold),var(--color-shu)_55%,var(--color-accent))]"
            />
            {/* 8分野の索引見出し。表紙の上辺からのぞかせる */}
            <div aria-hidden="true" className="absolute inset-x-4 -top-3 flex items-end gap-1.5">
              {CATEGORY_IDS.map((id, i) => (
                <span
                  key={id}
                  data-category={id}
                  className={`hero-tab flex-1 rounded-sm bg-(--cat) ${i % 2 ? 'h-4' : 'h-5'}`}
                  style={{ '--i': i } as CSSProperties}
                />
              ))}
            </div>
            <div className="relative rounded-sm border border-line bg-card p-2 shadow-lift">
              <Image
                src={assetPath('/images/hero-editorial.jpg')}
                alt="窓辺の光が差す木の机に、開いたノートと陶器のカップ、ユーカリを挿した小瓶を置いた様子"
                width={1344}
                height={756}
                loading="eager"
                fetchPriority="high"
                className="aspect-video h-auto w-full rounded-sm object-cover object-[60%_50%] sm:aspect-[16/10] lg:aspect-[4/3]"
              />
            </div>
            <p className="hero-float absolute -bottom-4 right-0 rounded-sm border-l-4 border-gold bg-accent px-4 py-2 font-serif text-white shadow-lift">
              <span className="block text-sm font-bold text-footer-ink">仕事と暮らしを整える</span>
              <span className="block font-bold sm:text-lg">{CATEGORY_IDS.length}分野の手順つき</span>
            </p>
          </div>
        </div>
      </section>

      {lead ? (
        <section aria-labelledby="featured-heading" className="border-b border-line bg-subsurface">
          <div className={`${container} py-12`}>
            <h2 id="featured-heading" className="section-title font-serif text-2xl font-semibold [--cat:var(--color-shu)]">
              ピックアップ
            </h2>
            <MotionReveal className="mt-6 grid gap-4 lg:grid-cols-12 lg:gap-6">
              <article
                data-category={lead.category}
                className="card-lift card-sheen group flex flex-col rounded-sm border border-(--cat-line) bg-card lg:col-span-7"
              >
                <div aria-hidden="true" className="h-2 bg-(--cat) print:hidden" />
                <div className="relative overflow-hidden">
                  <Image
                    src={assetPath(CATEGORIES[lead.category].image)}
                    alt=""
                    width={1152}
                    height={864}
                    className="photo-zoom aspect-[16/9] h-auto w-full object-cover print:hidden"
                  />
                  <p className="absolute left-4 top-4 flex items-center gap-2 rounded-sm bg-(--cat) px-3 py-1.5 text-sm font-bold text-white shadow-lift print:static">
                    <CategoryIcon category={lead.category} />
                    {CATEGORIES[lead.category].label}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <HackMeta hack={lead} showCategory={false} />
                  <h3 className="mt-3 font-serif text-2xl font-bold leading-snug sm:text-3xl">
                    <Link href={`/hacks/${lead.slug}/`} className="block py-1 hover:text-(--cat)">
                      {lead.title}
                    </Link>
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted">{lead.summary}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                    <Link href={`/hacks/${lead.slug}/`} className={buttonPrimary}>
                      手順を始める
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <div className="flex gap-2">
                      <BookmarkToggle slug={lead.slug} title={lead.title} compact />
                      <CompletedToggle slug={lead.slug} title={lead.title} compact />
                    </div>
                  </div>
                </div>
              </article>
              <ul className="flex flex-col gap-4 lg:col-span-5">
                {others.map((hack) => (
                  <li
                    key={hack.slug}
                    data-category={hack.category}
                    className="card-lift card-sheen group flex items-center gap-4 rounded-sm border border-l-[0.375rem] border-(--cat-line) border-l-(--cat) bg-card p-4 lg:flex-1"
                  >
                    <div className="w-24 shrink-0 overflow-hidden rounded-sm sm:w-32 lg:w-24 xl:w-32 print:hidden">
                      <Image
                        src={assetPath(CATEGORIES[hack.category].image)}
                        alt=""
                        width={1152}
                        height={864}
                        className="photo-zoom aspect-[4/3] h-auto w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <HackMeta hack={hack} />
                      <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug group-hover:text-(--cat)">
                        <Link href={`/hacks/${hack.slug}/`} className="after:absolute after:inset-0">
                          {hack.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 hidden text-sm leading-relaxed text-muted sm:block lg:hidden xl:block">{hack.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </MotionReveal>
          </div>
        </section>
      ) : null}

      <section id="categories" aria-labelledby="categories-heading" className={`${container} py-14`}>
        <h2 id="categories-heading" className="section-title font-serif text-2xl font-semibold">
          カテゴリ索引
        </h2>
        <MotionReveal as="ul" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          {CATEGORY_IDS.map((id) => {
            const category = CATEGORIES[id];
            const count = summaries.filter((hack) => hack.category === id).length;
            return (
              <li key={id} data-category={id}>
                <Link
                  href={`/categories/${id}/`}
                  className="card-lift card-sheen group flex h-full flex-col rounded-sm border border-(--cat-line) bg-card hover:border-(--cat) hover:bg-(--cat-tint)"
                >
                  <div className="overflow-hidden print:hidden">
                    <Image
                      src={assetPath(category.image)}
                      alt=""
                      width={1152}
                      height={864}
                      className="photo-zoom aspect-[4/3] h-auto w-full object-cover"
                    />
                  </div>
                  <div aria-hidden="true" className="h-1.5 bg-(--cat)" />
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <span aria-hidden="true" className="font-num text-4xl font-bold leading-none tabular-nums text-(--cat) lg:text-5xl">
                      {category.indexLabel}
                    </span>
                    <h3 className="mt-2 font-serif font-semibold leading-snug group-hover:text-(--cat) sm:text-lg">
                      {category.label}
                    </h3>
                    <span className="mt-auto self-end pt-1 text-sm text-muted">
                      <span className="font-num font-bold tabular-nums">{count}</span>件
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </MotionReveal>
      </section>

      <Shelf
        tone="ai"
        headingId="work-focus-heading"
        title="仕事・集中・デトックスの棚"
        href={`/hacks/?tag=${encodeURIComponent(WORK_FOCUS_TAG)}`}
        linkLabel="仕事と集中の記事を見る"
        hacks={workFocus}
      />

      <Shelf
        tone="hisui"
        headingId="foundation-heading"
        title="睡眠・食事・勉強法の土台"
        href={`/hacks/?tag=${encodeURIComponent(FOUNDATION_TAG)}`}
        linkLabel={`土台づくりの全${foundation.length}件を見る`}
        hacks={foundation.slice(0, SHELF_SIZE)}
      />

      <Shelf
        tone="shu"
        headingId="quick-heading"
        title="5分以内の時短棚"
        href="/hacks/?time=5"
        linkLabel={`5分以内の全${quick.length}件を見る`}
        hacks={quick.slice(0, SHELF_SIZE)}
      />

      <Shelf
        tone="ai"
        headingId="overseas-heading"
        title="海外クリエイター発の知恵"
        href={`/hacks/?tag=${encodeURIComponent(OVERSEAS_TAG)}`}
        linkLabel={`海外発の全${overseas.length}件を見る`}
        hacks={overseas.slice(0, SHELF_SIZE)}
      />

      <section aria-labelledby="tsubo-feature" className={`${container} pb-14`}>
        <MotionReveal>
          <div className="tsubo-band on-dark rounded-sm p-2 shadow-lift">
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-sm border border-gold px-5 py-8 outline outline-1 -outline-offset-[0.4rem] outline-gold/50 sm:px-10">
              <div>
                <p className="inline-block rounded-sm bg-gold-light px-3 py-1 text-sm font-bold tracking-widest text-footer">
                  特集
                </p>
                <h2 id="tsubo-feature" className="mt-3 font-serif text-2xl font-bold sm:text-3xl">身体のツボ位置図鑑</h2>
                <p className="mt-2 max-w-[36em] text-footer-ink">手の甲の合谷から足裏の湧泉まで、定番のツボ10か所の見つけ方と押し方を図でたどります。</p>
              </div>
              <Link
                href="/tsubo/"
                className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-gold-light px-6 font-bold text-footer shadow-lift transition-[background-color,translate,scale] duration-200 ease-magazine hover:-translate-y-0.5 hover:bg-white active:scale-[0.98] motion-reduce:hover:translate-y-0"
              >
                ツボ特集を読む <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </MotionReveal>
      </section>

      <NotebookSummary hacks={summaries} />
    </>
  );
}
