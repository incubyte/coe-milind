
const PRECISION = 100_000

export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    const [delimiters, body] = numbers.startsWith('//')
        ? splitHeader(numbers)
        : [[',', '\n'], numbers]

    const values = splitOnEach(body, delimiters)
        .map(num => Number(num.trim()))
        .filter(Number.isFinite)

    const negatives = values.filter(value => value < 0)
    if (negatives.length) throw new Error(`negatives not allowed: ${negatives.join(', ')}`)

    return values
        .filter(value => value <= 1000)
        .reduce((sum, value) => sum + Math.round(value * PRECISION), 0) / PRECISION
}

function splitHeader(numbers: string): [string[], string] {
    const headerEnd = numbers.indexOf('\n')
    const header = numbers.slice(2, headerEnd)
    const delimiters = header.startsWith('[') ? header.slice(1, -1).split('][') : [header]

    return [delimiters, numbers.slice(headerEnd + 1)]
}

function splitOnEach(text: string, delimiters: string[]): string[] {
    const longestFirst = [...delimiters].sort((a, b) => b.length - a.length)

    return longestFirst.reduce(
        (parts, delimiter) => parts.flatMap(part => part.split(delimiter)),
        [text],
    )
}
