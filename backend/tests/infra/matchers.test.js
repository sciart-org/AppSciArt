import { describe, expect, it } from 'vitest'

const refused = { event: 'watch_group', answer: undefined, errorMessage: 'Not allowed' }

const accepted = { event: 'watch_group', answer: 'ok', errorMessage: undefined }

describe('toBeRefused', () => {
  it('passes when the server sent error_message', () => {
    expect(refused).toBeRefused()
  })

  it('fails when the server sent no error_message, naming the event and the answer', () => {
    expect(() => expect(accepted).toBeRefused())
      .toThrow('expected "watch_group" to be refused with error_message, but the server sent none and answered "ok"')
  })

  it('.not passes when the server sent no error_message', () => {
    expect(accepted).not.toBeRefused()
  })

  it('.not fails when the server sent error_message, quoting it', () => {
    expect(() => expect(refused).not.toBeRefused())
      .toThrow('expected "watch_group" to be accepted, but the server sent error_message "Not allowed"')
  })

  it('fails on anything that is not what emit resolves to', () => {
    expect(() => expect('Not allowed').toBeRefused())
      .toThrow('toBeRefused expects what emit() resolves to, received "Not allowed"')
  })
})
