# 暮らしの知恵帖 (Kurashi no Chie)

手順チェックリスト付きのライフハック辞典。Next.js (App Router) の静的出力サイトです。

## コマンド

| 目的 | コマンド |
|---|---|
| 依存の導入 | `pnpm install` |
| 開発サーバー | `pnpm dev` |
| 型検査 | `pnpm tsc --noEmit` |
| Lint | `pnpm lint` |
| テスト | `pnpm test` |
| 静的出力 (`out/`) | `pnpm build` |

`next/font/google` を使うため、ビルドには Google Fonts へのネットワーク接続が必要です。

## 記事を追加する

`content/hacks/<slug>.md` を作ります。frontmatter の定義は `src/types/hack.ts` の
`hackFrontmatterSchema` で、違反があるとビルドが失敗します。ファイル名と `slug` は一致させ、
`publishedAt` は引用符で囲んでください。`src/lib/hacks.test.ts` では全65本の総数と
カテゴリ別の本数を検査します。記事を追加したら、両方の期待値を更新してください。

公開後は `slug` と `steps[].id` を変えないでください。利用者の記録がこの値を参照しています。

## 保存データ

`localStorage` の `kurashi-chie:progress:v1` に保存します。サーバーへは送信しません。
