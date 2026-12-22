import type { Metadata } from 'next';
import Link from 'next/link';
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

export default function TsuboPage() {
  const related = getHackSummaries().filter(({ slug }) => relatedSlugs.includes(slug));

  return (
    <div className={`${container} py-8 md:py-10 print:py-0`}>
      <header>
        <p className="text-sm font-bold tracking-widest text-accent">特集　手軽なセルフケア</p>
        <h1 className="mt-3 font-serif text-3xl font-bold sm:text-5xl print:text-2xl">身体のツボ位置図鑑</h1>
        <p className="mt-4 max-w-[42em] leading-relaxed">
          骨や関節を目印に、自分の指幅で探せる定番のツボ10か所。東洋医学で伝わる使い方を、日々の休憩に取り入れる目安として紹介します。感じ方には個人差があります。
        </p>
      </header>

      <section className="print-section my-8 border-y border-line py-4 print:mb-3 print:py-2">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <h2 className="font-serif text-lg font-semibold">基本の押し方</h2>
          <ol className="flex flex-wrap gap-x-6 gap-y-2">
            {['指の腹でやさしく3秒押す', '3秒かけて離す', '呼吸を止めない'].map((step, i) => (
              <li key={step}>
                <span aria-hidden="true" className="mr-2 font-num font-bold text-accent">0{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <a href="#safety" className={`${textLink} mt-1 print:hidden`}>押す前に安全上の注意点を確認する</a>
      </section>

      <TsuboExplorer />

      <section id="safety" className="print-caution print-section mt-10 scroll-mt-4 rounded-sm border border-caution bg-card p-5">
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
        <h2 className="font-serif text-2xl font-semibold">関連する暮らしの知恵</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {related.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={`/hacks/${slug}/`} className={`${textLink} py-3`}>{title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
