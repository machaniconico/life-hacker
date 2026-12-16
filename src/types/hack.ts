import { z } from 'zod';
import { SLUG_PATTERN } from '@/lib/id';

export const CATEGORY_IDS = ['cleaning', 'cooking', 'storage', 'time', 'money', 'digital', 'body', 'mind'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface CategoryMeta {
  label: string;
  /** meta description 用。画面の見出し直下には表示しない。 */
  description: string;
  /** 4:3 のカテゴリ写真 */
  image: string;
  imageAlt: string;
  /** 目次の通し番号 */
  indexLabel: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  cleaning: { label: '掃除・洗濯', description: '洗剤の使い分け、部屋干し、水まわりの手入れに関する知恵の一覧です。', image: '/images/cat-cleaning.jpg', imageAlt: '白い粉を入れたガラス瓶と茶色のスプレーボトル、木のブラシ、畳んだ布を窓辺の台に並べた様子', indexLabel: '01' },
  cooking: { label: '料理・キッチン', description: '冷凍や保存、調理の段取り、冷蔵庫の管理に関する知恵の一覧です。', image: '/images/cat-cooking.jpg', imageAlt: '木の台に置いた鉄のフライパンとまな板、青菜とねぎを入れた白い小鉢', indexLabel: '02' },
  storage: { label: '収納・片付け', description: '書類、衣類、日用品を迷わず戻せるようにする知恵の一覧です。', image: '/images/cat-storage.jpg', imageAlt: '木の棚に布の収納箱とファイルボックスをそろえて並べた様子', indexLabel: '03' },
  time: { label: '時短・習慣', description: '朝の支度、先延ばし対策、買い物の固定化に関する知恵の一覧です。', image: '/images/cat-time.jpg', imageAlt: '日の差す机に開いたノートと万年筆、砂時計、湯のみを置いた様子', indexLabel: '04' },
  money: { label: '節約・暮らしの計算', description: '固定費、電気代、衝動買いを見直す知恵の一覧です。', image: '/images/cat-money.jpg', imageAlt: '罫線の帳面と電卓、封筒、硬貨を入れた革のトレーを机に並べた様子', indexLabel: '05' },
  digital: { label: 'デジタル・デスクワーク', description: 'ファイル整理、ショートカット、通知管理に関する知恵の一覧です。', image: '/images/cat-digital.jpg', imageAlt: '木の机に置いたノートパソコンと卓上ライト、束ねた充電ケーブル', indexLabel: '06' },
  body: { label: '運動・筋トレ', description: '自重の筋力トレーニング、ストレッチ、続けるための記録に関する知恵の一覧です。', image: '/images/cat-body.jpg', imageAlt: '日の差す窓辺の木の床に、帯を掛けて丸めたコルクのヨガマット、畳んだ布、陶器の器、黒いダンベル二つを置いた様子', indexLabel: '07' },
  mind: { label: '瞑想・ジャーナル', description: '呼吸を使った瞑想と、朝と夜に書くジャーナルに関する知恵の一覧です。', image: '/images/cat-mind.jpg', imageAlt: '畳に置いた木の座卓に白紙のノートと万年筆、線香、お茶の入った湯のみを並べ、手前に丸い座布団を置いた様子', indexLabel: '08' },
};

export const DIFFICULTY_IDS = ['easy', 'medium', 'deep'] as const;
export type Difficulty = (typeof DIFFICULTY_IDS)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'かんたん',
  medium: 'ふつう',
  deep: 'じっくり',
};

export function isCategoryId(value: unknown): value is CategoryId {
  return (CATEGORY_IDS as readonly unknown[]).includes(value);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (DIFFICULTY_IDS as readonly unknown[]).includes(value);
}

const text = z.string().trim().min(1);
// 保存データの ID_PATTERN と同じ長さ上限。上限を超える ID は再読み込みで消えるため記事検証で拒否する
const slugPattern = SLUG_PATTERN;

export const hackStepSchema = z.strictObject({
  id: z.string().regex(slugPattern),
  title: text,
  detail: text,
});

export const hackFrontmatterSchema = z.strictObject({
  slug: z.string().regex(slugPattern),
  title: text,
  summary: text,
  category: z.enum(CATEGORY_IDS),
  tags: z.array(text).min(1),
  durationMinutes: z.number().int().positive(),
  difficulty: z.enum(DIFFICULTY_IDS),
  featured: z.boolean(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tools: z.array(text).min(1),
  steps: z.array(hackStepSchema).min(2).max(5),
  caution: text,
});

export type HackStep = z.infer<typeof hackStepSchema>;
export type HackFrontmatter = z.infer<typeof hackFrontmatterSchema>;

export interface Hack extends HackFrontmatter {
  html: string;
}

/** 一覧・検索・マイ手帖に渡す軽量データ */
export interface HackSummary {
  slug: string;
  title: string;
  summary: string;
  category: CategoryId;
  tags: string[];
  durationMinutes: number;
  difficulty: Difficulty;
  featured: boolean;
  publishedAt: string;
  tools: string[];
  stepIds: string[];
}
