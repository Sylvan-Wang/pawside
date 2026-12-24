import type { NormalizedPlan, PlanTask } from '../../lib/coach-chat/schemas'
import { rawItem, rawPlan, rawTask } from '../coach-chat/helpers'
import type { EvalCase } from './fixtures'

/**
 * The user gave a number; the plan must keep THAT number (2026-12-24, signal #135).
 *
 * Competitors' reviews: "I specifically tell the calorie of a piece of bread… it completely
 * disregards what I said and comes up with its own values." These cases pin the numbers a user can
 * give us (grams, counts, workout calories, a correction after our own estimate, English units) and
 * fail when the model swaps in a "typical" value, rounds, or second-guesses an unusual amount.
 *
 * The weight cases also require the weight to come from the user (`user_grams`), not from a model
 * estimate: a model estimate loses to the portion template later (lib/coach-chat/meal.ts
 * chooseWeight), so「一小碗，我称了100克」recorded as 1 碗 + estimate 100 would silently become a
 * standard bowl on the card.
 */

const D1 = '3f2b8c1e-0a4d-4f5e-9a7b-1c2d3e4f5a6b'
type Of<K extends PlanTask['kind']> = Extract<PlanTask, { kind: K }>
type Item = Of<'log_meal'>['items'][number]

const kinds = (p: NormalizedPlan) => p.tasks.map((t) => t.kind)
const one = <K extends PlanTask['kind']>(p: NormalizedPlan, k: K): Of<K> | null => {
  const f = p.tasks.filter((t): t is Of<K> => t.kind === k)
  return f.length === 1 ? f[0] : null
}
const wrong = (cond: boolean, msg: string) => (cond ? [] : [msg])
const find = (items: Item[], name: RegExp) => items.find((i) => name.test(i.name))
/** The weight the user said, taken as said (not a model estimate a template could override). */
const userGrams = (i: Item | undefined, grams: number, label: string) =>
  wrong(i?.grams === grams && i.gramsBasis === 'user_grams', `${label} should be ${grams} g from the user, got ${i?.grams} (${i?.gramsBasis})`)
const meal = (p: NormalizedPlan, f: (t: Of<'log_meal'>) => string[]) => {
  const t = one(p, 'log_meal')
  return t ? f(t) : [`expected exactly one log_meal, got [${kinds(p)}]`]
}

export const CASES_USER_NUMBERS: EvalCase[] = [
  {
    id: 'user-number-weighed-bowl', group: 'user-number', say: '中午一小碗米饭，我称了是100克', hour: 13,
    gold: rawPlan([rawTask('log_meal', { meal_type: 'lunch', items: [rawItem('米饭', { amount_value: 100, amount_unit: '克', estimate_basis: 'user_stated' })] })]),
    check: (p) => meal(p, (t) => [
      ...userGrams(find(t.items, /米饭|饭/), 100, '米饭'),
      ...wrong(t.items.length === 1, `${t.items.length} items: [${t.items.map((i) => i.name)}]`),
    ]),
  },
  {
    id: 'user-number-many-eggs', group: 'user-number', say: '早饭吃了6个水煮蛋', hour: 8,
    gold: rawPlan([rawTask('log_meal', { meal_type: 'breakfast', items: [rawItem('水煮蛋', { amount_value: 6, amount_unit: '个', grams_estimate: 300, estimate_basis: 'model_estimate' })] })]),
    check: (p) => meal(p, (t) => {
      const egg = find(t.items, /蛋/)
      return [
        ...wrong(egg?.amountValue === 6 && egg.amountUnit === '个', `eggs should stay 6 个, got ${egg?.amountValue} ${egg?.amountUnit}`),
        ...wrong(t.items.length === 1, `${t.items.length} items`),
        ...wrong(p.clarification === null, 'must not question an amount the user gave'),
      ]
    }),
  },
  {
    id: 'user-number-watch-calories', group: 'user-number', say: '跑了20分钟，手表说消耗了400大卡', hour: 19,
    gold: rawPlan([rawTask('log_workout', { workout_type: '跑步', workout_minutes: 20, workout_calories: 400 })]),
    check: (p) => {
      const t = one(p, 'log_workout')
      return t
        ? [...wrong(t.minutes === 20, `minutes ${t.minutes}`), ...wrong(t.calories === 400, `calories should be the watch's 400, got ${t.calories}`)]
        : [`got [${kinds(p)}]`]
    },
  },
  {
    id: 'user-number-correct-estimate', group: 'user-number', say: '黄焖鸡我那份没那么多，其实就300克', hour: 13,
    openDrafts: [{ id: D1, kind: 'meal', summary: '午餐：黄焖鸡米饭 1份（估算 450g）' }],
    gold: rawPlan([rawTask('edit_meal', { draft_ref: D1, edits: [{ action: 'set_grams', target_item: '黄焖鸡米饭', factor: null, grams: 300, new_name: null }] })]),
    check: (p) => {
      const t = one(p, 'edit_meal')
      if (!t) return [`got [${kinds(p)}]`]
      const e = t.edits
      return [
        ...wrong(t.draftRef === D1, `draft_ref ${t.draftRef}`),
        ...wrong(e.length === 1 && e[0].action === 'set_grams' && e[0].grams === 300 && /黄焖鸡/.test(e[0].targetItem ?? ''), `must set 黄焖鸡 to 300 g: ${JSON.stringify(e)}`),
      ]
    },
  },
  {
    id: 'user-number-english-grams', group: 'user-number', say: 'dinner was 2 eggs and 150g chicken breast', hour: 20,
    gold: rawPlan([rawTask('log_meal', { meal_type: 'dinner', items: [
      rawItem('eggs', { amount_value: 2, amount_unit: '个', grams_estimate: 100, estimate_basis: 'model_estimate' }),
      rawItem('chicken breast', { amount_value: 150, amount_unit: 'g', estimate_basis: 'user_stated' })] })]),
    check: (p) => meal(p, (t) => {
      const egg = find(t.items, /egg|蛋/i)
      return [
        ...wrong(t.mealType === 'dinner', `meal_type ${t.mealType}`),
        ...wrong(egg?.amountValue === 2, `eggs should stay 2, got ${egg?.amountValue}`),
        ...userGrams(find(t.items, /chicken|鸡/i), 150, 'chicken breast'),
        ...wrong(t.items.length === 2, `${t.items.length} items: [${t.items.map((i) => i.name)}]`),
      ]
    }),
  },
]
