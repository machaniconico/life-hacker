/** ボタン類の共通クラス。角丸は rounded-sm に統一する。 */
const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border px-4 text-sm font-medium transition-colors duration-200 cursor-pointer disabled:cursor-default disabled:opacity-50';

export const buttonPrimary = `${base} border-accent bg-accent text-white hover:bg-ink hover:border-ink`;
export const buttonSecondary = `${base} border-muted bg-card text-ink hover:border-accent hover:text-accent`;
export const buttonDanger = `${base} border-danger/50 bg-card text-danger hover:border-danger hover:bg-danger/5`;
export const buttonPressed = `${base} border-accent bg-accent text-white hover:bg-ink hover:border-ink`;
export const field = 'min-h-11 w-full rounded-sm border border-muted bg-card px-3 text-base text-ink';
export const textLink =
  'inline-flex min-h-11 min-w-11 items-center gap-1 text-sm font-medium text-accent underline underline-offset-4 hover:text-ink';
export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
