import type { Metadata } from 'next';
import { HackRow } from '@/components/hacks/HackRow';
import { MotionReveal } from '@/components/MotionReveal';
import { TsuboExplorer } from '@/components/tsubo/TsuboExplorer';
import { container, textLink } from '@/components/ui';
import { getHackSummaries } from '@/lib/hacks';

export const metadata: Metadata = {
  title: '身体のツボ位置図鑑',
  description: '合谷、内関、足三里など定番のツボ10か所を人体図と一覧で紹介。部位やお悩みから、位置の見つけ方、押し方の目安、注意点を調べられます。',
};

const relatedSlugs = [
  'desk-posture-reset',
  'box-breathing-meditation',
  'sleep-90-minute-wind-down',
  'morning-walk-fifteen-minutes',
];

const PRESS_STEPS = [
  { text: '指の腹でやさしく3秒押す', tone: 'money' },
  { text: '3秒かけて離す', tone: 'cooking' },
  { text: '呼吸を止めない', tone: 'time' },
];

export default function TsuboPage() {
  const related = getHackSummaries().filter(({ slug }) => relatedSlugs.includes(slug));

  return (
    <div className={`${container} py-5 print:py-0`}>
      <header className="tsubo-band on-dark enter-photo rounded-sm p-1.5 shadow-card print:p-0 print:shadow-none">
        <div className="enter-stagger grid gap-3 rounded-sm border border-gold px-5 py-4 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-10 lg:px-8 print:block print:border-0 print:p-0">
          <div>
            <p>
              <span className="inline-block rounded-sm bg-gold-light px-2.5 py-0.5 text-xs font-bold tracking-widest text-footer print:px-0">
                特集　手軽なセルフケア
              </span>
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl print:text-2xl">身体のツボ位置図鑑</h1>
            <div aria-hidden="true" className="mt-2 h-1 w-24 bg-shu print:hidden" />
          </div>
          <p className="max-w-[42em] leading-relaxed">
            骨や関節を目印に、自分の指幅で探せる定番のツボ10か所。東洋医学で伝わる使い方を、日々の休憩に取り入れる目安として紹介します。感じ方には個人差があります。
          </p>
        </div>
      </header>

      <section className="print-section my-4 flex flex-col gap-x-6 gap-y-2 rounded-sm border border-line bg-card px-4 py-2 lg:flex-row lg:items-center print:mb-3 print:block print:border-x-0 print:px-0 print:py-2">
        <h2 className="section-title shrink-0 font-serif text-lg font-semibold">基本の押し方</h2>
        <ol className="enter-stagger flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-5 print:mt-1 print:flex-row print:flex-wrap print:gap-x-6">
          {PRESS_STEPS.map((step, i) => (
            <li key={step.text} data-category={step.tone} className="flex items-center gap-2 text-sm font-medium">
              <span aria-hidden="true" className="grid size-7 place-content-center rounded-sm bg-(--cat) font-num font-bold text-white print:size-auto">0{i + 1}</span>
              {step.text}
            </li>
          ))}
        </ol>
        <a href="#safety" className={`${textLink} lg:ml-auto print:hidden`}>押す前に安全上の注意点を確認する</a>
      </section>

      <TsuboExplorer />

      <section id="safety" className="print-caution print-section mt-10 rounded-sm border border-l-[0.5rem] border-caution bg-caution-tint p-5">
        <h2 className="font-serif text-xl font-semibold text-caution">安全に押すための注意点</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>ツボ押しは医療行為や診断の代わりにはなりません。症状が続く場合や悪化する場合は受診してください。</li>
          <li>妊娠中は合谷・三陰交・肩井を避けてください。ほかの部位も事前に産科で相談しましょう。</li>
          <li>傷や腫れのある場所は押さず、発熱時、飲酒後、食後すぐは控えてください。</li>
          <li>痛みやしびれを感じたらすぐに中止します。突然の激しい頭痛がある場合は、ツボを押さずに救急車を呼んでください。</li>
        </ul>
      </section>

      <nav aria-label="参考資料" className="mt-3 flex flex-wrap items-center gap-x-5 text-sm text-muted print:hidden">
        参考資料
        <a className={textLink} href="https://www.meiji-u.ac.jp/ac-cli/files/selfcare_book.pdf#page=22">明治国際医療大学のツボケア資料（PDF）</a>
        <a className={textLink} href="https://www.mskcc.org/cancer-care/patient-education/acupressure-pain-and-headaches">合谷の位置と注意点（英語）</a>
        <a className={textLink} href="https://www.mskcc.org/cancer-care/patient-education/acupressure-nausea-and-vomiting">内関の位置と押し方（英語）</a>
      </nav>

      <section className="mt-10 print:hidden">
        <h2 className="section-title font-serif text-2xl font-semibold">関連する暮らしの知恵</h2>
        <MotionReveal as="ul" className="mt-4 grid gap-3 md:grid-cols-2">
          {related.map((hack) => (
            <HackRow key={hack.slug} hack={hack} />
          ))}
        </MotionReveal>
      </section>
    </div>
  );
}
