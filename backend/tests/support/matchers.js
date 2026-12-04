const isEmitOutcome = (received) =>
  typeof received === 'object' && received !== null && 'event' in received && 'answer' in received

function toBeRefused (received) {
  if (!isEmitOutcome(received)) {
    return {
      pass: false,
      message: () => `toBeRefused expects what emit() resolves to, received ${this.utils.stringify(received)}`
    }
  }
  const { event, answer, errorMessage } = received
  const pass = typeof errorMessage === 'string'
  return {
    pass,
    message: () => pass
      ? `expected "${event}" to be accepted, but the server sent error_message ${this.utils.stringify(errorMessage)}`
      : `expected "${event}" to be refused with error_message, but the server sent none and answered ${this.utils.stringify(answer)}`
  }
}

export const socketMatchers = { toBeRefused }
