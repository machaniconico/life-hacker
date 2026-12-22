import { ArrowRight, Search } from 'lucide-react';
import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import { HackMeta, Duration } from '@/components/hacks/HackMeta';
import { BookmarkToggle, CompletedToggle } from '@/components/hacks/ProgressToggles';
import { NotebookSummary } from '@/components/home/NotebookSummary';
import { buttonPrimary, buttonSecondary, container, field, textLink } from '@/components/ui';
import { assetPath } from '@/lib/asset-path';
import { sortHacks } from '@/lib/filter';
import { getAllHacks, toSummary } from '@/lib/hacks';
import { CATEGORIES, CATEGORY_IDS, type HackSummary } from '@/types/hack';

const QUICK_LINKS = [
  { href: '/hacks/?time=5', label: '5分以内' },
  { href: '/hacks/?difficulty=easy', label: 'かんたん' },
  { href: '/hacks/', label: 'すべて見る' },
];

/** 棚は6件にそろえて、2列でも3列でも空きが出ないようにする */
const SHELF_SIZE = 6;

const OVERSEAS_TAG = '海外発メソッド';
const FOUNDATION_TAG = '暮らしの土台';

/** 主役の横に並べる件数。増やすと右列だけ伸びて、主役のカードに空白ができる */
const PICKUP_SIDE_SIZE = 3;

const zoom =
  'transition-[scale] duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100';

function Shelf({
  headingId,
  title,
  href,
  linkLabel,
  hacks,
}: {
  headingId: string;
  title: string;
  href: string;
  linkLabel: string;
  hacks: HackSummary[];
}) {
  return (
    <section aria-labelledby={headingId} className={`${container} pb-14`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="font-serif text-2xl font-semibold">
          {title}
        </h2>
        <Link href={href} className={`${textLink} ml-auto`}>
          {linkLabel}
        </Link>
      </div>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {hacks.map((hack) => (
          <li key={hack.slug}>
            <Link
              href={`/hacks/${hack.slug}/`}
              className="group flex h-full min-h-24 items-center gap-4 rounded-sm border border-transparent bg-subsurface p-4 transition-colors duration-200 hover:border-accent"
            >
              <span className="w-14 shrink-0 text-right text-2xl text-accent">
                <Duration minutes={hack.durationMinutes} />
              </span>
              <span className="min-w-0 text-balance font-medium [word-break:auto-phrase] group-hover:text-accent">
                {hack.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function HomePage() {
  const hacks = getAllHacks();
  const summaries = hacks.map(toSummary);
  const [lead, ...others] = sortHacks(
    summaries.filter((hack) => hack.featured),
    'recommended',
  );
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
      <section className="border-b border-line">
        {/* 広い画面では表紙として1画面に収め、次の見出しだけが下にのぞく高さにする */}
        <div
          className={`${container} grid gap-8 py-8 md:py-10 lg:min-h-[min(calc(100svh-10rem),52rem)] lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-12`}
        >
          <div>
            <h1 className="font-serif text-4xl font-bold leading-snug sm:text-5xl xl:text-[3.5rem]">
              <span className="inline-block">今日の家事に、</span>
              <br />
              <span className="inline-block">ひとつ近道を。</span>
            </h1>
            <p className="mt-4 text-balance leading-relaxed text-muted [word-break:auto-phrase]">掃除や料理の工夫を、手順チェックリストつきで。</p>
            <Form action="/hacks/" role="search" className="mt-8">
              <label htmlFor="home-q" className="mb-2 block text-sm font-medium">
                {hacks.length}件の知恵から探す
              </label>
              <div className="flex gap-2">
                <input
                  id="home-q"
                  name="q"
                  type="search"
                  maxLength={100}
                  autoComplete="off"
                  placeholder="例: 重曹、冷凍"
                  className={field}
                />
                <button type="submit" className={`${buttonPrimary} shrink-0`}>
                  <Search aria-hidden="true" className="size-4" />
                  検索
                </button>
              </div>
            </Form>
            <ul className="mt-3 flex flex-wrap gap-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={buttonSecondary}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-sm border border-line bg-card p-2 print:hidden">
            <Image
              src={assetPath('/images/hero-editorial.jpg')}
              alt="窓辺の光が差す木の机に、開いたノートと陶器のカップ、ユーカリを挿した小瓶を置いた様子"
              width={1344}
              height={756}
              loading="eager"
              fetchPriority="high"
              className="aspect-[16/10] h-auto w-full rounded-sm object-cover object-[60%_50%] lg:aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {lead ? (
        <section aria-labelledby="featured-heading" className="border-b border-line bg-subsurface">
          <div className={`${container} py-12`}>
            <h2 id="featured-heading" className="font-serif text-2xl font-semibold">
              ピックアップ
            </h2>
            <div className="mt-6 grid gap-4 lg:grid-cols-12 lg:gap-6">
              <article className="flex flex-col overflow-hidden rounded-sm bg-card lg:col-span-7">
                <Image
                  src={assetPath(CATEGORIES[lead.category].image)}
                  alt=""
                  width={1152}
                  height={864}
                  className="aspect-[16/9] h-auto w-full object-cover print:hidden"
                />
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <HackMeta hack={lead} />
                  <h3 className="mt-3 font-serif text-2xl font-bold leading-snug sm:text-3xl">
                    <Link href={`/hacks/${lead.slug}/`} className="block py-1 hover:text-accent">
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
                {others.slice(0, PICKUP_SIDE_SIZE).map((hack) => (
                  <li
                    key={hack.slug}
                    className="group relative flex items-center gap-4 rounded-sm border border-transparent bg-card p-4 transition-colors duration-200 hover:border-accent lg:flex-1"
                  >
                    <div className="w-24 shrink-0 overflow-hidden rounded-sm sm:w-32 lg:w-24 xl:w-32 print:hidden">
                      <Image
                        src={assetPath(CATEGORIES[hack.category].image)}
                        alt=""
                        width={1152}
                        height={864}
                        className={`aspect-[4/3] h-auto w-full object-cover ${zoom}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <HackMeta hack={hack} />
                      <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug">
                        <Link href={`/hacks/${hack.slug}/`} className="after:absolute after:inset-0">
                          {hack.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 hidden text-sm leading-relaxed text-muted sm:block lg:hidden xl:block">{hack.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      <section id="categories" aria-labelledby="categories-heading" className={`${container} py-14`}>
        <h2 id="categories-heading" className="font-serif text-2xl font-semibold">
          カテゴリ索引
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {CATEGORY_IDS.map((id) => {
            const category = CATEGORIES[id];
            const count = summaries.filter((hack) => hack.category === id).length;
            return (
              <li key={id}>
                <Link href={`/categories/${id}/`} className="group flex h-full flex-col">
                  <div className="overflow-hidden rounded-sm border border-line print:hidden">
                    <Image
                      src={assetPath(category.image)}
                      alt=""
                      width={1152}
                      height={864}
                      className={`aspect-[4/3] h-auto w-full object-cover ${zoom}`}
                    />
                  </div>
                  <div className="mt-3 flex flex-1 flex-col gap-x-3 border-b border-line pb-3 sm:flex-row sm:items-baseline">
                    <span aria-hidden="true" className="font-num text-2xl font-bold tabular-nums text-accent">
                      {category.indexLabel}
                    </span>
                    <h3 className="min-w-0 flex-1 font-serif font-semibold leading-snug group-hover:text-accent sm:text-lg">
                      {category.label}
                    </h3>
                    <span className="shrink-0 text-sm text-muted">
                      <span className="font-num font-bold tabular-nums">{count}</span>件
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Shelf
        headingId="quick-heading"
        title="5分以内の時短棚"
        href="/hacks/?time=5"
        linkLabel={`5分以内の全${quick.length}件を見る`}
        hacks={quick.slice(0, SHELF_SIZE)}
      />

      <Shelf
        headingId="overseas-heading"
        title="海外クリエイター発の知恵"
        href={`/hacks/?tag=${encodeURIComponent(OVERSEAS_TAG)}`}
        linkLabel={`海外発の全${overseas.length}件を見る`}
        hacks={overseas.slice(0, SHELF_SIZE)}
      />

      <Shelf
        headingId="foundation-heading"
        title="睡眠・食事・勉強法の土台"
        href={`/hacks/?tag=${encodeURIComponent(FOUNDATION_TAG)}`}
        linkLabel={`土台づくりの全${foundation.length}件を見る`}
        hacks={foundation.slice(0, SHELF_SIZE)}
      />

      <section aria-labelledby="tsubo-feature" className={`${container} pb-14`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-accent py-7">
          <div>
            <p className="text-sm font-bold tracking-widest text-accent">特集</p>
            <h2 id="tsubo-feature" className="mt-2 font-serif text-2xl font-semibold">身体のツボ位置図鑑</h2>
            <p className="mt-2 text-muted">手の甲の合谷から足裏の湧泉まで、定番のツボ10か所の見つけ方と押し方を図でたどります。</p>
          </div>
          <Link href="/tsubo/" className={textLink}>
            ツボ特集を読む <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <NotebookSummary hacks={summaries} />
    </>
  );
}
