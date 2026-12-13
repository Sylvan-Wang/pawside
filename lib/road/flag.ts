/**
 * 「我的路」里程碑页开关 NEXT_PUBLIC_ROAD_MILESTONES，默认关。
 *
 * 关着时：首页不显示入口，/road 页 404，/api/road 返回 FEATURE_DISABLED。
 * 内测确认画面和里程碑口径后，再在 Netlify 打开，并把 lib/site/features.ts 里的状态改掉。
 */
export function isRoadEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_ROAD_MILESTONES): boolean {
  return flag === '1' || flag === 'true'
}
