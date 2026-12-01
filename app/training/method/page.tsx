import { createClient } from '@/lib/supabase/server'
import { ReleaseOverview, ThreeSplitOverview, type OverviewSplit } from './MethodOverviewClient'

const THREE_SPLIT_METHOD_KEY = 'ksw_tcy_three_split_2026'

/**
 * The static overview below is the three-split catalog. For any other method the
 * overview is read from the database (the user's pinned release), so a switched
 * user never sees the wrong plan here.
 */
export default async function MethodOverviewPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: enrollment } = await supabase
      .from('method_enrollments')
      .select('method_release_id,method:methods(key,name,description)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()
    const method = Array.isArray(enrollment?.method) ? enrollment?.method[0] : enrollment?.method
    if (enrollment && method && method.key !== THREE_SPLIT_METHOD_KEY) {
      const { data: splits } = await supabase
        .from('method_splits')
        .select('key,name_zh,order_index,is_required,description,exercises:method_split_exercises(order_index,method_role,method_notes,exercise:exercises(canonical_name_zh))')
        .eq('method_release_id', enrollment.method_release_id)
        .order('order_index', { ascending: true })
      return <ReleaseOverview name={method.name} description={method.description} splits={(splits ?? []) as unknown as OverviewSplit[]} />
    }
  }
  return <ThreeSplitOverview />
}
