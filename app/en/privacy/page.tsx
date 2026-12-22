import type { Metadata } from 'next'
import LegalPage, { type LegalSection } from '@/components/site/LegalPage'
import { CONTACT_EMAIL } from '@/lib/site/content'

/**
 * English translation of app/privacy/page.tsx (updated 2026-12-08). Section by section,
 * no new promises. When the Chinese page changes, change this one in the same PR.
 */
const UPDATED_AT = 'December 8, 2026'

export const metadata: Metadata = {
  title: { absolute: 'Privacy Policy | Pawside' },
  description: 'How Pawside collects, uses and stores your workout, food and body data.',
  alternates: { canonical: '/en/privacy', languages: { en: '/en/privacy', 'zh-CN': '/privacy' } },
}

const SECTIONS: LegalSection[] = [
  {
    title: '1. What we collect',
    paragraphs: ['We only collect what the workout and food logging features need. Specifically:'],
    bullets: [
      'Account: your email address and the encrypted credentials used to sign in.',
      'Body and goals: sex, height, weight, goal (lose fat, build muscle or maintain), weekly workout target, daily calorie target and preferred weight unit.',
      'Workout logs: weight, reps and duration of each set, cardio distance, and the workout notes you write.',
      'Food logs: food name, portion, calories, and which meal it belongs to.',
      'Body measurements: weight, body fat percentage and girth measurements.',
      'Self-ratings: sleep quality and post-workout recovery, each on a scale of 1 to 5.',
      'Ratings of AI feedback: whether you marked it "helpful" or "not helpful".',
      'Xiaozhua chats: what you send to Xiaozhua (the in-app chat assistant), its replies, and any food, exercise or weight drafts you have not confirmed yet. You can delete the chat at any time with "Clear" in Xiaozhua; records you already confirmed and saved are normal records and are not deleted with the chat.',
      'Photos: photos you choose to upload in Xiaozhua or "My album", and the category you pick (body, food, other). Photos are kept in private storage that only you can access; before upload they are resized on your device and stripped of extra information such as where they were taken. By default photos are not sent to any AI model. Only when you tap "Recognize this meal" on food photos in Xiaozhua (a feature still in testing and off by default) are those photos sent to OpenAI to identify the food and estimate the rough portion; photos in the body and other categories are never sent. You can delete any single photo in the album at any time; they are deleted together with your account.',
      'Early-user sign-up: if you leave a name and email on our website, we keep those two fields. The name is optional.',
      'Sign-up source: if you opened our website before signing up, we record in your account where you first came to the website from (for example a search engine, Xiaohongshu, or a campaign tag in the link), the domain of the referring site, and the first website page you opened. It is only used to count which channels bring users, and contains no information about you from other websites.',
    ],
  },
  {
    title: '2. What we do not collect',
    paragraphs: [
      'We do not collect your location, contacts or payment information. Photos are only stored when you upload them yourself; we do not read your photo library.',
      'The app (the pages after you sign in) has no ads and no third-party analytics scripts.',
      'The website pages (home, training method, guides, roadmap) use Cloudflare Web Analytics to count visits. It uses no cookies and does not identify you; it only counts how often a page is viewed, which site the visit came from, the approximate country or region, and the device type.',
      'If you connect a smart ring in the future, that data is only read after you authorize it with the device maker; the scope is described in section 5.',
    ],
  },
  {
    title: '3. What we use this information for',
    bullets: [
      'Generating written feedback after workouts and meals, and for each day and week.',
      'Showing you your own data on your log pages.',
      'Saving your profile and goals so you do not have to fill them in again.',
      'Troubleshooting and answering your questions.',
      'Using the email you left on our website to contact you about the beta and early-user offers. We do not use it for ads.',
    ],
  },
  {
    title: '4. How the AI works',
    paragraphs: [
      "To generate written feedback, we put the day's workout, food and body data into a summary and send it, together with your goals, to OpenAI, which writes the reply.",
      'The summary includes the food names, exercise names and workout notes you logged. This content leaves Pawside and is sent to OpenAI servers in the United States.',
      'We do not include your email address in the summary.',
      'When you tap "Recognize this meal" in Xiaozhua, the selected food photos (up to 3) are sent to OpenAI. The model only returns food names and estimated grams; calories are still calculated by our own program from food data. The result is a card you need to confirm, and it is only saved after you confirm.',
      'When you chat with Xiaozhua, the message you send, the last few messages of the chat and a short summary of unconfirmed drafts are sent to OpenAI to understand what you want to log. To make answers fit your situation, a brief context is attached: your goal type (build muscle, lose fat or maintain), whether you set a daily calorie target, how many times a week you want to train, which foods and exercises you logged today (names only), how many days you trained in the last seven days, and whether your weight over the last two weeks is going down, up or flat. This context does not include your age, sex, height, exact weight or calorie numbers, and does not include smart ring data. Food calories are calculated by our program from food data, not by the model; foods without data are clearly marked as "estimate" or "nutrition pending".',
      'In our AI call logs we only keep the task type, status and duration, not your own words.',
      'We do not use your records to train models. We are still confirming the model training settings at the OpenAI account level and will state them here once confirmed.',
      'The generated text is a reference for training and eating, not a medical judgment.',
    ],
  },
  {
    title: '5. What we read after you connect Oura',
    paragraphs: [
      'The Oura connection is currently only open to some beta users, and we need to enable it for your account first.',
      'Connecting Oura is optional. We only read data after you authorize it in the app.',
      'The only scope we request is the daily summary: sleep, readiness and activity. We do not read your age, sex, height or weight, and we do not read workout details.',
      'This data is only used to show you trends in the app. We do not send Oura data to OpenAI or any AI model, and we do not use it to generate written feedback, training suggestions or rest suggestions.',
      'Oura is a separate company and data source. Pawside does not depend on it: without Oura, workout and food logging still work.',
      'You can tap "Disconnect" in Settings → Health devices at any time. After disconnecting, we stop reading immediately and delete the data already synced and the authorization credentials. You can also revoke access in Oura.',
    ],
  },
  {
    title: '6. Who has access to your data',
    bullets: [
      'Supabase: hosts our database and sign-in system and stores everything listed above.',
      'Netlify: hosts the website and static files, and keeps access logs and IP addresses.',
      'Cloudflare: only counts visits on the website pages (see section 2) and has no access to your workout, food or body data.',
      'OpenAI: generates written feedback and processes the data summaries we send it.',
      'Oura: after you authorize the connection, provides sleep, readiness, activity and workout data within the scope you authorized.',
    ],
  },
  {
    title: '7. Where the data is stored',
    paragraphs: [
      'The database, OpenAI and Oura are all outside mainland China. Your workout, food and body data leaves the country or region where you are.',
      'If your region has rules on cross-border data transfers, we follow them, for example by asking for your separate consent before sending.',
    ],
  },
  {
    title: '8. How long we keep it',
    paragraphs: [
      'We keep your data for as long as your account exists.',
      'When written feedback is generated, we keep a generation record to troubleshoot and improve the product. The content of these records is cleaned up regularly; we are still confirming the exact schedule, so we do not state a number of days here yet.',
      'After you connect Oura, we keep the latest daily summaries (sleep score, readiness score, activity score, steps and active calories) and update them on each sync.',
      'When you delete your account or disconnect Oura, we delete the corresponding data.',
      'The name and email from the early-user sign-up are kept until you ask us to delete them. To delete them, just email us.',
    ],
  },
  {
    title: '9. What you can do',
    bullets: [
      'View and export: in Settings you can export workout, food and body data and weekly summaries as CSV. The export is not complete yet: it does not include workout execution details, sleep and recovery self-ratings, AI feedback or your profile. If you need all your data, email us.',
      'Correct: you can change your profile and goals in Settings. We are still confirming whether older workout records can be edited; if you need a change, email us.',
      `Delete your account: in Settings → Delete account, type your sign-up email to confirm, and your account and all records (workouts, food, body data, Xiaozhua chats, album photos, device data) are permanently deleted and cannot be recovered. If you do not have the app installed, cannot sign in, or the page says deletion is temporarily unavailable, email ${CONTACT_EMAIL} with your sign-up email, and we will delete it for you and reply to confirm.`,
      'Disconnect Oura: tap "Disconnect" in Settings → Health devices. It takes effect immediately, and synced data and authorization credentials are deleted with it. You can also email us.',
      'Withdraw consent: you can withdraw your consent to the app at any time by emailing us. After that, we stop collecting and using your data.',
      'Complain: you have the right to complain to the data protection authority in your region.',
    ],
  },
  {
    title: '10. Children',
    paragraphs: [
      'The app is meant for adults. If you are under 16, please do not sign up or use it.',
      'If you are under 16 and have already signed up, please email us and we will delete your account and data.',
    ],
  },
  {
    title: '11. Security',
    paragraphs: [
      'We protect data with common industry methods, including sign-in authentication, encryption in transit and access control.',
      'No method of transmission is completely safe. If you find a security issue, please email us as soon as possible.',
    ],
  },
  {
    title: '12. Terms of third-party services',
    paragraphs: [
      'Oura, OpenAI, Supabase, Netlify and Cloudflare each have their own terms of service and privacy policies. When you use Pawside you also use these services and are bound by their terms.',
      'Pawside has no official partnership with Oura and does not use Oura logos.',
    ],
  },
  {
    title: '13. Changes to this policy',
    paragraphs: [
      'When the policy changes, we update this page and put the new date at the top.',
      'For important changes to what we collect, why, or who we share it with, we will tell you separately.',
    ],
  },
  {
    title: '14. Contact us',
    paragraphs: [`For any questions about this policy or your data, email ${CONTACT_EMAIL}.`],
  },
]

export default function EnglishPrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information Pawside collects, what it is used for, and how you can view, correct or delete it."
      updated={UPDATED_AT}
      zhHref="/privacy"
      sections={SECTIONS}
    />
  )
}
