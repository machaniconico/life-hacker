export const TSUBO_AREAS = { head: '頭・首・肩', hand: '手・腕', foot: '足・脚' } as const;
export const TSUBO_CONCERNS = [
  '肩・首こり', '目の疲れ', '頭痛・頭重感', '胃腸・だるさ', '緊張・眠り', '冷え・むくみ',
] as const;

export type Area = keyof typeof TSUBO_AREAS;
export type Concern = (typeof TSUBO_CONCERNS)[number];

export interface TsuboPoint {
  id: string;
  indexLabel: string;
  name: string;
  reading: string;
  area: Area;
  areaLabel: string;
  concerns: readonly Concern[];
  locationGuide: string;
  benefits: string;
  pressMethod: string;
  caution: string;
  // 人体図上の点と、引き出し線の先に置く番号の中心
  mapCoord: { x: number; y: number };
  pin: { x: number; y: number };
}

export const TSUBO_POINTS: readonly TsuboPoint[] = [
  {
    id: 'gokoku', indexLabel: '01', name: '合谷', reading: 'ごうこく',
    area: 'hand', areaLabel: '手の甲', concerns: ['頭痛・頭重感', '肩・首こり'],
    locationGuide: '手の甲を上にし、親指と人差し指の骨を手首へたどります。骨が交わる少し手前で、人差し指の骨に沿ったくぼみを探します。',
    benefits: '頭が重いときや肩に力が入ったときに、こわばりをほぐす目的で使われます。',
    pressMethod: '反対の手で支え、息を吐きながら親指の腹で3秒押し、3秒かけて力を抜きます。',
    caution: '妊娠中は避けてください。骨を直接押さないようにします。',
    mapCoord: { x: 278, y: 222 }, pin: { x: 293, y: 257 },
  },
  {
    id: 'rokyu', indexLabel: '02', name: '労宮', reading: 'ろうきゅう',
    area: 'hand', areaLabel: '手のひら', concerns: ['緊張・眠り'],
    locationGuide: '軽くこぶしを作ります。手のひらの中央で、中指の先が触れるあたりを覚えてから手を開きます。',
    benefits: '緊張で手に力が入るときに、気持ちを落ち着けるきっかけになります。',
    pressMethod: '親指の腹を当て、息を吐きながら3秒押します。吸いながら3秒かけてゆるめます。',
    caution: '爪を立てず、指先にしびれが出たらすぐにやめます。',
    mapCoord: { x: 39, y: 225 }, pin: { x: 27, y: 257 },
  },
  {
    id: 'naikan', indexLabel: '03', name: '内関', reading: 'ないかん',
    area: 'hand', areaLabel: '手首の内側', concerns: ['胃腸・だるさ', '緊張・眠り'],
    locationGuide: '手のひらを上にし、手首の横じわに薬指、中指、人差し指をそろえます。ひじ側へ指3本分のところで、中央の2本の腱の間を探します。',
    benefits: '胃のむかつきや吐き気を和らげるために使われます。',
    pressMethod: '前腕を机に置き、息を吐きながら親指で3秒そっと押し、3秒かけて戻します。',
    caution: '腱を強く押さず、指に電気が走るような感覚があれば中止します。',
    mapCoord: { x: 48, y: 188 }, pin: { x: 27, y: 163 },
  },
  {
    id: 'hyakue', indexLabel: '04', name: '百会', reading: 'ひゃくえ',
    area: 'head', areaLabel: '頭頂部', concerns: ['頭痛・頭重感', '緊張・眠り'],
    locationGuide: '左右の耳の上端から頭のてっぺんへ指を滑らせます。鼻筋から真上に延ばした線と交わるところです。',
    benefits: '頭の重さが気になるときや寝る前に、緊張をゆるめる目的で使われます。',
    pressMethod: '背筋を伸ばし、息を吐きながら中指の腹で3秒軽く触れ、3秒で離します。',
    caution: '頭を下に押し込まず、頭をぶつけた後は控えます。',
    mapCoord: { x: 94, y: 32 }, pin: { x: 27, y: 27 },
  },
  {
    id: 'seimei', indexLabel: '05', name: '睛明', reading: 'せいめい',
    area: 'head', areaLabel: '目頭', concerns: ['目の疲れ'],
    locationGuide: '手を洗い、目を閉じます。目頭のすぐ内側、鼻の付け根の骨との間にある浅いくぼみが目印です。',
    benefits: '画面を長く見た後に、目を閉じて目元を休めるためのツボです。',
    pressMethod: '息を吐きながら指の腹を鼻の骨側に3秒そっと添え、3秒かけて離します。',
    caution: '眼球は押さないでください。コンタクトレンズ装用時は外すか強く当てず、目の周りに炎症や手術直後があるときは控えてください。目の痛みや見え方の異常があれば眼科を受診してください。',
    mapCoord: { x: 90, y: 59 }, pin: { x: 27, y: 89 },
  },
  {
    id: 'fuchi', indexLabel: '06', name: '風池', reading: 'ふうち',
    area: 'head', areaLabel: '後頭部の生え際', concerns: ['肩・首こり', '目の疲れ', '頭痛・頭重感'],
    locationGuide: '後頭部の骨の下縁を中央から耳の方へたどります。生え際で、首の太い筋のすぐ外側にある左右のくぼみです。',
    benefits: '目を使い続けた後の首すじの張りや、後頭部の重さを和らげる目的で使われます。',
    pressMethod: '頭を両手で支え、息を吐きながら親指をくぼみに3秒軽く当て、3秒で離します。',
    caution: '首の前や横は押さず、めまいがしたらすぐにやめます。',
    mapCoord: { x: 236, y: 75 }, pin: { x: 293, y: 49 },
  },
  {
    id: 'kensei', indexLabel: '07', name: '肩井', reading: 'けんせい',
    area: 'head', areaLabel: '肩の上', concerns: ['肩・首こり'],
    locationGuide: '少しうつむき、首の付け根の後ろに出る骨を探します。その骨と肩先の骨を結んだ線の中間で、筋肉が厚いところです。',
    benefits: 'デスクワークでこわばった肩の筋肉をほぐす目安になります。',
    pressMethod: '肩を下げ、反対の手の中指と人差し指で、息を吐きながら3秒軽く押し、3秒でゆるめます。',
    caution: '妊娠中は避けてください。鎖骨のくぼみは避けます。',
    mapCoord: { x: 246, y: 91 }, pin: { x: 293, y: 115 },
  },
  {
    id: 'ashisanri', indexLabel: '08', name: '足三里', reading: 'あしさんり',
    area: 'foot', areaLabel: 'ひざの下', concerns: ['胃腸・だるさ'],
    locationGuide: '腰かけてひざを曲げ、お皿の下の外側にあるくぼみを探します。そこから指4本分下で、すねの骨のすぐ外側です。',
    benefits: '胃の調子が気になるときや、歩き疲れて脚がだるいときに使われます。',
    pressMethod: '脚を両手で包み、息を吐きながら親指の腹で筋肉を3秒押し、3秒で戻します。',
    caution: 'すねの骨やひざの関節を直接押さず、ひざに腫れがあるときは控えます。',
    mapCoord: { x: 70, y: 328 }, pin: { x: 27, y: 329 },
  },
  {
    id: 'saninko', indexLabel: '09', name: '三陰交', reading: 'さんいんこう',
    area: 'foot', areaLabel: '内くるぶしの上', concerns: ['冷え・むくみ'],
    locationGuide: '内くるぶしの一番高いところに小指を当て、指4本分上へ。人差し指の高さで、すねの骨の後ろの縁を探します。',
    benefits: '足先の冷えや夕方の軽いむくみが気になるときに使われます。',
    pressMethod: '脚を楽に曲げ、息を吐きながら親指で3秒やさしく押し、3秒かけて離します。',
    caution: '妊娠中は避けてください。片脚だけ急に腫れたときは押さずに速やかに受診してください。',
    mapCoord: { x: 236, y: 364 }, pin: { x: 293, y: 364 },
  },
  {
    id: 'yusen', indexLabel: '10', name: '湧泉', reading: 'ゆうせん',
    area: 'foot', areaLabel: '足の裏', concerns: ['冷え・むくみ', '胃腸・だるさ'],
    locationGuide: '足の指を軽く丸めます。足裏の中央より少し指寄りで、第2趾と第3趾の間からかかとへたどるとできるくぼみです。',
    benefits: '足の冷えが気になるときや、立ち仕事の後に足裏の疲れをほぐす目安になります。',
    pressMethod: '座って足を支え、息を吐きながら親指の腹で3秒押し、3秒かけて力を抜きます。',
    caution: '足裏に傷やまめがあるとき、感覚が鈍いときは控えます。',
    mapCoord: { x: 160, y: 333 }, pin: { x: 160, y: 408 },
  },
];

export function filterTsuboPoints(area: Area | 'all', concern: Concern | 'all') {
  return TSUBO_POINTS.filter((point) =>
    (area === 'all' || point.area === area) &&
    (concern === 'all' || point.concerns.includes(concern)),
  );
}
