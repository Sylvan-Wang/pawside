import { notFound } from 'next/navigation'
import { getMethodExercise, METHOD_SPLITS } from '@/lib/method-catalog'
import ExerciseMethodClient from './ExerciseMethodClient'

export function generateStaticParams() {
  return METHOD_SPLITS.flatMap((split) => split.exercises.map((exercise) => ({
    exerciseKey: exercise.key,
  })))
}

export default async function MethodExercisePage({
  params,
}: {
  params: Promise<{ exerciseKey: string }>
}) {
  const { exerciseKey } = await params
  if (!getMethodExercise(exerciseKey)) notFound()
  return <ExerciseMethodClient exerciseKey={exerciseKey} />
}
