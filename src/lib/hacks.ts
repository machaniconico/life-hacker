// サーバー(ビルド時)専用。クライアントコンポーネントから import しないこと。
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import rehypeSanitize from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { hackFrontmatterSchema, type Hack, type HackSummary } from '@/types/hack';

export const CONTENT_DIR = path.join(process.cwd(), 'content', 'hacks');

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSanitize)
  .use(rehypeStringify)
  .freeze();

export function markdownToHtml(markdown: string): string {
  return String(processor.processSync(markdown));
}

export function parseHack(fileName: string, source: string): Hack {
  const { data, content } = matter(source);
  const result = hackFrontmatterSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);
    throw new Error(`${fileName}: frontmatter が不正です (${issues.join(', ')})`);
  }
  const hack = result.data;
  if (`${hack.slug}.md` !== fileName) {
    throw new Error(`${fileName}: ファイル名と slug "${hack.slug}" が一致しません`);
  }
  if (new Set(hack.steps.map((s) => s.id)).size !== hack.steps.length) {
    throw new Error(`${fileName}: steps の id が重複しています`);
  }
  if (content.trim() === '') {
    throw new Error(`${fileName}: 本文が空です`);
  }
  return { ...hack, html: markdownToHtml(content) };
}

export function loadHacks(dir: string = CONTENT_DIR): Hack[] {
  const hacks = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => parseHack(name, fs.readFileSync(path.join(dir, name), 'utf8')));

  const seen = new Set<string>();
  for (const hack of hacks) {
    if (seen.has(hack.slug)) throw new Error(`slug が重複しています: ${hack.slug}`);
    seen.add(hack.slug);
  }
  return hacks;
}

let cache: Hack[] | null = null;

export function getAllHacks(): Hack[] {
  // 開発中は記事の編集を即時反映したいのでキャッシュしない
  if (process.env.NODE_ENV !== 'production') return loadHacks();
  cache ??= loadHacks();
  return cache;
}

export function getHackBySlug(slug: string): Hack | undefined {
  return getAllHacks().find((hack) => hack.slug === slug);
}

export function toSummary(hack: Hack): HackSummary {
  return {
    slug: hack.slug,
    title: hack.title,
    summary: hack.summary,
    category: hack.category,
    tags: hack.tags,
    durationMinutes: hack.durationMinutes,
    difficulty: hack.difficulty,
    featured: hack.featured,
    publishedAt: hack.publishedAt,
    tools: hack.tools,
    stepIds: hack.steps.map((step) => step.id),
  };
}

export function getHackSummaries(): HackSummary[] {
  return getAllHacks().map(toSummary);
}

/** 同カテゴリ(+3)と共通タグ(1件につき+2)で採点し、0点は除外する。 */
export function getRelatedHacks(
  slug: string,
  hacks: HackSummary[] = getHackSummaries(),
  limit = 3,
): HackSummary[] {
  const base = hacks.find((hack) => hack.slug === slug);
  if (!base) return [];
  const baseTags = new Set(base.tags);

  return hacks
    .filter((hack) => hack.slug !== slug)
    .map((hack) => ({
      hack,
      score:
        (hack.category === base.category ? 3 : 0) +
        hack.tags.filter((tag) => baseTags.has(tag)).length * 2,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.hack.slug.localeCompare(b.hack.slug))
    .slice(0, limit)
    .map(({ hack }) => hack);
}
