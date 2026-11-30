import { EventEmitter } from 'events'
import { describe, expect, it } from 'vitest'
import { socketAs, emit, nextEvent, noEventArrives, arrivalOf, absenceOf, RECEIVED, NOT_RECEIVED, participant, facilitator, as, aClosedHackathon, forgedTokens } from '../support/index.js'

describe('socket client', () => {
  it('socketAs(user) connects to the running app with that user\'s token', async () => {
    const socket = await socketAs(participant(1))

    expect(socket.connected).toBe(true)
  })

  it('socketAs(user) sends the token in the auth payload', async () => {
    const socket = await socketAs(participant(1))

    expect(socket.auth).toEqual({ token: expect.any(String) })
  })

  it('socketAs(user, { hackathon }) joins that hackathon\'s rooms before it resolves', async () => {
    const hackathon = await aClosedHackathon()
    const socket = await socketAs(facilitator(1), { hackathon })
    const update = nextEvent(socket, 'hackathon:updated')
    const api = await as(facilitator(1))

    await api.put(`/hackathons/${hackathon.id}`).query({ broadcast: 'ALL' }).send({ location: 'Granada' })

    expect(await update).toMatchObject({ id: hackathon.id })
  })
})

describe('socket event helpers', () => {
  it('nextEvent resolves with the payload of the next event', async () => {
    const socket = new EventEmitter()
    const received = nextEvent(socket, 'presenting_group')

    socket.emit('presenting_group', { groupId: 'g1' })

    expect(await received).toEqual({ groupId: 'g1' })
  })

  it('nextEvent resolves with every argument when the event carries several', async () => {
    const socket = new EventEmitter()
    const received = nextEvent(socket, 'map_update')

    socket.emit('map_update', 'room-1', { nodes: [] })

    expect(await received).toEqual(['room-1', { nodes: [] }])
  })

  it('nextEvent rejects when the event does not arrive in time', async () => {
    const socket = new EventEmitter()

    await expect(nextEvent(socket, 'never_sent', 50)).rejects.toThrow('No "never_sent" event within 50 ms')
  })

  it('noEventArrives is true when the event does not arrive in time', async () => {
    const socket = new EventEmitter()

    expect(await noEventArrives(socket, 'never_sent', 50)).toBe(true)
  })

  it('noEventArrives is false when the event arrives in time', async () => {
    const socket = new EventEmitter()
    const silence = noEventArrives(socket, 'sent', 200)

    socket.emit('sent')

    expect(await silence).toBe(false)
  })
})

const fakeSocket = ({ answer, errorMessage, answers = true }) => {
  const socket = new EventEmitter()
  socket.timeout = () => ({
    emitWithAck: async () => {
      if (errorMessage) socket.emit('error_message', errorMessage)
      if (!answers) throw new Error('operation has timed out')
      return answer
    }
  })
  return socket
}

describe('emit', () => {
  it('emit gives the event and the server\'s answer', async () => {
    const socket = fakeSocket({ answer: { saved: true } })

    expect(await emit(socket, 'update_nodes', [])).toEqual({ event: 'update_nodes', answer: { saved: true }, errorMessage: undefined })
  })

  it('emit gives no answer when none arrives in time', async () => {
    const socket = fakeSocket({ answers: false })

    expect(await emit(socket, 'update_nodes', [])).toEqual({ event: 'update_nodes', answer: undefined, errorMessage: undefined })
  })

  it('emit records the error_message the server sends before answering', async () => {
    const socket = await socketAs(participant(1))

    const outcome = await emit(socket, 'join_hackathon_rooms', 'not-an-id')

    expect(typeof outcome.errorMessage).toBe('string')
  })

  it('emit records no error_message when the server accepts the event', async () => {
    const hackathon = await aClosedHackathon()
    const socket = await socketAs(facilitator(1))

    const outcome = await emit(socket, 'join_hackathon_rooms', hackathon.id)

    expect(outcome.errorMessage).toBeUndefined()
  })

  it('emit stops listening for error_message once answered', async () => {
    const socket = fakeSocket({ answer: 'ok' })

    await emit(socket, 'update_nodes', [])

    expect(socket.listenerCount('error_message')).toBe(0)
  })
})

describe('refused connection', () => {
  it('a refused socketAs names the server\'s reason', async () => {
    await expect(socketAs(participant(1), { token: forgedTokens.garbage() }))
      .rejects.toThrow(/^real-time connection refused: .+/)
  })
})

describe('arrival helpers', () => {
  it('arrivalOf gives the payload of the event', async () => {
    const socket = new EventEmitter()
    const arrival = arrivalOf(socket, 'presenting_group')

    socket.emit('presenting_group', { groupId: 'g1' })

    expect(await arrival).toEqual({ groupId: 'g1' })
  })

  it('arrivalOf gives NOT_RECEIVED when the event does not arrive in time', async () => {
    const socket = new EventEmitter()

    expect(await arrivalOf(socket, 'never_sent')).toBe(NOT_RECEIVED)
  })

  it('absenceOf gives NOT_RECEIVED when the event does not arrive within its wait', async () => {
    const socket = new EventEmitter()

    expect(await absenceOf(socket, 'never_sent')).toBe(NOT_RECEIVED)
  })

  it('absenceOf gives RECEIVED when the event arrives', async () => {
    const socket = new EventEmitter()
    const absence = absenceOf(socket, 'sent')

    socket.emit('sent')

    expect(await absence).toBe(RECEIVED)
  })
})
