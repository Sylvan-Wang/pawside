/**
 * 训练指南之间的「相关阅读」：每篇文章正文末尾手选 2–3 篇真正相关的，
 * 给读者下一步，也让搜索引擎看清文章之间的关系（不只靠页面底部的全部列表）。
 *
 * tests/site/guide-links.test.ts 检查：每篇已上线指南至少 2 条、都指向存在的指南、不指向自己、不重复。
 * 新文章：在这里加一行，并顺手把它补进 1–2 篇老文章的列表里。
 * 还没上线的文章（例如 PR 里的）也可以先写一行，测试只检查 GUIDES 里已有的文章。
 */
export const GUIDE_RELATED: Record<string, string[]> = {
  'push-pull-legs-for-beginners': ['three-day-vs-four-day-split', 'how-to-choose-weight', 'how-long-should-a-workout-be'],
  'set-types-explained': ['how-to-choose-weight', 'rest-between-sets', 'how-to-tell-if-you-are-progressing'],
  'how-to-choose-weight': ['set-types-explained', 'how-to-tell-if-you-are-progressing', 'first-time-on-a-machine'],
  'sore-muscles-can-i-train': ['how-to-warm-up', 'coming-back-after-a-break', 'bad-sleep-should-i-train'],
  'how-to-start-at-the-gym': ['push-pull-legs-for-beginners', 'how-to-choose-weight', 'first-time-on-a-machine'],
  'how-to-tell-if-you-are-progressing': ['how-to-choose-weight', 'set-types-explained', 'sore-muscles-can-i-train'],
  'how-long-should-a-workout-be': ['three-day-vs-four-day-split', 'cardio-and-strength-training', 'rest-between-sets'],
  'three-day-vs-four-day-split': ['push-pull-legs-for-beginners', 'how-long-should-a-workout-be', 'sore-muscles-can-i-train'],
  'how-to-warm-up': ['set-types-explained', 'how-to-start-at-the-gym', 'cardio-and-strength-training'],
  'cardio-and-strength-training': ['how-long-should-a-workout-be', 'how-to-warm-up', 'three-day-vs-four-day-split'],
  'coming-back-after-a-break': ['how-to-choose-weight', 'sore-muscles-can-i-train', 'bad-sleep-should-i-train'],
  'rest-between-sets': ['set-types-explained', 'how-long-should-a-workout-be', 'how-to-choose-weight'],
  'first-time-on-a-machine': ['how-to-choose-weight', 'how-to-start-at-the-gym', 'how-to-warm-up'],
  'bad-sleep-should-i-train': ['coming-back-after-a-break', 'how-long-should-a-workout-be', 'sore-muscles-can-i-train'],
}

/** 某篇指南的相关文章 slug，只返回已上线（existing 里有）的。 */
export function relatedSlugs(slug: string, existing: readonly string[]): string[] {
  return (GUIDE_RELATED[slug] ?? []).filter((s) => s !== slug && existing.includes(s))
}
