// 「今天不在健身房」（#122 方案 A，见 docs/product/two-equipment-sets.md）。
//
// 开关 NEXT_PUBLIC_AWAY_FROM_GYM，默认关。打开后今日训练页多一个次要按钮：
// 点了以后今天的处方收起（不删、不跳过、不改轮转），直接去自由训练，类型预选当天部位。
// 只在本机按日期记一笔，不写库、不改方法进度、不给在家动作建议（那属于训练方法内容）。
import { FREE_WORKOUT_TYPES, type FreeWorkoutTypeKey } from './free-workout-types'

export function isAwayFromGymEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_AWAY_FROM_GYM): boolean {
  return flag === '1' || flag === 'true'
}

export const AWAY_FROM_GYM_STORAGE_KEY = 'pawside.awayFromGym'

// 训练日 key → 自由训练类型。推 = 胸 + 肩，自由训练只能选一个，取第一个；
// 没把握的（臀腿 / 上肢基础、有氧以外的混合日）给最接近的，用户在记录页随时能改。
const SPLIT_TO_FREE_TYPE: Record<string, FreeWorkoutTypeKey> = {
  push: 'chest',
  pull: 'back',
  legs: 'legs',
  chest: 'chest',
  back: 'back',
  shoulders: 'shoulders',
  core: 'other',
  glute_leg_base: 'legs',
  glute_leg_extra: 'legs',
  upper_base: 'other',
  upper_core: 'other',
  comfort_cardio: 'cardio',
  // 线上 method_splits 里有一个训练日 key 就叫 cardio（12-29 开关前检查发现漏了）。
  cardio: 'cardio',
}

/** 当天训练日对应的自由训练类型 key；不认识的 key 返回 null（记录页不预选）。 */
export function freeTypeForSplit(splitKey: string | null | undefined): FreeWorkoutTypeKey | null {
  if (!splitKey) return null
  return SPLIT_TO_FREE_TYPE[splitKey] ?? null
}

/** 记录页 `?type=` 参数 → 存库用的类型原值；只认 FREE_WORKOUT_TYPES 里的 key。 */
export function freeTypeValueFromParam(param: string | null | undefined): string | null {
  if (!param) return null
  return FREE_WORKOUT_TYPES.find((option) => option.key === param)?.value ?? null
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** 今天是否已点过「不在健身房」。存的是日期，过了今天自动失效。 */
export function isAwayOn(storage: StorageLike | null | undefined, date: string): boolean {
  if (!storage) return false
  try {
    return storage.getItem(AWAY_FROM_GYM_STORAGE_KEY) === date
  } catch {
    return false
  }
}

export function markAway(storage: StorageLike | null | undefined, date: string): void {
  if (!storage) return
  try {
    storage.setItem(AWAY_FROM_GYM_STORAGE_KEY, date)
  } catch {
    // 隐身模式等存不了就算了：只是少一次收起，记录照常。
  }
}

export function clearAway(storage: StorageLike | null | undefined): void {
  if (!storage) return
  try {
    storage.removeItem(AWAY_FROM_GYM_STORAGE_KEY)
  } catch {
    // 同上
  }
}

/** 记录页链接。 */
export function awayWorkoutHref(splitKey: string | null | undefined): string {
  const type = freeTypeForSplit(splitKey)
  return type ? `/workout?type=${type}&from=away` : '/workout?from=away'
}
