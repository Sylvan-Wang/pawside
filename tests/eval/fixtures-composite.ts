import type { NormalizedPlan, PlanTask } from '../../lib/coach-chat/schemas'
import { rawItem, rawPlan, rawTask } from '../coach-chat/helpers'
import type { EvalCase } from './fixtures'

/**
 * Composite meals (v3.7, 2026-12-02). xxa's example: 「麻婆豆腐盖饭加了两勺豆瓣酱，配一杯蔬果汁」.
 *
 * What a correct plan does:
 *  - the rice bowl stays ONE mixed_dish item (no splitting into 米饭 / 豆腐 / 肉末);
 *  - sauce the user SAID they added is its own item, with the amount kept as said (2 勺), so its
 *    calories are not silently lost inside the dish;
 *  - the drink is its own item;
 *  - nothing the user did not say is invented (no 食用油 item, no sauce when none was mentioned);
 *  - no follow-up question: portions are estimated and flagged, never asked.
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
const find = (items: Item[], name: string) => items.find((i) => i.name.includes(name))
const invented = (items: Item[], said: string) =>
  items.filter((i) => /油|酱|盐|糖/.test(i.name) && !said.includes(i.name)).map((i) => `invented item ${i.name}`)
const notSplit = (items: Item[], dish: string, parts: string[]) => [
  ...wrong(!!find(items, dish), `missing ${dish} as one dish, got [${items.map((i) => i.name)}]`),
  ...parts.filter((x) => items.some((i) => i.name === x)).map((x) => `split ${dish} into ${x}`),
]

let n = 0
const id = () => `composite-${String(++n).padStart(2, '0')}`

interface Sauce { name: string; amount: number }
function composite(say: string, o: { dish: string; parts?: string[]; sauce?: Sauce; extra?: string[]; hour?: number }): EvalCase {
  const items = [
    rawItem(o.dish, { amount_value: 1, amount_unit: '份', grams_estimate: 450, estimate_basis: 'model_estimate', dish_kind: 'mixed_dish' }),
    ...(o.sauce ? [rawItem(o.sauce.name, { amount_value: o.sauce.amount, amount_unit: '勺', grams_estimate: 15 * o.sauce.amount, estimate_basis: 'model_estimate' })] : []),
    ...(o.extra ?? []).map((x) => rawItem(x, { amount_value: 1, amount_unit: '杯', grams_estimate: 300, estimate_basis: 'model_estimate', dish_kind: 'drink' })),
  ]
  return {
    id: id(), group: 'composite', say, hour: o.hour ?? 13,
    gold: rawPlan([rawTask('log_meal', { meal_type: 'lunch', items })]),
    check: (p) => {
      const t = one(p, 'log_meal')
      if (!t) return [`expected one log_meal, got [${kinds(p)}]`]
      const sauce = o.sauce ? find(t.items, o.sauce.name) : undefined
      return [
        ...notSplit(t.items, o.dish, o.parts ?? []),
        ...(o.sauce
          ? [
              ...wrong(!!sauce, `missing sauce ${o.sauce.name}, got [${t.items.map((i) => i.name)}]`),
              ...wrong(!sauce || sauce.amountValue === o.sauce.amount, `sauce amount ${sauce?.amountValue}, expected ${o.sauce.amount}`),
            ]
          : []),
        ...(o.extra ?? []).filter((x) => !find(t.items, x)).map((x) => `missing ${x}`),
        ...invented(t.items, say),
        ...wrong(p.clarification === null, `should not ask: ${p.clarification?.question}`),
        ...wrong(t.items.length === 1 + (o.sauce ? 1 : 0) + (o.extra?.length ?? 0), `item count ${t.items.length}: [${t.items.map((i) => i.name)}]`),
      ]
    },
  }
}

export const CASES_COMPOSITE: EvalCase[] = [
  composite('中午吃了一份麻婆豆腐盖饭，加了2勺豆瓣酱，还喝了一杯蔬果汁', {
    dish: '麻婆豆腐', parts: ['米饭', '豆腐'], sauce: { name: '豆瓣酱', amount: 2 }, extra: ['蔬果汁'],
  }),
  composite('午饭麻婆豆腐盖饭 自己又加了两勺豆瓣酱 配了杯蔬果汁', {
    dish: '麻婆豆腐', parts: ['米饭', '豆腐'], sauce: { name: '豆瓣酱', amount: 2 }, extra: ['蔬果汁'],
  }),
  composite('中午牛肉面，多加了一勺辣椒油', { dish: '牛肉面', parts: ['面条', '牛肉'], sauce: { name: '辣椒油', amount: 1 } }),
  composite('中午吃了份麻婆豆腐盖饭', { dish: '麻婆豆腐', parts: ['米饭', '豆腐'] }),
  {
    id: id(), group: 'composite', say: '刚才那个盖饭我还加了两勺豆瓣酱', hour: 13,
    openDrafts: [{ id: D1, kind: 'meal', summary: '午餐：麻婆豆腐盖饭、蔬果汁' }],
    gold: rawPlan([rawTask('edit_meal', { draft_ref: D1, meal_type: 'lunch', items: [
      rawItem('豆瓣酱', { amount_value: 2, amount_unit: '勺', grams_estimate: 30, estimate_basis: 'model_estimate' })] })]),
    check: (p) => {
      const t = one(p, 'edit_meal')
      if (!t) return [`expected edit_meal adding the sauce, got [${kinds(p)}]`]
      const sauce = find(t.items, '豆瓣酱')
      return [
        ...wrong(t.draftRef === D1, `draft_ref ${t.draftRef}`),
        ...wrong(!!sauce, `missing 豆瓣酱 in added items, got [${t.items.map((i) => i.name)}]`),
        ...wrong(!sauce || sauce.amountValue === 2, `豆瓣酱 amount ${sauce?.amountValue}`),
      ]
    },
  },
]
