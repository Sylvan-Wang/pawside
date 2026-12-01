import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'
import { catalogExerciseName, methodRoleLabel, splitLabel } from '@/lib/i18n/method-labels'
import { METHOD_SPLITS } from '@/lib/method-catalog'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

describe('训练方法页的中文', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('methodPage.title')).toBe('训练方法')
    expect(zh('methodPage.exerciseTitle')).toBe('动作方法')
    expect(zh('methodPage.threeSplitName')).toBe('推 · 拉 · 腿')
    expect(zh('methodPage.threeSplitIntro')).toBe('先理解今天为什么这样练。浏览动作不会写入训练记录，开始训练后才会保存实际完成情况。')
    expect(zh('methodPage.switchMethod')).toBe('切换训练方法')
    expect(zh('methodPage.exerciseCount', { count: 6 })).toBe('6 个动作')
    expect(zh('methodPage.exerciseOrder', { order: 2 })).toBe('动作 2')
    expect(zh('methodPage.noMediaLong')).toBe('尚未找到准确匹配的开源素材。为避免误导，这里不会展示相似动作。')
    expect(zh('methodPage.previewNote')).toBe('当前是方法预览，不会标记完成，也不会改变训练记录。完成训练与下一步建议将在处方执行闭环接入后开放。')
  })

  it('中文模式下角色和分化名原样显示', () => {
    for (const split of METHOD_SPLITS) {
      expect(splitLabel(split.name, 'zh')).toBe(split.name)
      for (const exercise of split.exercises) expect(methodRoleLabel(exercise.role, 'zh')).toBe(exercise.role)
    }
    expect(methodRoleLabel('primary', 'zh')).toBe('主项')
  })
})

describe('训练方法页的英文', () => {
  it('界面文字英文，占位符都替换掉', () => {
    expect(en('methodPage.title')).toBe('Training plan')
    expect(en('methodPage.exerciseCount', { count: 6 })).toBe('6 exercises')
    expect(en('methodPage.contentInChinese')).toMatch(/in Chinese/)
  })

  it('目录里的每个角色、分化名、动作名都有英文', () => {
    for (const split of METHOD_SPLITS) {
      expect(splitLabel(split.name, 'en')).toMatch(/^[A-Za-z]/)
      expect(splitLabel(split.focus, 'en')).toMatch(/^[A-Za-z]/)
      for (const exercise of split.exercises) {
        expect(methodRoleLabel(exercise.role, 'en'), exercise.role).toMatch(/^[A-Za-z]/)
        expect(catalogExerciseName(exercise.name, 'en'), exercise.name).toMatch(/^[A-Za-z][^一-龥]*$/)
        expect(catalogExerciseName(exercise.name, 'zh')).toBe(exercise.name)
      }
    }
  })

  it('页面不再写死中文，方法内容和 set-guidance 不改', () => {
    for (const path of [
      'app/training/method/page.tsx',
      'app/training/method/MethodOverviewClient.tsx',
      'app/training/method/[exerciseKey]/page.tsx',
      'app/training/method/[exerciseKey]/ExerciseMethodClient.tsx',
    ]) {
      const code = readFileSync(path, 'utf8')
        .split('\n')
        .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
        .join('\n')
      expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g), path).toBeNull()
    }
  })
})
