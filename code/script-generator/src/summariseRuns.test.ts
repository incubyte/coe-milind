import { describe, expect, it } from 'vitest'
import { summariseRuns, type EvalRun } from './summariseRuns'

describe('summariseRuns', () => {
  it('reports the success rate, average cost and average time of the runs', () => {
    const runs: EvalRun[] = [
      { caseId: '01-label-sign-in', requestId: 'req-1', passed: true, costUsd: 0.001, timeMs: 100 },
      { caseId: '02-placeholder-only', requestId: 'req-2', passed: true, costUsd: 0.002, timeMs: 200 },
      { caseId: '03-aria-label', requestId: 'req-3', passed: false, costUsd: 0.003, timeMs: 300 },
      { caseId: '04-log-in-button', requestId: 'req-4', passed: true, costUsd: 0.002, timeMs: 400 },
    ]

    const summary = summariseRuns(runs)

    expect(summary.successRate).toBe(0.75)
    expect(summary.averageCostUsd).toBeCloseTo(0.002)
    expect(summary.averageTimeMs).toBe(250)
  })
})
