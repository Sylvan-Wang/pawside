// 自由训练的训练类型。value 是存进 workout_logs.type 的原值（中文，历史、周报和 AI 都按它读），
// 不随界面语言变；界面上显示的名字走字典 workoutLog.types.<key>。
export const FREE_WORKOUT_TYPES = [
  { key: 'chest', value: '胸' },
  { key: 'back', value: '背' },
  { key: 'legs', value: '腿' },
  { key: 'shoulders', value: '肩' },
  { key: 'arms', value: '手臂' },
  { key: 'cardio', value: '有氧' },
  { key: 'stretching', value: '拉伸' },
  { key: 'other', value: '其他' },
] as const

export type FreeWorkoutTypeKey = (typeof FREE_WORKOUT_TYPES)[number]['key']

/** 有氧类型的存储值。 */
export const CARDIO_TYPE_VALUE = '有氧'
