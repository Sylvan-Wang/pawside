// 设置 → 训练方法（/settings/method）英文模式下的显示名。只是显示映射，不改方法内容：
// 数据库里的方法名、简介、训练日名和 lib/method-display.ts 原样保留；英文查不到就显示中文原文，
// 新导入的方法不用改代码也能显示。
import type { Locale } from './index'

/** 按方法 key 的英文短名（对应 lib/method-display.ts 的中文短名，没有短名的用数据库全名）。 */
const SHORT_NAME_EN: Record<string, string> = {
  ksw_tcy_three_split_2026: '3-way split',
  four_split_2026: '4-way split',
  home_bodyweight_five_2026: 'Home strength · bodyweight',
  home_dumbbell_five_2026: 'Home strength · dumbbells',
}

/** 按方法 key 的英文简介，逐句对应中文简介，不加新说法。 */
const DESCRIPTION_EN: Record<string, string> = {
  ksw_tcy_three_split_2026: 'Push → Pull → Legs, rotating across three training days.',
  four_split_2026: 'Four training days: Chest → Back → Legs → Shoulders, plus an optional abs day. Fit cardio and rest days in yourself (we suggest a rest day every 2–3 training days).',
  home_bodyweight_five_2026: 'Home training with no equipment at all: glutes and legs, upper body, cardio and core, rotating across five training days. Five days is the suggested order, not a weekly quota; a missed day is never owed. Each session has a 3–5 minute warm-up and a 2–4 minute cool-down.',
  home_dumbbell_five_2026: 'All you need is a pair of dumbbells: glutes and legs, upper body, cardio and core, rotating across five training days. Five days is the suggested order, not a weekly quota; a missed day is never owed. Each session has a 3–5 minute warm-up and a 2–4 minute cool-down.',
}

/** 训练日（method_splits.key）的英文名。 */
const DAY_EN: Record<string, string> = {
  push: 'Push',
  pull: 'Pull',
  legs: 'Legs',
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  core: 'Abs',
  cardio: 'Cardio',
  glute_leg_base: 'Glutes & legs: base',
  upper_base: 'Upper body: base',
  comfort_cardio: 'Easy cardio',
  glute_leg_extra: 'Glutes & legs: extra',
  upper_core: 'Upper body & core',
}

/** 器械要求（methods.required_equipment），中文见 lib/method-availability.ts。 */
const EQUIPMENT_EN: Record<string, string> = {
  home_bodyweight: 'no equipment',
  basic_equipment: 'dumbbells or other basic equipment',
  full_gym: 'gym equipment',
}

export function methodLibraryName(key: string | null | undefined, zhName: string, locale: Locale): string {
  if (locale !== 'en' || !key) return zhName
  return SHORT_NAME_EN[key] ?? zhName
}

export function methodLibraryDescription(key: string | null | undefined, zhDescription: string | null, locale: Locale): string | null {
  if (locale !== 'en' || !key || !zhDescription) return zhDescription
  return DESCRIPTION_EN[key] ?? zhDescription
}

export function methodDayName(dayKey: string, zhName: string, locale: Locale): string {
  if (locale !== 'en') return zhName
  return DAY_EN[dayKey] ?? zhName
}

/** 英文的器械要求；查不到返回 null，调用方显示中文原文。 */
export function methodEquipmentLabelEn(level: string | null | undefined): string | null {
  return level ? EQUIPMENT_EN[level] ?? null : null
}
