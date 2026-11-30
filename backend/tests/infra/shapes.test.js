import { describe, expect, it } from 'vitest'
import { fieldsOutsideAllowed } from '../support/index.js'

describe('fieldsOutsideAllowed', () => {
  it('lists only the keys outside the allowed ones', () => {
    expect(fieldsOutsideAllowed({ id: 1, name: 'a', email: 'x' }, ['id', 'name'])).toEqual(['email'])
  })

  it('is empty when every key is allowed, even with allowed keys missing', () => {
    expect(fieldsOutsideAllowed({ id: 1 }, ['id', 'name'])).toEqual([])
  })
})
