import { translate, type Locale } from '@/lib/i18n'
import { apiError } from './response'

interface DatabaseErrorLike {
  code?: string
  message?: string
}

/** 数据库报错 → 给用户看的话。locale 不传就是中文（和改造前逐字一致）。 */
export function trainingDatabaseError(error: DatabaseErrorLike, locale: Locale = 'zh') {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key)
  if (error.code === '28000') return apiError('UNAUTHORIZED', t('trainingErrors.unauthorized'), 401)
  if (error.code === 'P0002') return apiError('NOT_FOUND', t('trainingErrors.notFound'), 404)
  if (error.code === '22023') {
    // Minimum P1 §13.2: never phrase this as outstanding/debt work. Reaching the
    // threshold is a floor, not an obligation to finish every prescribed exercise.
    const message = error.message?.includes('Session completion threshold not reached')
      ? t('trainingErrors.thresholdNotReached')
      : error.message?.includes('At least one persisted set actual is required')
        ? t('trainingErrors.needOneActualSet')
        : error.message?.includes('Duration can only be shortened')
          ? t('trainingErrors.durationOnlyShorten')
          : error.message?.includes('Duration adaptation requires a snapshotted canonical session')
            ? t('trainingErrors.durationNotSupported')
      : error.message?.includes('Every prescribed exercise')
        ? t('trainingErrors.exercisesUnfinished')
        : error.message?.includes('At least one completed set')
          ? t('trainingErrors.needOneSet')
          : t('trainingErrors.invalid')
    return apiError('VALIDATION_ERROR', message, 400)
  }
  if (error.code === '55000') return apiError('CONFLICT', t('trainingErrors.conflict'), 409)
  return apiError('DATABASE_ERROR', t('trainingErrors.saveFailed'), 500)
}
