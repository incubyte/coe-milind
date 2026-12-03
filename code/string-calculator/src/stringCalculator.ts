export function add(numbers: unknown): number {
    if (typeof numbers !== 'string' || !numbers) return 0

    const precision = 100000

    const sum = numbers
        .split(/[,\n]/)
        .reduce((sum, num) => {
            const value = Number(num.trim())

            if (!Number.isFinite(value)) return sum

            return sum + Math.round(value * precision)
        }, 0)

    return sum / precision
}



