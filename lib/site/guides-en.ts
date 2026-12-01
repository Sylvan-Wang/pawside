/**
 * English training guides (/en/guides). Rewrites of the Chinese guides in lib/site/guides.ts,
 * not translations: same training numbers, written for an English-speaking beginner.
 *
 * Same rules as the Chinese guides: numbers must match docs/coach/METHOD_RULES.md and
 * lib/method-catalog.ts; never name a method author; no promised results, no medical advice;
 * only mention what lib/site/features.ts marks `live`.
 *
 * The app's interface is Chinese today (English is behind a flag), so every guide says that
 * plainly instead of inviting readers to sign up as if the app were English.
 *
 * tests/site/site-copy.test.ts scans this file; tests/site/guides.test.ts checks the structure.
 */

import type { Guide } from './guides'

export interface EnglishGuide extends Guide {
  /** Slug of the Chinese guide this one rewrites (for hreflang). */
  zhSlug: string
}

export const EN_GUIDES: EnglishGuide[] = [
  {
    slug: 'how-to-start-at-the-gym',
    zhSlug: 'how-to-start-at-the-gym',
    title: 'New to the gym? Decide these 3 things before your first session',
    seoTitle: 'How to start at the gym as a beginner: 3 things to decide first',
    description:
      "Just got a gym membership and don't know where to start? Decide three things first: which plan you follow, which exercises you do today, and how hard each set should be.",
    lede: "Not knowing what to do is the main reason people pay for a gym and stop going. Settle these three things and the rest can wait.",
    published: '2026-12-01',
    updated: '2026-12-01',
    minutes: 4,
    body: [
      { type: 'p', text: "A lot of people who skip the gym aren't lazy. They just don't know what to do once they walk in. You stand by the machines, copy whoever is next to you, and leave unsure what you actually trained. Making every decision on the spot is tiring on its own. So make three of them before you go." },

      { type: 'h2', text: '1. Pick one plan and stop improvising' },
      { type: 'p', text: 'The easiest way to start is to pick an existing plan and rotate through its days in order. The most common one for beginners is push / pull / legs: push day (chest, shoulders, back of the arms), pull day (back, front of the arms) and leg day. Three days make one round.' },
      { type: 'p', text: "A plan answers \"what do I train today?\" for you. Last time was push, so this time is pull. No guessing based on mood, no half hour of videos before you leave the house." },
      { type: 'cat', pose: 'notes', caption: 'Last time was push? Today is pull.' },

      { type: 'h2', text: '2. Only worry about 4 or 5 exercises today' },
      { type: 'p', text: "On your first visit, don't try every machine. Four or five exercises is enough. Do the hardest, most important one first, while you still have the most energy." },
      { type: 'p', text: "Before each exercise, look at how it's done. On a machine you haven't used, do a few reps with the lightest setting to get a feel for it before adding weight." },

      { type: 'h2', text: '3. Know how hard each set should be' },
      { type: 'p', text: 'Beginners tend to make one of two mistakes: pushing every set until they can\'t move, so their form falls apart by the end; or keeping every set so easy that they feel nothing.' },
      { type: 'p', text: 'A simple check: when you finish a set, ask yourself how many more reps you could have done if you had to. For most sets, the answer should be 1 or 2. Only the last set, and only when your plan says so, goes close to failure. Warm-up sets should feel easy, so you save your energy for the real ones.' },

      { type: 'h2', text: 'How heavy should you go the first time?' },
      { type: 'p', text: "Lighter than you think. The goal of the first session isn't to lift a lot. It's to find a weight you can move with good form for every rep the set asks for. Whether the plates and dumbbells in your gym are marked in kg or lb doesn't matter: write down what you used, and next time start from there." },

      { type: 'h2', text: "Things you don't need to do first" },
      { type: 'list', items: [
        "You don't need to lose weight or \"get in shape\" before you start going.",
        "You don't need to memorize exercise names. Knowing today's exercises and how many sets of each is enough.",
        "You don't need to go a set number of times a week. If you only make it twice this week, do the next two days of your plan, and pick up from there next time.",
      ] },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, you pick a plan (a 3-day or 4-day split) and every time you open it, today's session is ready: the exercises, whether each set is a warm-up or a working set, and the target reps, right next to each set. Each exercise has a short demo animation. You can log weights in kg or lb. Tap a set when it's done, and next time it carries on from where you left off." },
      { type: 'note', text: 'Training plans are based on publicly available training ideas. This is general information, not medical advice. If you have an injury or feel unwell, check with a doctor or a qualified coach first.' },
    ],
  },
]

export const enGuideBySlug = (slug: string) => EN_GUIDES.find((guide) => guide.slug === slug)
export const enGuidePath = (guide: Pick<EnglishGuide, 'slug'>) => `/en/guides/${guide.slug}`
/** The English rewrite of a Chinese guide, if there is one. */
export const enGuideForZh = (zhSlug: string) => EN_GUIDES.find((guide) => guide.zhSlug === zhSlug)
