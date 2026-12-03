
const PRECISION = 100_000

export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    return numbers.split(/[,\n]/).reduce((sum, num) => {
        const value = Number(num.trim())

        return Number.isFinite(value)
            ? sum + Math.round(value * PRECISION)
            : sum
    }, 0) / PRECISION
}
