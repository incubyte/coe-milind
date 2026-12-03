export function add(numbers: string): number {
    if (numbers === '') return 0

    const sum = numbers
        .split(',')
        .filter(num => num.trim() !== '')
        .reduce((sum, num) => {
            return sum + Math.round(parseFloat(num) * 100)
        }, 0)

    return sum / 100
}
