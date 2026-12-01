// 训练方法页（/training/method）英文模式下的显示名。只是显示映射，不改方法内容：
// lib/method-catalog.ts 和数据库里的中文原样保留，英文模式下查不到就显示中文原文。
import type { Locale } from './index'
import { exerciseDisplayName } from './exercise-names'

/** 动作在方法里的角色：目录（lib/method-catalog.ts）的中文写法和数据库 method_role 的取值都在这里。 */
const ROLE_EN: Record<string, string> = {
  主项: 'Main lift',
  复合辅助: 'Compound accessory',
  较重辅助: 'Heavy accessory',
  孤立: 'Isolation',
  孤立辅助: 'Isolation accessory',
  功能单侧: 'Single-side',
  功能辅助: 'Functional accessory',
  复合功能: 'Compound functional',
  后侧链: 'Posterior chain',
  复合后侧链: 'Compound posterior chain',
  '技术 / 背阔优先': 'Technique / lats first',
  // 数据库 method_split_exercises.method_role
  primary: 'Main lift',
  secondary: 'Compound accessory',
  accessory: 'Accessory',
  isolation: 'Isolation',
  development: 'Development',
}

const ROLE_ZH: Record<string, string> = {
  primary: '主项',
  secondary: '复合辅助',
  accessory: '辅助',
  isolation: '孤立',
  development: '发展',
}

const SPLIT_EN: Record<string, string> = {
  推: 'Push',
  拉: 'Pull',
  腿: 'Legs',
  '胸 + 中束 + 三头': 'Chest + side delts + triceps',
  '背 + 后束 + 二头': 'Back + rear delts + biceps',
  下肢后侧链优先: 'Legs, posterior chain first',
}

export function methodRoleLabel(role: string, locale: Locale): string {
  if (locale === 'en') return ROLE_EN[role] ?? ROLE_ZH[role] ?? role
  return ROLE_ZH[role] ?? role
}

export function splitLabel(text: string, locale: Locale): string {
  return locale === 'en' ? SPLIT_EN[text] ?? text : text
}

/** 静态目录（lib/method-catalog.ts）里有两个动作名和数据库写法不同，先对到数据库名再查英文。 */
const CATALOG_TO_DB_NAME: Record<string, string> = {
  '仰卧臂屈伸（肩屈位）': '仰卧杠铃臂屈伸',
  '前蹲 / 颈前深蹲': '前蹲/颈前深蹲',
}

export function catalogExerciseName(name: string, locale: Locale): string {
  if (locale !== 'en') return name
  return exerciseDisplayName(CATALOG_TO_DB_NAME[name] ?? name, locale)
}
