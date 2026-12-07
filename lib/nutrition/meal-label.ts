/** Canonical meal_type -> the word people read. Older rows may already hold the Chinese word; those pass through. */
const LABELS: Record<string, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
}

const LABELS_EN: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

/** Older rows store the Chinese word itself; map it back so English mode can still show English. */
const ZH_TO_KEY: Record<string, string> = Object.fromEntries(Object.entries(LABELS).map(([key, zh]) => [zh, key]))

export function mealTypeLabel(value: string, locale: 'zh' | 'en' = 'zh'): string {
  if (locale === 'en') {
    const key = LABELS_EN[value] ? value : ZH_TO_KEY[value]
    return key ? LABELS_EN[key] : value
  }
  return LABELS[value] ?? value
}
