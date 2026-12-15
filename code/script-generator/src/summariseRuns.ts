export type EvalRun = {
  caseId: string
  requestId: string
  passed: boolean
  costUsd: number
  timeMs: number
}

export type EvalSummary = {
  successRate: number
  averageCostUsd: number
  averageTimeMs: number
}

export function summariseRuns(runs: EvalRun[]): EvalSummary {
  const passedCount = runs.filter((run) => run.passed).length

  return {
    successRate: passedCount / runs.length,
    averageCostUsd: average(runs.map((run) => run.costUsd)),
    averageTimeMs: average(runs.map((run) => run.timeMs)),
  }
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}
