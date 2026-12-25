"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import { useLeadershipAssessmentViewModel } from "@/src/core/viewmodels/leadership-assessment.viewmodel"
import {
  AssessmentIntro,
  AssessmentProgress,
  AssessmentQuestionCard,
  AssessmentResult,
} from "./components"

type Phase = "intro" | "questions" | "result"

export default function AssessmentPage() {
  const vm = useLeadershipAssessmentViewModel()
  const [phase, setPhase] = useState<Phase>("intro")
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})

  useEffect(() => {
    vm.loadAssessment()
    vm.loadResult()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const questions = useMemo(
    () => [...(vm.state.assessment?.questions ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [vm.state.assessment],
  )
  const attempt = vm.state.attempt
  const current = questions[index]

  const start = async () => {
    setAnswers({})
    setIndex(0)
    const created = await vm.startAttempt()
    if (created) setPhase("questions")
  }

  const handleChange = (v: number) => {
    if (current) setAnswers((prev) => ({ ...prev, [current.id]: v }))
  }

  const next = async () => {
    if (!current || !attempt) return
    const value = answers[current.id]
    if (value === undefined) return
    await vm.saveAnswers(attempt.id, [{ question_id: current.id, value }])
    if (index < questions.length - 1) {
      setIndex((i) => i + 1)
    } else {
      const completed = await vm.complete(attempt.id)
      if (completed) setPhase("result")
    }
  }

  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const retake = () => {
    setPhase("intro")
    setAnswers({})
    setIndex(0)
  }

  const busy = vm.state.isSaving || vm.state.isCompleting

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-2">
      <Link
        href="/dashboard/leadership"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Leadership
      </Link>

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        {phase === "intro" && vm.state.isLoading && (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {phase === "intro" && !vm.state.isLoading && !vm.state.assessment && (
          <div className="flex flex-col items-center py-8 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-destructive" />
            <p className="text-sm text-muted-foreground">
              {vm.state.error ?? "No active assessment is available yet."}
            </p>
          </div>
        )}

        {phase === "intro" && !vm.state.isLoading && vm.state.assessment && (
          <AssessmentIntro onStart={start} isStarting={vm.state.isStarting} hasResult={!!vm.state.result} />
        )}

        {phase === "questions" && current && (
          <div className="space-y-6">
            <AssessmentProgress current={index + 1} total={questions.length} />
            {vm.state.error && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
                <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
                <p className="text-sm text-foreground">{vm.state.error}</p>
              </div>
            )}
            <AssessmentQuestionCard
              question={current}
              value={answers[current.id]}
              onChange={handleChange}
              onPrev={prev}
              onNext={next}
              isFirst={index === 0}
              isLast={index === questions.length - 1}
              isSubmitting={busy}
            />
          </div>
        )}

        {phase === "result" && vm.state.result && <AssessmentResult attempt={vm.state.result} onRetake={retake} />}
      </div>
    </div>
  )
}
