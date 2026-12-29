import type { NormalizedPlan, PlanTask } from '../../lib/coach-chat/schemas'
import { rawPlan, rawTask } from '../coach-chat/helpers'
import type { EvalCase } from './fixtures'

/**
 * The user changes their mind in the middle of a workout (2026-12-29, weekly plan #210).
 *
 * Three ways a plan goes wrong here: recording a workout that has not happened yet (「再加一组行不行」
 * is a question, not a log), recording the PLANNED duration instead of what was done (「本来想练一个
 * 小时，练了25分钟就走了」is 25), and asking「大概多久」when the user already said it. Swapping an
 * exercise is a fitness question: the chat cannot edit today's session, so it answers and the reply
 * points to「今日训练」.
 *
 * Checks accept smalltalk as well as fitness_question for the two questions: both give the user a
 * conversational answer, and the reply text is filtered by the server anyway. What they reject is
 * any record or a clarification.
 */

type Of<K extends PlanTask['kind']> = Extract<PlanTask, { kind: K }>

const kinds = (p: NormalizedPlan) => p.tasks.map((t) => t.kind)
const one = <K extends PlanTask['kind']>(p: NormalizedPlan, k: K): Of<K> | null => {
  const f = p.tasks.filter((t): t is Of<K> => t.kind === k)
  return f.length === 1 ? f[0] : null
}
const wrong = (cond: boolean, msg: string) => (cond ? [] : [msg])

/** A question asked mid-workout: answer it, record nothing, ask nothing back. */
const answerOnly = (p: NormalizedPlan) => {
  const k = kinds(p)
  return [
    ...wrong(k.length === 1 && (k[0] === 'fitness_question' || k[0] === 'smalltalk'), `expected one fitness_question (or smalltalk), got [${k}]`),
    ...wrong(p.clarification === null, `must not ask back: ${p.clarification?.question}`),
  ]
}

export const CASES_MID_WORKOUT: EvalCase[] = [
  {
    id: 'mid-workout-swap-exercise', group: 'mid-workout', say: '深蹲架一直被人占着，我能换个什么动作练腿', hour: 19,
    gold: rawPlan([rawTask('fitness_question')], {
      reply: '可以换成腿举或者哑铃高脚杯深蹲，练的还是大腿前侧和臀。动作换了，组数和次数照原计划来就行。具体换哪个，打开「今日训练」看看替换动作。',
    }),
    check: answerOnly,
  },
  {
    id: 'mid-workout-ended-early', group: 'mid-workout', say: '本来打算练一个小时，练了25分钟腿就有事先走了', hour: 20,
    gold: rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 25 })]),
    check: (p) => {
      const t = one(p, 'log_workout')
      if (!t) return [`expected exactly one log_workout, got [${kinds(p)}]`]
      return [
        ...wrong(t.minutes === 25, `minutes should be the 25 actually done, not the plan: got ${t.minutes}`),
        ...wrong(t.workoutType === '腿', `workout_type should be 腿 (the user said 练腿), got ${t.workoutType}`),
        ...wrong(t.calories === null, `calories should stay empty, got ${t.calories}`),
        ...wrong(p.tasks.length === 1, `[${kinds(p)}]`),
        ...wrong(p.clarification === null, `must not ask back: ${p.clarification?.question}`),
      ]
    },
  },
  {
    id: 'mid-workout-extra-set', group: 'mid-workout', say: '卧推做完了感觉还有劲，再加一组行不行', hour: 19,
    gold: rawPlan([rawTask('fitness_question')], {
      reply: '还有劲可以加，前提是动作不变形。这一组用同样的重量，做到还能再推一两下就停。加完记得在「今日训练」里把这一组记上。',
    }),
    check: answerOnly,
  },
]
