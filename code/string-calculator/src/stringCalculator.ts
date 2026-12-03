export function add(numbers: string): number {
    if (!numbers) return 0

    const sum = numbers
        .split(/[,\n]/)
        .reduce((sum, num) => {
            const value = Number(num.trim())

            if (!Number.isFinite(value)) return sum

            return sum + Math.round(value * 100)
        }, 0)

    return sum / 100
}

