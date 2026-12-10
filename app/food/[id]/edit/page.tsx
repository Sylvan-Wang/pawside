'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import { applyFoodEdit, basisOf, type EditableFood } from '@/lib/food-edit'
import { useLocale, useT } from '@/lib/i18n/use-locale'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const

type FoodItem = EditableFood

export default function EditFoodPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { show, ToastEl } = useToast()
  const t = useT()
  const [locale] = useLocale()

  const [date, setDate] = useState('')
  const [mealType, setMealType] = useState('')
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [requestId] = useState(() => crypto.randomUUID())

  useEffect(() => {
    async function loadData() {
      const response = await fetch(`/api/nutrition/food-log/${id}`)
      const payload = await response.json()
      if (!response.ok || !payload?.data) { router.back(); return }
      const data = payload.data
      setDate(data.date)
      setMealType(data.meal_type)
      setUpdatedAt(data.updated_at)
      setFoods(
        (data.items || []).map((f: {
          food_id: number | null
          food_name_raw: string
          food_name_resolved: string | null
          weight_g: number | null
          energy_kcal: number | null
          protein_g: number | null
          carb_g: number | null
          fat_g: number | null
        }) => ({
          name: f.food_name_resolved || f.food_name_raw || '',
          weight: f.weight_g == null ? '' : String(f.weight_g),
          calories: f.energy_kcal == null ? '' : String(f.energy_kcal),
          protein: f.protein_g == null ? '' : String(f.protein_g),
          carbs: f.carb_g == null ? '' : String(f.carb_g),
          fat: f.fat_g == null ? '' : String(f.fat_g),
          foodId: f.food_id,
          rawOnly: f.weight_g == null && f.energy_kcal == null && f.protein_g == null
            && f.carb_g == null && f.fat_g == null,
        })).map((item: FoodItem) => ({ ...item, basis: basisOf(item) }))
      )
      setLoading(false)
    }
    loadData()
  }, [id, router])

  function addFood() {
    setFoods(f => [...f, {
      name: '', weight: '', calories: '', protein: '', carbs: '', fat: '', foodId: null, rawOnly: false,
    }])
  }

  function updateFood(i: number, key: keyof FoodItem, val: string) {
    setFoods(f => f.map((item, idx) => idx === i ? applyFoodEdit(item, key, val) : item))
  }

  function removeFood(i: number) {
    if (foods.length === 1) return
    setFoods(f => f.filter((_, idx) => idx !== i))
  }

  async function handleSave() {
    if (!mealType) return show(t('food.save.needMeal'), 'error')
    // A food saved without a weight (rawOnly) stays in the record; dropping it here would delete it silently.
    const valid = foods.filter(f => f.name && (f.weight || f.rawOnly))
    if (valid.length === 0) return show(t('food.save.needFood'), 'error')
    setSaving(true)
    try {
      const response = await fetch(`/api/nutrition/food-log/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: requestId,
          date,
          meal_type: mealType,
          expected_updated_at: updatedAt,
          items: valid.map(f => f.rawOnly && !f.weight ? {
            food_id: null,
            food_name_raw: f.name,
            food_name_resolved: f.name,
            weight_g: null,
            nutrition_unknown: true,
            resolution_source: 'user_override',
            source_ref_id: null,
            user_confirmed: true,
            per100g: null,
          } : ({
            food_id: f.foodId,
            food_name_raw: f.name,
            food_name_resolved: f.name,
            weight_g: Number(f.weight),
            resolution_source: f.foodId ? 'canonical_db' : 'user_override',
            source_ref_id: f.foodId ? String(f.foodId) : null,
            user_confirmed: true,
            per100g: null,
            fallback: {
              calories_kcal: f.calories === '' ? null : Number(f.calories),
              protein_g: f.protein === '' ? null : Number(f.protein),
              carbs_g: f.carbs === '' ? null : Number(f.carbs),
              fat_g: f.fat === '' ? null : Number(f.fat),
            },
          })),
        }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error((locale === 'zh' && payload?.error?.message) || t('food.save.failed'))

      if (typeof window !== 'undefined') {
        for (const affectedDate of payload.data?.affected_dates ?? [date]) {
          sessionStorage.removeItem(`ai_review_${affectedDate}`)
          sessionStorage.removeItem(`ai_summary_${affectedDate}`)
          sessionStorage.removeItem(`ai_review_v3_${affectedDate}`)
          sessionStorage.removeItem(`ai_summary_v3_${affectedDate}`)
        }
      }
      show(t('food.save.success'))
      setTimeout(() => router.back(), 1200)
    } catch (err: unknown) {
      show(err instanceof Error ? err.message : t('food.save.failed'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm">{t('foodEdit.loading')}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {ToastEl}
      <PageHeader title={t('foodEdit.title')} back />

      <div className="px-4 py-4 space-y-4">
        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm text-gray-600 mb-1">{t('food.date')}</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-gray-400" />
        </div>

        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">{t('food.meal.label')}</label>
          <div className="flex gap-2">
            {MEAL_TYPES.map(m => (
              <button key={m} onClick={() => setMealType(m)}
                className={`flex-1 py-2 rounded-xl text-sm border transition-colors
                  ${mealType === m ? 'bg-black text-white border-black' : 'border-gray-200 text-gray-600'}`}>
                {t(`food.meal.${m}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4">
          <div className="flex justify-between items-center mb-3">
            <label className="text-sm font-medium text-gray-700">{t('food.list.title')}</label>
            <button onClick={addFood} className="text-sm text-black font-medium">{t('food.list.add')}</button>
          </div>
          <div className="space-y-4">
            {foods.map((food, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">{t('food.row.label', { n: i + 1 })}</span>
                  {foods.length > 1 && (
                    <button onClick={() => removeFood(i)} className="text-xs text-red-400">{t('foodEdit.remove')}</button>
                  )}
                </div>
                <input placeholder={t('foodEdit.namePlaceholder')} value={food.name} onChange={e => updateFood(i, 'name', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none" />
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder={t('foodEdit.weight')} type="number" value={food.weight} onChange={e => updateFood(i, 'weight', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('foodEdit.calories')} type="number" value={food.calories} onChange={e => updateFood(i, 'calories', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('foodEdit.protein')} type="number" value={food.protein} onChange={e => updateFood(i, 'protein', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('foodEdit.carbs')} type="number" value={food.carbs} onChange={e => updateFood(i, 'carbs', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('foodEdit.fat')} type="number" value={food.fat} onChange={e => updateFood(i, 'fat', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                </div>
                {food.manualNutrition && (
                  <p className="text-xs text-gray-400">{t('foodEdit.manualNote')}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full bg-black text-white rounded-xl py-3.5 text-sm font-medium disabled:opacity-50">
          {saving ? t('food.save.loading') : t('food.save.button')}
        </button>
      </div>
    </div>
  )
}
