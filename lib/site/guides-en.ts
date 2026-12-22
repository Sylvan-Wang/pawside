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
    slug: 'push-pull-legs-for-beginners',
    zhSlug: 'push-pull-legs-for-beginners',
    title: 'Push / pull / legs for beginners: a plan that stays put',
    seoTitle: 'Push pull legs for beginners: exercises, sets and what to do when you miss a day',
    description:
      'Push / pull / legs splits your body into three days you rotate through. Which exercises go on each day, how many sets and reps, and what to do when you miss a session, in plain English.',
    lede: "Standing in the gym wondering what to do next? Split your body into three parts and only think about one at a time.",
    published: '2026-12-09',
    updated: '2026-12-09',
    minutes: 5,
    body: [
      { type: 'p', text: "A lot of beginners train like this: a bit of chest, a few pulldowns, then whatever machine happens to be free. They go home unsure they trained anything. The problem usually isn't effort. It's deciding what to do on the spot, every single time. A push / pull / legs split makes those decisions once, ahead of time, and then leaves them alone." },
      { type: 'cat', pose: 'confused', caption: 'Jumping on whatever machine is free? Decide today first.' },

      { type: 'h2', text: 'What push / pull / legs means' },
      { type: 'p', text: 'You split your training into three days and rotate through them in order:' },
      { type: 'list', items: [
        'Push: chest, shoulders and the back of your arms (triceps). Anything where you push weight away from you, like the bench press.',
        'Pull: back and the front of your arms (biceps). Anything where you pull weight toward you, like pulldowns and rows.',
        'Legs: thighs, glutes and calves.',
      ] },
      { type: 'p', text: "The point: after push day your chest and shoulders are tired, and on pull day they get to recover. Each part gets time off before it's its turn again." },

      { type: 'h2', text: 'Push day: exercises, sets and reps' },
      { type: 'p', text: 'Here is a common push day. The reps are the target for each set. "Stop short of failure" means you could still do one or two more reps when you stop, not that you grind until the bar won\'t move.' },
      { type: 'table', head: ['Exercise', 'Sets and reps', 'How hard'], rows: [
        ['Barbell bench press', '1 warm-up set of 15; working sets of 12 / 10 / 8', 'Stop short of failure, about 2 reps left in each set'],
        ['Incline dumbbell bench press', '4 × 12', 'Stop short of failure'],
        ['Parallel bar dip', '4 × 12, or as many as you can do well', 'Can get close to failure, as long as the form holds'],
        ['Lying triceps extension', '4 × 15', 'Stop short of failure'],
        ['Y-raise', '3 × 10 + 10, with a 5-second pause in between', 'Close to failure (a rest-pause set)'],
      ] },
      { type: 'p', text: 'The bench press is the main lift of the day, so it goes first while you are fresh. Pick a weight you can finish every set with in good form. Lighter is fine.' },

      { type: 'h2', text: 'Pull day: exercises, sets and reps' },
      { type: 'table', head: ['Exercise', 'Sets and reps', 'How hard'], rows: [
        ['Single-arm cable pulldown', 'First 3 sets × 12; last set 10 + 5', 'First 3 sets stop short of failure; add a little weight for the last set and take it to failure'],
        ['Neutral-grip lat pulldown', '4 × 8–12', 'Stop short of failure'],
        ['Single-arm machine row', 'First 3 sets × 10; last set 10 + 5', 'Same idea: only the last set goes all out'],
        ['Seated cable curl (arms raised in front)', '3 × 12–15', 'Find the right weight first'],
      ] },
      { type: 'p', text: 'What does "10 + 5" mean? Do 10 reps until you can\'t do another, rest about 5 seconds, then do 5 more. This is called a rest-pause set.' },

      { type: 'h2', text: 'Leg day: find your weights first' },
      { type: 'table', head: ['Exercise', 'Sets and reps'], rows: [
        ['Single-leg deadlift', '3 × 12 per side'],
        ['Bulgarian split squat', '3 × 10–12 per side'],
        ['Front squat', '3 × 12–15'],
        ['Romanian deadlift', '3 × 10–12'],
        ['Back extension', '3 × 8'],
      ] },
      { type: 'p', text: "Many of these are one leg at a time, which takes balance. For the first few sessions the goal isn't heavy weight; it's a weight you can finish every rep with, steadily. If a set wobbles or your form slips, go lighter." },
      { type: 'cat', pose: 'dumbbell', caption: 'Leg day: steady first. Heavier comes later.' },

      { type: 'h2', text: 'How often to train, and what if you miss a day' },
      { type: 'p', text: "Push / pull / legs doesn't mean \"three days on, one day off\", and it doesn't tie you to fixed weekdays. A better rule: follow the order, not the calendar." },
      { type: 'list', items: [
        'Last session was push, so next session is pull, whether that is one day later or three.',
        "Missed Wednesday and made it on Friday? Friday is still Wednesday's session. Nothing to make up, nothing to skip.",
        'Short on time? A few sets fewer still counts. Next time, carry on from where you are.',
      ] },
      { type: 'p', text: 'Three sessions a week is exactly one round. Four or five, and you go a bit further. Your schedule sets the pace.' },
      { type: 'cat', pose: 'notes', caption: 'Follow the order, not the calendar.' },

      { type: 'h2', text: "Why a plan that stays put beats one that keeps changing" },
      { type: 'p', text: "Some workout apps rebuild your session every day, and reviews are full of people who are tired of it: the app forgets where they are in their split, or an automatic coach keeps changing numbers they set themselves. A fixed rotation avoids that. You know today is pull because last time was push, and the same exercises come back, so you can compare this week's weights and reps with last week's." },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, you pick push / pull / legs once, and every time you open it, the day that's next in the rotation is ready: the exercises, whether each set is a warm-up or a working set, and the target reps, right next to each set. Each exercise has a short demo animation. Tap a set when it's done to record the weight and reps you actually did, in kg or lb. The order only moves forward when you train, and the numbers saved are the ones you entered." },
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
  {
    slug: 'how-to-choose-weight',
    zhSlug: 'how-to-choose-weight',
    title: 'How much weight should a beginner lift? Start with "2 more reps"',
    seoTitle: 'How much weight should I lift as a beginner? Picking and adding weight',
    description:
      "Not sure how heavy to go on your first sets? Use one question: how many more reps could you do? How to find your starting weight, and when to add more.",
    lede: "Don't guess, and don't copy the person next to you. Finish the set and ask how many more reps you had left.",
    published: '2026-12-03',
    updated: '2026-12-03',
    minutes: 4,
    body: [
      { type: 'p', text: "Standing at a machine, the usual question is how much to put on. Too light feels like a waste, too heavy feels risky, and whatever the person before you used tells you nothing. There's a simple test anyone can use: when you finish the set, ask yourself how many more reps you could have done if you had to." },
      { type: 'cat', pose: 'confused', caption: "How heavy? Not whatever the last person used." },

      { type: 'h2', text: 'What the right weight feels like' },
      { type: 'p', text: 'For most working sets, the target is this: when you reach the reps your plan asks for, you could still do 1 or 2 more, and every rep looks the same.' },
      { type: 'list', items: [
        'You hit the target reps and could easily do 4 or more extra: too light.',
        'You hit the target reps and could do 1 or 2 more: about right.',
        "You can't reach the target reps, or the last few turn into swinging, bouncing or arching your back: too heavy.",
      ] },
      { type: 'p', text: "That's why the same exercise uses different weights for 12 reps and for 8. If your bench press working sets are 12, 10 and 8 reps, the sets with fewer reps can be a little heavier." },

      { type: 'h2', text: 'Finding it on your first day' },
      { type: 'list', items: [
        "Start with a weight you're sure you can do easily. Do one warm-up set and get a feel for the movement.",
        'Add a little and do your first working set. When you finish, ask: how many more could I have done?',
        "Lots more? Add a little for the next set. Couldn't finish? Take a little off.",
        'Write down the weight that felt right, and start from there next time.',
      ] },
      { type: 'p', text: "Those first few sets are how you find your weights, so they aren't wasted. It's better to go a bit light and get the movement right. Once it feels steady, adding weight from there is faster than starting too heavy and losing your form." },
      { type: 'cat', pose: 'dumbbell', caption: 'The first few sets are for finding your weight.' },

      { type: 'h2', text: 'One-sided and leg exercises: steady first' },
      { type: 'p', text: "Single-leg deadlifts, Bulgarian split squats and other one-sided exercises are hard on your balance. At first the goal isn't the weight; it's getting every rep done steadily on both sides. If you wobble or a knee caves in, drop the weight. It's normal for one side to be stronger, so choose the weight for the weaker side." },

      { type: 'h2', text: 'When to add weight' },
      { type: 'p', text: "One good session doesn't mean it's time to go up. A safer rule: when you can do every set's target reps with the same weight two sessions in a row, with 1 or 2 reps left on the last set, add the smallest step next time." },
      { type: 'list', items: [
        'On a barbell that usually means 2.5 kg in total (1.25 kg a side), or about 5 lb. On dumbbells and machines, go up the smallest step available.',
        "After you add weight, it's normal to fall a rep or two short. Stay at that weight for a few sessions until you hit the reps again.",
        "On a day when you slept badly or feel run down, use last time's weight, or even a little less. That's fine.",
      ] },
      { type: 'cat', pose: 'notes', caption: 'Same weight, all reps, twice in a row? Add the smallest step.' },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, each set shows its target reps, and you tap a set when it's done to record the weight and reps, in kg or lb. Next time you can look back at what you used, so you start from the right weight instead of guessing again." },
      { type: 'note', text: 'Training plans are based on publicly available training ideas. This is general information, not medical advice. If you have an injury or feel unwell, check with a doctor or a qualified coach first.' },
    ],
  },
  {
    slug: 'sore-muscles-can-i-train',
    zhSlug: 'sore-muscles-can-i-train',
    title: 'Still sore from your last workout? Can you train today?',
    seoTitle: 'Sore after a workout: can you still train? Soreness vs pain, and what to do the next day',
    description:
      "Sore the day after training and not sure whether to go back? How to tell normal soreness from pain that means stop, and how a rotating split lets sore muscles rest while you train the rest.",
    lede: "Being sore doesn't mean you trained well, and it doesn't mean you can't train. What matters is telling soreness from pain.",
    published: '2026-12-08',
    updated: '2026-12-08',
    minutes: 4,
    body: [
      { type: 'p', text: "When you're new, or coming back after a break, it's normal to be sore for a day or two afterwards: stairs feel harder, lifting your arms aches. That's when a lot of people hesitate. Should I go today? Will I make it worse?" },
      { type: 'cat', pose: 'cry', caption: 'Wobbly on the stairs? First, is it soreness or pain?' },

      { type: 'h2', text: 'First: soreness or pain?' },
      { type: 'table', head: ['', 'Normal muscle soreness', 'Pain that means stop'], rows: [
        ['When it shows up', 'A day or two after training, building slowly', 'Suddenly during a set, or every time you do one movement'],
        ['Where', 'The muscle you trained, a broad ache or tightness', 'A joint, one specific spot, or much worse on one side'],
        ['What it feels like', 'Aches when pressed, eases once you move and warm up', 'Sharp or stabbing, worse the more you move, or swelling'],
        ['How long', 'Fades over a few days', "Doesn't improve after a few days, or keeps getting worse"],
      ] },
      { type: 'p', text: "If it sounds like the right-hand column, stop training that area and see a doctor or physical therapist. Everything below is only about the ordinary soreness on the left." },

      { type: 'h2', text: 'How to train when you are sore' },
      { type: 'list', items: [
        'Train something else. Yesterday was push and your chest and shoulders are sore? Today is pull, so train your back.',
        "The sore muscle is up today, but it's only a little sore: warm up properly. If it feels much better after the warm-up, train as planned. If it's still very sore, go a bit lighter or do one or two fewer sets.",
        "So sore that walking or lifting your arms is hard: rest today. That isn't slacking.",
      ] },

      { type: 'h2', text: 'Why a rotating split suits beginners' },
      { type: 'p', text: "Push / pull / legs splits your body into three parts and rotates through them. The part you trained today doesn't come up again for two more sessions, which gives it time to recover. Go by order, not by the calendar: if you take an extra rest day, next time you just do the day that was next. Nothing to make up." },
      { type: 'cat', pose: 'sleep', caption: 'What you trained today gets two sessions off.' },

      { type: 'h2', text: "Soreness isn't how you measure progress" },
      { type: 'p', text: "Some people think no soreness means it didn't work, so they keep pushing harder. In fact you get the most sore when you're new, after a new exercise, or after a long break. After a few weeks, the same workout leaves you much less sore. That doesn't mean it stopped working." },
      { type: 'p', text: "A better sign is in your notes: for the same exercise, are you doing a little more weight or a rep or two more than a few weeks ago, with clean form? If so, you're progressing, sore or not." },
      { type: 'cat', pose: 'cool', caption: "Not sore anymore? That doesn't mean it stopped working." },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, you can rate how well you slept and how recovered you feel from 1 to 5, and look back at when you recover faster or slower. Your plan goes through its days in the order you finish them, so an extra rest day doesn't throw anything off. Each set you tap records its weight and reps, so you can see your progress in numbers instead of in how sore you are." },
      { type: 'note', text: "This is general information, not medical advice, and it can't tell you whether you're injured. For pain that doesn't go away, joint pain, swelling, or anything you're unsure about, check with a doctor or a qualified professional first." },
    ],
  },
  {
    slug: 'machine-taken-or-missing',
    zhSlug: 'first-time-on-a-machine',
    title: "Machine taken, or your gym doesn't have it? How to swap an exercise",
    seoTitle: 'Gym machine taken or not available? How beginners can swap an exercise',
    description:
      "Your plan says lat pulldown, but the machine is busy or your gym doesn't have one. How to pick a swap that trains the same muscles, set it up, and keep your log honest.",
    lede: "Every gym has different machines, and the one you need is often busy. A good swap keeps the muscle, not the exact machine.",
    published: '2026-12-22',
    updated: '2026-12-22',
    minutes: 4,
    body: [
      { type: 'p', text: "Your plan says lat pulldown. You walk over and someone is halfway through their sets. Or you're in a different gym this week and there is no pulldown at all. Neither is a reason to skip the day. The point of an exercise is the muscle it trains, and almost every machine has a stand-in." },
      { type: 'cat', pose: 'confused', caption: 'The one machine I need is taken. Now what?' },

      { type: 'h2', text: "If it's taken: ask, then reorder" },
      { type: 'list', items: [
        'Ask how many sets they have left. Most people are happy to say, and two sets is a short wait.',
        "Do the next exercise on your list first and come back. The order matters most for your first, hardest exercise; after that, swapping two is fine.",
        "Still busy when you come back? Then it's time for a swap.",
      ] },

      { type: 'h2', text: 'Pick a swap that trains the same thing' },
      { type: 'p', text: 'Look for something that moves the same way, not something that just looks similar. A few common swaps:' },
      { type: 'table', head: ['Planned', 'Same idea, different equipment'], rows: [
        ['Lat pulldown', 'Assisted pull-up machine, or a cable pulldown with a single handle'],
        ['Seated chest press machine', 'Dumbbell bench press, or push-ups'],
        ['Seated cable row', 'One-arm dumbbell row, or a chest-supported row machine'],
        ['Leg press', 'Goblet squat holding one dumbbell'],
        ['Leg extension or leg curl', 'Skip it today and add a set to your main leg exercise'],
      ] },
      { type: 'p', text: "Stay with what you can do with good form. If the only free option is a free-weight exercise you've never tried, go lighter than you think." },

      { type: 'h2', text: 'Setting up an unfamiliar machine' },
      { type: 'list', items: [
        "Adjust the seat first, so the handles or pads line up with the part you're training. On a chest press, the handles sit about level with your chest.",
        'Use the pads and back rest to hold you in place, so you are not lifted or pushed back as you pull or press.',
        'Do a few reps with a very light setting. Can you move through the whole range without getting stuck? Then add weight.',
        'Most machines have a small diagram on the side. Still unsure? Ask the gym staff. That is part of their job.',
      ] },
      { type: 'cat', pose: 'dumbbell', caption: 'Light first. Add weight once it feels smooth.' },

      { type: 'h2', text: 'How heavy on the swap?' },
      { type: 'p', text: "Weights don't carry over between machines. A stack on one brand can feel much heavier or lighter than another, and dumbbells feel different from a cable. Treat the swap like a new exercise: pick a weight where you could do 1 or 2 more reps at the end of each set, and write it down." },

      { type: 'h2', text: 'Write down what you actually did' },
      { type: 'p', text: "Log the exercise you really did, not the one on the plan. Next time you'll know where to start, and you won't compare a dumbbell row with a cable row and think you got weaker." },
      { type: 'p', text: 'If you train in two places, say a gym and home, a short note with each session ("hotel gym, no pulldown") makes old logs much easier to read later.' },

      { type: 'h2', text: 'How Pawside helps (Chinese only for now)' },
      { type: 'p', text: "Pawside's app is in Chinese today; an English version is in progress. In the app, every exercise comes with a short motion demo, so you can check how a movement goes before you start. Each set you tap records its weight and reps, and you can look back at them later." },
      { type: 'note', text: "This is general information, not medical advice, and it doesn't replace hands-on coaching. If you have an injury, pain during an exercise, or anything you're unsure about, check with a doctor or a qualified coach first." },
    ],
  },
]

export const enGuideBySlug = (slug: string) => EN_GUIDES.find((guide) => guide.slug === slug)
export const enGuidePath = (guide: Pick<EnglishGuide, 'slug'>) => `/en/guides/${guide.slug}`
/** The English rewrite of a Chinese guide, if there is one. */
export const enGuideForZh = (zhSlug: string) => EN_GUIDES.find((guide) => guide.zhSlug === zhSlug)
