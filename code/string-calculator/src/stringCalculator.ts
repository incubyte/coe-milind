
const PRECISION = 100_000

export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    const [delimiter, body] = numbers.startsWith('//')
        ? [numbers[2], numbers.slice(4)]
        : [/[,\n]/, numbers]

    return body.split(delimiter).reduce((sum, num) => {
        const value = Number(num.trim())
        if (value < 0) throw new Error(`negatives not allowed: ${value}`)

        return Number.isFinite(value)
            ? sum + Math.round(value * PRECISION)
            : sum
    }, 0) / PRECISION
}
