import { getStepChecks, type UserProgressState } from '@/lib/storage';
import { CATEGORY_IDS, type CategoryId, type HackSummary } from '@/types/hack';

export interface InProgressHack {
  hack: HackSummary;
  done: number;
}

export interface CategoryAchievement {
  category: CategoryId;
  done: number;
  total: number;
}

/** 存在する記事だけを対象に、保存データを画面表示用に集計する */
export function summarizeProgress(hacks: HackSummary[], state: UserProgressState) {
  const bookmarked = hacks.filter((hack) => state.bookmarks.includes(hack.slug));
  const completed = hacks.filter((hack) => state.completed.includes(hack.slug));
  const inProgress: InProgressHack[] = hacks.flatMap((hack) => {
    if (state.completed.includes(hack.slug)) return [];
    const checks = getStepChecks(state, hack.slug);
    const done = hack.stepIds.filter((id) => checks.includes(id)).length;
    return done > 0 ? [{ hack, done }] : [];
  });
  const achievements: CategoryAchievement[] = CATEGORY_IDS.map((category) => {
    const inCategory = hacks.filter((hack) => hack.category === category);
    return {
      category,
      total: inCategory.length,
      done: inCategory.filter((hack) => state.completed.includes(hack.slug)).length,
    };
  });
  return { bookmarked, completed, inProgress, achievements };
}
