import { describe, it, expect } from 'vitest'
import { add } from './stringCalculator'

describe('add', () => {
    it('should return 0 for an empty string', () => {
        expect(add('')).toBe(0)
    })

    it('should return same number for a single number string', () => {
        expect(add('7')).toBe(7)
    })

    it('should return the sum of two numbers', () => {
        expect(add('5,9')).toBe(14)
    })

    it('should return sum of three numbers', () => {
        expect(add('1,2,3')).toBe(6)
    })

    it('should return sum of multiple numbers', () => {
        expect(add('1,2,3,4,5')).toBe(15)
    })

    it('should throw for a negative number', () => {
        expect(() => add('1,-2')).toThrow('negatives not allowed: -2')
    })

    it('should list every negative number in the error', () => {
        expect(() => add('-1,2,-3')).toThrow('negatives not allowed: -1, -3')
    })

    it('should handle numbers with spaces', () => {
        expect(add(' 1 , 2 , 3 ')).toBe(6)
    })

    it('should include 1000 in the sum', () => {
        expect(add('2,1000')).toBe(1002)
    })

    it('should ignore numbers bigger than 1000', () => {
        expect(add('2,1001')).toBe(2)
    })

    it('should ignore every number bigger than 1000', () => {
        expect(add('1000,2000,3000')).toBe(1000)
    })

    it('should handle numbers with leading zeros', () => {
        expect(add('005,007,007')).toBe(19)
    })

    it('should handle numbers with decimal points', () => {
        expect(add('0.1,0.2')).toBe(0.3)
        expect(add('1.5,2.6')).toBe(4.1)
    })

    it('should handle trailing commas', () => {
        expect(add('1,2,')).toBe(3)
    })

    it('should handle multiple commas', () => {
        expect(add('1,,2,,3')).toBe(6)
    })

    it('should handle undefined, null or boolean values', () => {
        expect(add(undefined as unknown as string)).toBe(0)
        expect(add(null as unknown as string)).toBe(0)
    })

    it('should handle non-numeric values', () => {
        expect(add('1,2,abc')).toBe(3)
        expect(add('1,2,true')).toBe(3)
        expect(add('1,2,false')).toBe(3)
    })

    it('should handle numbers with different decimal places', () => {
        expect(add('0.1,0.02,0.03')).toBe(0.15)
        expect(add('0.1,0.02,0.003')).toBe(0.123)
        expect(add('0.1,0.02,0.0003')).toBe(0.1203)
    })

    it('should handle with /n as a delimiter', () => {
        expect(add('1\n2,3')).toBe(6)
        expect(add('1\n2\n3')).toBe(6)
        expect(add('1,2\n3')).toBe(6)
    })

    it('should handle with /n as a delimiter and empty lines', () => {
        expect(add('1\n2\n\n3')).toBe(6)
        expect(add('1\n\n2\n3')).toBe(6)
        expect(add('\n1\n2\n3')).toBe(6)
    })

    it('should handle with objects, booleans and arrays as input', () => {
        expect(add({} as unknown as string)).toBe(0)
        expect(add([] as unknown as string)).toBe(0)
        expect(add(true as unknown as string)).toBe(0)
        expect(add(false as unknown as string)).toBe(0)
    })

    it('should handle string with numbers, array, boolean, object', () => {
        expect(add('1,2,3,[1,2],true,{}')).toBe(6)
    })

    it('should return 0 for number as input', () => {
        expect(add(123 as unknown as string)).toBe(0)
    })

    it('should return 0 for -0', () => {
        expect(add('-0')).toBe(0)
    })

    it('should ignore huge numbers', () => {
        expect(add('999999999,1')).toBe(1)
    })

    it('should sum numbers separated by a custom delimiter', () => {
        expect(add('//;\n1;2')).toBe(3)
    })

    it('should sum numbers separated by a custom delimiter of any length', () => {
        expect(add('//[***]\n1***2***3')).toBe(6)
    })

    it('should sum numbers separated by several custom delimiters', () => {
        expect(add('//[*][%]\n1*2%3')).toBe(6)
    })

    it('should match the longest delimiter first when delimiters overlap', () => {
        expect(add('//[*][*%]\n1*%2*3')).toBe(6)
    })
})