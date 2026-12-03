import { describe, it, expect } from 'vitest'
import { cn } from './utils'

// Set-up check for Vitest. Real rule tests (days, tracker, growth...) arrive in step 3.
describe('cn', () => {
  it('merges class names and lets the later Tailwind class win', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})
