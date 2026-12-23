/**
 * Single source of truth for what the public website says Pawside can do.
 *
 * The site renders every feature mention, status badge and the roadmap from this
 * file. When user-visible behaviour changes, update this list in the same change
 * (CLAUDE.md requires it) and re-read the site copy. tests/site/site-copy.test.ts
 * checks the list and scans the site for claims we must not make.
 *
 * Status vocabulary (see docs/marketing/MESSAGE_HOUSE.md §8.5):
 *   live     – usable by anyone who signs up today; no badge.
 *   beta     – usable by beta testers today, not opened to everyone; badge "内测中".
 *   planned  – not usable yet; badge "规划中", concept art only.
 * Never mark something `beta` unless testers can really use it.
 */
export type FeatureStatus = 'live' | 'beta' | 'planned'

export interface SiteFeature {
  id: string
  name: string
  summary: string
  status: FeatureStatus
  /** false = known to exist or be coming, but must not appear on the site yet. */
  public: boolean
  /** Why a non-public item is held back (internal). */
  heldBackBecause?: string
}

export const SITE_FEATURES: SiteFeature[] = [
  { id: 'methods', name: '三分化与四分化', summary: '选一套训练方法，之后的训练日按它轮着排。', status: 'live', public: true },
  { id: 'today-plan', name: '今天练什么', summary: '打开就是今天的部位、动作和每组目标。', status: 'live', public: true },
  { id: 'session-duration', name: '选今天练多久', summary: '开练前选今天大概有多久：30、45、60 或 90 分钟，完成这次训练要做的动作数跟着调；练到一半也能改短。', status: 'live', public: true },
  { id: 'set-guidance', name: '每组说明', summary: '每一组是热身、正式还是休息-暂停组，目标是多少，写在组旁边。', status: 'live', public: true },
  { id: 'exercise-motion', name: '动作示意', summary: '每个动作配示意动画。', status: 'live', public: true },
  { id: 'set-logging', name: '逐组记录', summary: '做完一组点一下，记下重量和次数。', status: 'live', public: true },
  { id: 'cardio', name: '有氧记录', summary: '跑步、骑行等自由训练，记录时间和距离，算出配速。', status: 'live', public: true },
  { id: 'meal-logging', name: '手动记录饮食', summary: '写下吃了什么，估算热量和蛋白质。', status: 'live', public: true },
  { id: 'nutrition-reference', name: '每日饮食参考', summary: '热量和蛋白质的参考范围，按餐拆开，仅作参考。', status: 'live', public: true },
  { id: 'reviews', name: '训练与饮食反馈', summary: '练完、吃完、每天、每周，各有一段文字反馈。', status: 'live', public: true },
  { id: 'recovery-selfcheck', name: '睡眠与恢复自评', summary: '用 1–5 分记下睡得怎么样、练后恢复得怎么样。', status: 'live', public: true },
  { id: 'weekly-progress', name: '本周训练进度', summary: '首页显示「本周训练 x/y 次」，目标自己定，休息日不算失败。', status: 'live', public: true },
  { id: 'app-tour', name: '新手导览', summary: '第一次进入、以及有新功能时，小猫带你过一遍；随时可在设置里重看。', status: 'live', public: true },
  { id: 'xiaozhua-chat', name: '小爪：一句话记录', summary: '用一句话记饮食、运动和体重，先出卡片，你确认了才保存；也能问今天吃了什么。', status: 'live', public: true },
  { id: 'food-photo', name: '拍照识别外卖', summary: '拍一张外卖或餐盘，自动认出食物。', status: 'planned', public: true },
  { id: 'companion', name: '陪你练的小伙伴', summary: '练的时候能陪你说话、帮你选下一步。', status: 'planned', public: true },
  { id: 'more-devices', name: '更多设备接入', summary: '把智能戒指、手表里的睡眠和活动，放进同一个地方看。', status: 'planned', public: true },
  { id: 'seed-credits', name: '种子用户免费使用额度', summary: '留下邮箱的种子用户，我们计划给一部分免费使用额度。具体内容还没定。', status: 'planned', public: true },
  {
    id: 'oura-trends',
    name: 'Oura 睡眠 / 准备度 / 活动趋势',
    summary: '连接 Oura，在设置里查看每天的睡眠、准备度和活动摘要。只展示，不进 AI。',
    status: 'beta',
    public: false,
    heldBackBecause: '官网不提 Oura（避免暗示合作，Oura 协议限制）；只对被授权的内测用户开放',
  },
  {
    id: 'photo-album',
    name: '我的相册',
    summary: '在小爪里或相册页上传照片，按身体记录、饮食、报告海报、其他分类存放。只存不看，不发给 AI。',
    status: 'planned',
    public: false,
    heldBackBecause: '线上 Supabase 还没跑迁移、没实测上传，入口在开关 NEXT_PUBLIC_PHOTO_ALBUM 后（默认关）；报告海报还没有生成功能。上线并实测后改成 live 再考虑对外',
  },
  {
    id: 'road-milestones',
    name: '我的路',
    summary: '一条黑色公路，按有记录的天数往前走，路边花草跟着季节换；里程碑按建档时的目标定，走过的地方留下小爪的白脚印，可以生成分享图。',
    status: 'planned',
    public: false,
    heldBackBecause: '入口在设置页「我的路」，挂在开关 NEXT_PUBLIC_ROAD_MILESTONES 后（默认关）；内测确认画面和里程碑口径、打开开关后改成 beta，全员上线后再考虑对外',
  },
  {
    id: 'away-from-gym',
    name: '今天不在健身房',
    summary: '今日训练页一键改记一次自由训练，预选当天部位；这个训练日不跳过、不算缺勤，下次照常从这里开始。',
    status: 'planned',
    public: false,
    heldBackBecause: '挂在开关 NEXT_PUBLIC_AWAY_FROM_GYM 后（默认关）；只记在本机当天、不写库、不给在家动作建议。打开开关、内测看过有人用后改成 beta，再考虑对外',
  },
  {
    id: 'data-control',
    name: '导出全部数据、删除账号',
    summary: '在设置里导出自己的全部数据，或者删除账号。',
    status: 'live',
    public: false,
    heldBackBecause: '删除账号需要服务端密钥配置并实测通过后，才能对外说',
  },
]

export const publicFeatures = () => SITE_FEATURES.filter((feature) => feature.public)
export const featuresByStatus = (status: FeatureStatus) => publicFeatures().filter((feature) => feature.status === status)
export const featureById = (id: string) => {
  const feature = SITE_FEATURES.find((item) => item.id === id)
  if (!feature) throw new Error(`Unknown site feature: ${id}`)
  return feature
}

export const STATUS_LABEL: Record<FeatureStatus, string> = {
  live: '已上线',
  beta: '内测中',
  planned: '规划中',
}
