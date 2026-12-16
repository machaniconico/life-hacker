'use client';

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { createProgressStore } from '@/lib/progress-store';
import {
  EMPTY_PROGRESS,
  resetStepChecks,
  setStepCheck,
  toggleBookmark,
  toggleCompleted,
  type UserProgressState,
} from '@/lib/storage';

interface UserProgressContextValue {
  state: UserProgressState;
  /** localStorage を読み込んだ後に true。SSR とハイドレーション中は false。 */
  hydrated: boolean;
  saveFailed: boolean;
  /** 保存内容を読み込めていない場合 true。表示中の記録は空で、実際の記録と異なる */
  readFailed: boolean;
  toggleBookmark(slug: string): void;
  toggleCompleted(slug: string): void;
  setStepCheck(slug: string, stepId: string, checked: boolean): void;
  resetStepChecks(slug: string): void;
  replaceAll(state: UserProgressState): void;
  clearAll(): void;
}

const UserProgressContext = createContext<UserProgressContextValue | null>(null);

const noopSubscribe = () => () => {};

export function UserProgressProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createProgressStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const saveFailed = useSyncExternalStore(store.subscribe, store.getSaveFailed, () => false);
  const readFailed = useSyncExternalStore(store.subscribe, store.getReadFailed, () => false);
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const actions = useMemo(
    () => ({
      toggleBookmark: (slug: string) => store.update((s) => toggleBookmark(s, slug)),
      toggleCompleted: (slug: string) => store.update((s) => toggleCompleted(s, slug)),
      setStepCheck: (slug: string, stepId: string, checked: boolean) =>
        store.update((s) => setStepCheck(s, slug, stepId, checked)),
      resetStepChecks: (slug: string) => store.update((s) => resetStepChecks(s, slug)),
      replaceAll: (next: UserProgressState) => store.replace(next),
      clearAll: () => store.replace(EMPTY_PROGRESS),
    }),
    [store],
  );

  const value = useMemo(
    () => ({ state, hydrated, saveFailed, readFailed, ...actions }),
    [state, hydrated, saveFailed, readFailed, actions],
  );

  return <UserProgressContext value={value}>{children}</UserProgressContext>;
}

export function useUserProgress(): UserProgressContextValue {
  const context = useContext(UserProgressContext);
  if (!context) throw new Error('useUserProgress は UserProgressProvider の内側で使ってください');
  return context;
}
