import { describe, it, expect } from 'vitest'
import { add } from './stringCalculator'

describe('add', () => {
    it('should return 0 for an empty string', () => {
        expect(add('')).toBe(0)
    })
})

