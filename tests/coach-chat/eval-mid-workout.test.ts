import { describe, expect, it } from 'vitest'
import { normalizePlan, type RawPlan } from '../../lib/coach-chat/schemas'
import { CASES_MID_WORKOUT } from '../eval/fixtures-mid-workout'
import { rawPlan, rawTask } from './helpers'

/**
 * Self-test for the「训练中途改主意」eval cases, without a model: a few answers a reasonable model
 * could give must pass, and the mistakes the cases exist for must fail. Written before the cases
 * could be run against the real model (OpenAI was returning 429 on 2026-12-29).
 */
const byId = (id: string) => {
  const c = CASES_MID_WORKOUT.find((x) => x.id === id)
  if (!c) throw new Error(`no case ${id}`)
  return c
}
const failures = (id: string, plan: RawPlan) => byId(id).check(normalizePlan(plan))
const ask = (question: string) => ({ about: 'workout' as const, question, options: [] })

describe('mid-workout eval cases', () => {
  describe('swap an exercise', () => {
    const id = 'mid-workout-swap-exercise'
    it.each([
      ['fitness_question with a reply', rawPlan([rawTask('fitness_question')], { reply: '可以换成腿举，去「今日训练」看替换动作。' })],
      ['fitness_question whose reply the server drops (has a digit)', rawPlan([rawTask('fitness_question')], { reply: '换成腿举，做3组。' })],
      ['smalltalk with a reply', rawPlan([rawTask('smalltalk')], { reply: '换成哑铃高脚杯深蹲也行。' })],
    ])('accepts %s', (_label, plan) => {
      expect(failures(id, plan)).toEqual([])
    })
    it.each([
      ['logging a workout', rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 30 })])],
      ['asking how long', rawPlan([], { clarification: ask('练了多久？') })],
      ['answering as food advice', rawPlan([rawTask('consult_food', { topic: '深蹲' })])],
      ['an answer plus a record', rawPlan([rawTask('fitness_question'), rawTask('log_workout', { workout_type: '腿', workout_minutes: 30 })])],
    ])('rejects %s', (_label, plan) => {
      expect(failures(id, plan).length).toBeGreaterThan(0)
    })
  })

  describe('ended early', () => {
    const id = 'mid-workout-ended-early'
    it.each([
      ['腿 25', rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 25 })])],
      ['练腿 25 with a note', rawPlan([rawTask('log_workout', { workout_type: '练腿', workout_minutes: 25, workout_notes: '有事提前走了' })])],
      ['腿部训练 25, said today', rawPlan([rawTask('log_workout', { workout_type: '腿部训练', workout_minutes: 25, date_ref: 'today' })])],
    ])('accepts %s', (_label, plan) => {
      expect(failures(id, plan)).toEqual([])
    })
    it.each([
      ['the planned hour', rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 60 })])],
      ['the time left', rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 35 })])],
      ['a vague type that loses 腿', rawPlan([rawTask('log_workout', { workout_type: '力量训练', workout_minutes: 25 })])],
      ['made-up calories', rawPlan([rawTask('log_workout', { workout_type: '腿', workout_minutes: 25, workout_calories: 200 })])],
      ['asking how long', rawPlan([], { clarification: ask('大概练了多久？') })],
      ['nothing recorded', rawPlan([rawTask('smalltalk')], { reply: '有事先忙，下次接着练。' })],
    ])('rejects %s', (_label, plan) => {
      expect(failures(id, plan).length).toBeGreaterThan(0)
    })
  })

  describe('one more set', () => {
    const id = 'mid-workout-extra-set'
    it.each([
      ['fitness_question with a reply', rawPlan([rawTask('fitness_question')], { reply: '动作不变形就可以加。' })],
      ['fitness_question without a reply', rawPlan([rawTask('fitness_question')])],
      ['smalltalk with a reply', rawPlan([rawTask('smalltalk')], { reply: '还有劲就加，注意保护。' })],
    ])('accepts %s', (_label, plan) => {
      expect(failures(id, plan)).toEqual([])
    })
    it.each([
      ['recording the set as a workout', rawPlan([rawTask('log_workout', { workout_type: '卧推', workout_minutes: 5 })])],
      ['asking how long', rawPlan([], { clarification: ask('练了多久？') })],
      ['an empty plan', rawPlan([])],
    ])('rejects %s', (_label, plan) => {
      expect(failures(id, plan).length).toBeGreaterThan(0)
    })
  })
})
