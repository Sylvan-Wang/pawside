import { describe, expect, it } from 'vitest'
import { PLANNER_TOTAL_BUDGET_MS, runPlanner, type PlannerCall } from '../../lib/coach-chat/planner'
import type { OpenAIResult } from '../../lib/ai-client'
import type { RawPlan } from '../../lib/coach-chat/schemas'
import { rawPlan } from './helpers'

const PLAN = rawPlan([], { reply: '好的' })
const ok = (): OpenAIResult<RawPlan> => ({ ok: true, data: PLAN, provider: 'openai', model: 'm' })
const fail = (reason: 'timeout' | 'upstream_error' | 'invalid_response' | 'rate_limited', httpStatus?: number): OpenAIResult<RawPlan> =>
  ({ ok: false, reason, provider: 'openai', model: 'm', httpStatus, detail: reason === 'timeout' ? 'timeout' : undefined } as OpenAIResult<RawPlan>)

/** A scripted planner call on a fake clock: each step says how long it "takes" and what it returns. */
function script(steps: Array<{ takes: number; result: OpenAIResult<RawPlan> }>) {
  let clock = 0
  const timeouts: number[] = []
  const call: PlannerCall = async (timeoutMs) => {
    const step = steps[timeouts.length]
    if (!step) throw new Error('unexpected extra call')
    timeouts.push(timeoutMs)
    clock += Math.min(step.takes, timeoutMs)
    return step.result
  }
  return { call, now: () => clock, timeouts }
}

describe('planner retry policy', () => {
  it('first call ok: one call only', async () => {
    const s = script([{ takes: 3_000, result: ok() }])
    const r = await runPlanner(s.call, s.now)
    expect(r.ok).toBe(true)
    expect(s.timeouts).toEqual([15_000])
  })

  it('timeout: retries once with the time left in the budget, and can succeed', async () => {
    const s = script([{ takes: 15_000, result: fail('timeout') }, { takes: 4_000, result: ok() }])
    const r = await runPlanner(s.call, s.now)
    expect(r.ok).toBe(true)
    expect(s.timeouts).toEqual([15_000, PLANNER_TOTAL_BUDGET_MS - 15_000])
    expect(r.latencyMs).toBeLessThanOrEqual(PLANNER_TOTAL_BUDGET_MS)
  })

  it('timeout twice: stops after two calls, total stays within budget, detail says attempts_2', async () => {
    const s = script([{ takes: 15_000, result: fail('timeout') }, { takes: 99_000, result: fail('timeout') }])
    const r = await runPlanner(s.call, s.now)
    expect(r.ok).toBe(false)
    expect(s.timeouts).toHaveLength(2)
    expect(r.latencyMs).toBeLessThanOrEqual(PLANNER_TOTAL_BUDGET_MS)
    if (!r.ok) {
      expect(r.reason).toBe('timeout')
      expect(r.detail).toBe('timeout attempts_2')
    }
  })

  it('timeout with too little budget left: no retry', async () => {
    // the first call overran its 15 s timeout (e.g. slow connect before the abort fired)
    let clock = 0
    let calls = 0
    const r = await runPlanner(async () => { calls += 1; clock += 20_000; return fail('timeout') }, () => clock)
    expect(r.ok).toBe(false)
    expect(calls).toBe(1)
    if (!r.ok) expect(r.detail).toBe('timeout attempts_1')
  })

  it('fast upstream error still retries once (unchanged behaviour)', async () => {
    const s = script([{ takes: 1_000, result: fail('upstream_error', 500) }, { takes: 2_000, result: ok() }])
    const r = await runPlanner(s.call, s.now)
    expect(r.ok).toBe(true)
    expect(s.timeouts).toEqual([15_000, 15_000])
  })

  it('client errors and rate limits are not retried', async () => {
    for (const result of [fail('upstream_error', 400), fail('rate_limited', 429)]) {
      const s = script([{ takes: 500, result }])
      const r = await runPlanner(s.call, s.now)
      expect(r.ok).toBe(false)
      expect(s.timeouts).toHaveLength(1)
    }
  })
})
