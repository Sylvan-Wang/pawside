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
  {
    slug: 'how-to-tell-if-you-are-progressing',
    zhSlug: 'how-to-tell-if-you-are-progressing',
    title: "A few months in and nothing looks different? How to tell if you're progressing",
    seoTitle: "Not seeing results from the gym? How to tell if you're actually progressing",
    description:
      "Months of training, no change in the mirror, the scale barely moving. Did it all go to waste? The weights and reps you log for the same exercise answer that long before the mirror does.",
    lede: 'The mirror and the scale change slowly. Strength changes faster. Look at your numbers first.',
    published: '2026-12-02',
    updated: '2026-12-02',
    minutes: 4,
    body: [
      { type: 'p', text: "Two or three months in, the mirror shows about the same person and the scale has moved a pound or two either way. This is when a lot of people start to wonder if they're doing it wrong. Hold on. Your body changes slowly, and checking every day makes the change even harder to see. There's an earlier, clearer signal: the numbers you write down every session." },

      { type: 'h2', text: 'Compare the same exercise, not the whole workout' },
      { type: 'p', text: '"Was today a good session?" is hard to answer, because the exercises and how you feel change every time. If you want to compare, compare one exercise with itself:' },
      { type: 'list', items: [
        'Four weeks ago you benched 40 kg (about 90 lb) for 8 reps. Now you get 10 reps with the same weight. That is progress.',
        'Same weight, same reps, but the reps look steadier and the last one is less of a fight. Also progress.',
        "You added a little weight and lost a rep or two. That isn't going backwards; it's a normal gear change.",
      ] },
      { type: 'p', text: "So write down two things for every set: the weight and how many reps you did. You won't remember them, and a few weeks later you'll have nothing to compare. (The numbers above are only an example, not a target.)" },

      { type: 'h2', text: 'How often to check' },
      { type: 'p', text: "One or two sessions don't tell you much. A bad night's sleep, eating less, or a long day at work can all knock a few reps off. Look at the trend instead: compare the same exercise across at least two or three weeks." },
      { type: 'p', text: "And don't add weight the first time you hit your target reps. When you can do them comfortably a few sessions in a row, then add a little." },

      { type: 'h2', text: '"No progress" that is actually normal' },
      { type: 'list', items: [
        "The first few weeks are for finding your weights. They will go up and down. The goal is a weight you can do the reps with in good form; it's too early to call anything progress or regress.",
        "You train something different every time. Without a fixed plan there's nothing to compare. Pick one plan and go through it in order, and you'll have a before and after.",
        "You took a break and came back. The first session back being a bit lighter is normal. Don't measure it against your best day; just keep going from there.",
      ] },

      { type: 'h2', text: 'Should you still look at the mirror and the scale?' },
      { type: 'p', text: 'Yes, just not every day. Body weight moves with water, salt and sleep, by a pound or two in a single day. If you track it, weigh yourself at the same time of day and look at the average over a few weeks. Same with photos: one every few weeks in the same light tells you more than the mirror every morning.' },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, you tap a set when it's done and it records the weight and reps for that set, in kg or lb, so you don't need a separate notebook. Your plan goes through its days in order, so the same exercise comes back and you always have something to compare." },
      { type: 'note', text: 'Training plans are based on publicly available training ideas. This is general information, not medical advice. If you have an injury or feel unwell, check with a doctor or a qualified coach first.' },
    ],
  },
]

export const enGuideBySlug = (slug: string) => EN_GUIDES.find((guide) => guide.slug === slug)
export const enGuidePath = (guide: Pick<EnglishGuide, 'slug'>) => `/en/guides/${guide.slug}`
/** The English rewrite of a Chinese guide, if there is one. */
export const enGuideForZh = (zhSlug: string) => EN_GUIDES.find((guide) => guide.zhSlug === zhSlug)
