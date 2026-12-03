
const PRECISION = 100_000

export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    const [delimiter, body] = numbers.startsWith('//')
        ? splitHeader(numbers)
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

function splitHeader(numbers: string): [string, string] {
    const headerEnd = numbers.indexOf('\n')
    const header = numbers.slice(2, headerEnd)
    const delimiter = header.startsWith('[') ? header.slice(1, -1) : header

    return [delimiter, numbers.slice(headerEnd + 1)]
}
