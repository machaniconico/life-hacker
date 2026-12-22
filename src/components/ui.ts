/** ボタン類の共通クラス。角丸は rounded-sm に統一する。 */
const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border px-4 text-sm font-medium transition-[color,background-color,border-color,box-shadow,translate,scale] duration-200 ease-magazine cursor-pointer active:scale-[0.98] disabled:cursor-default disabled:opacity-50 disabled:active:scale-100';

export const buttonPrimary = `${base} border-accent bg-accent text-white shadow-card hover:bg-ink hover:border-ink hover:shadow-lift`;
export const buttonSecondary = `${base} border-muted bg-card text-ink hover:border-accent hover:text-accent`;
export const buttonDanger = `${base} border-danger/50 bg-card text-danger hover:border-danger hover:bg-danger/5`;
export const buttonPressed = `${base} border-accent bg-accent text-white hover:bg-ink hover:border-ink`;
export const field = 'min-h-11 w-full rounded-sm border border-muted bg-card px-3 text-base text-ink';
export const textLink =
  'inline-flex min-h-11 min-w-11 items-center gap-1 text-sm font-medium text-accent underline decoration-1 underline-offset-4 hover:text-ink hover:decoration-2';
export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
