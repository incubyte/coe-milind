
const PRECISION = 100_000

export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    const [delimiter, body] = numbers.startsWith('//')
        ? [numbers[2], numbers.slice(4)]
        : [/[,\n]/, numbers]

    const values = body.split(delimiter)
        .map(num => Number(num.trim()))
        .filter(Number.isFinite)

    const negatives = values.filter(value => value < 0)
    if (negatives.length) throw new Error(`negatives not allowed: ${negatives.join(', ')}`)

    return values
        .filter(value => value <= 1000)
        .reduce((sum, value) => sum + Math.round(value * PRECISION), 0) / PRECISION
}
