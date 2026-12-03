export function add(numbers: string): number {
    if (numbers === '') return 0
    let num1 = numbers.split(',')[0]
    let num2 = numbers.split(',')?.[1]
    return parseInt(num1) + parseInt(num2 || '0')

}
   