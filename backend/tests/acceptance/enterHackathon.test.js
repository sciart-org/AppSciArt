import { describe, it, expect } from 'vitest'
import {
  as,
  administrator,
  designer,
  facilitator,
  participant,
  anAnnouncedEdition,
  aScientistOf,
  aNotAnnouncedHackathon,
  anAnnouncedHackathon,
  aClosedHackathon,
  anOngoingHackathonAt,
  anEndedHackathon,
  socketAs,
  emit,
  nextEvent,
  serverCrashes,
  absenceOf,
  RECEIVED,
  NOT_RECEIVED
} from '../support/index.js'

const PARTICIPANT_UPDATES = 'ALL'

const MANAGEMENT_UPDATES = 'STAFF'

const NONEXISTENT_HACKATHON_ID = '00000000-0000-4000-8000-000000000000'

let updateCount = 0

const updater = () => facilitator(15)

const sendUpdate = async (hackathon, broadcast) => {
  updateCount += 1
  const api = await as(updater())
  const res = await api
    .put(`/hackathons/${hackathon.id}`)
    .query({ broadcast })
    .send({ location: `Granada ${updateCount}` })
  return res.status
}

const updateArrival = (socket) =>
  nextEvent(socket, 'hackathon:updated').then(() => RECEIVED, () => NOT_RECEIVED)

const updateAbsence = (socket) => absenceOf(socket, 'hackathon:updated')

const outcomeOfUpdate = async (socket, hackathon, broadcast, watch) => {
  const event = watch(socket)
  const updateStatus = await sendUpdate(hackathon, broadcast)
  return { updateStatus, event: await event }
}

const receivesUpdate = (socket, hackathon, broadcast) =>
  outcomeOfUpdate(socket, hackathon, broadcast, updateArrival)

const missesUpdate = (socket, hackathon, broadcast) =>
  outcomeOfUpdate(socket, hackathon, broadcast, updateAbsence)

const joinOutcomeOf = async (user, value) => {
  const socket = await socketAs(user)
  return emit(socket, 'join_hackathon_rooms', value)
}

const socketActingAs = async (user, hackathon, actingRoleName) => {
  const socket = await socketAs(user)
  await emit(socket, 'join_hackathon_rooms', hackathon.id, actingRoleName)
  return socket
}

const joinActingAsOutcomeOf = async (user, hackathon, actingRoleName) => {
  const socket = await socketAs(user)
  return emit(socket, 'join_hackathon_rooms', hackathon.id, actingRoleName)
}

const UPDATE_RECEIVED = { updateStatus: 200, event: RECEIVED }

const UPDATE_NOT_RECEIVED = { updateStatus: 200, event: NOT_RECEIVED }

const STAFF_MEMBERS = [
  ['a facilitator', () => facilitator(1)],
  ['a designer', () => designer(1)],
  ['an administrator', () => administrator(1)]
]

const MALFORMED_JOINS = [
  ['a value that is not an id', (socket) => emit(socket, 'join_hackathon_rooms', 'not-an-id')],
  ['no value', (socket) => emit(socket, 'join_hackathon_rooms')],
  ['a number', (socket) => emit(socket, 'join_hackathon_rooms', 42)]
]

describe('UC-047 · BRU-048 · who joins an ongoing hackathon', () => {
  it('UC-047 · BRU-048 · an enrolled participant who is not assisting joins and receives the participant updates', async () => {
    const user = participant(1)
    const hackathon = await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user, { hackathon })

    const outcome = await receivesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it('UC-047 · BRU-048 · an enrolled, assisting participant joins and receives the participant updates', async () => {
    const user = participant(2)
    const hackathon = await aClosedHackathon({ assisting: [user] })
    const socket = await socketAs(user, { hackathon })

    const outcome = await receivesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it('UC-047 · BRU-048 · an enrolled participant does not receive the management updates', async () => {
    const user = participant(3)
    const hackathon = await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user, { hackathon })

    const outcome = await missesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('UC-047 · BRU-048 · BRU-025 · an evaluator of the hackathon joins and receives the management updates', async () => {
    const evaluator = participant(4)
    const hackathon = await aClosedHackathon({ evaluators: [evaluator] })
    const socket = await socketAs(evaluator, { hackathon })

    const outcome = await receivesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it.each(STAFF_MEMBERS)('UC-047 · BRU-048 · %s joins and receives the management updates', async (_role, staffMember) => {
    const hackathon = await aClosedHackathon()
    const socket = await socketAs(staffMember(), { hackathon })

    const outcome = await receivesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })
})

describe('UC-047 · BRU-048 · who is refused', () => {
  it('UC-047 · BRU-048 · a registered user who is not enrolled gets an error message', async () => {
    const hackathon = await aClosedHackathon({ participants: [participant(1)] })

    const outcome = await joinOutcomeOf(participant(5), hackathon.id)

    expect(outcome).toBeRefused()
  })

  it('UC-047 · BRU-048 · a registered user who is not enrolled receives no participant updates', async () => {
    const hackathon = await aClosedHackathon({ participants: [participant(1)] })
    const socket = await socketAs(participant(5), { hackathon })

    const outcome = await missesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('UC-047 · BRU-048 · an inspiring scientist of the edition who is not enrolled gets an error message', async () => {
    const edition = await anAnnouncedEdition()
    const scientist = await aScientistOf(edition, participant(6))
    const hackathon = await aClosedHackathon({ edition })

    const outcome = await joinOutcomeOf(scientist, hackathon.id)

    expect(outcome).toBeRefused()
  })

  it('UC-047 · BRU-048 · an inspiring scientist of the edition who is not enrolled receives no participant updates', async () => {
    const edition = await anAnnouncedEdition()
    const scientist = await aScientistOf(edition, participant(7))
    const hackathon = await aClosedHackathon({ edition })
    const socket = await socketAs(scientist, { hackathon })

    const outcome = await missesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('UC-047 · BRU-048 · an evaluator of another hackathon gets an error message', async () => {
    const evaluator = participant(8)
    await aClosedHackathon({ evaluators: [evaluator] })
    const hackathon = await aClosedHackathon()

    const outcome = await joinOutcomeOf(evaluator, hackathon.id)

    expect(outcome).toBeRefused()
  })

  it('UC-047 · BRU-048 · an evaluator of another hackathon receives no participant updates of this one', async () => {
    const evaluator = participant(9)
    await aClosedHackathon({ evaluators: [evaluator] })
    const hackathon = await aClosedHackathon()
    const socket = await socketAs(evaluator, { hackathon })

    const outcome = await missesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('UC-047 · BRU-048 · an evaluator of another hackathon receives no management updates of this one', async () => {
    const evaluator = participant(10)
    await aClosedHackathon({ evaluators: [evaluator] })
    const hackathon = await aClosedHackathon()
    const socket = await socketAs(evaluator, { hackathon })

    const outcome = await missesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })
})

describe('UC-047 · when the hackathon can be joined', () => {
  it.each([
    ['PREPARING', (user) => aClosedHackathon({ participants: [user] })],
    ['TEAM_WORK', (user) => anOngoingHackathonAt('TEAM_WORK', { participants: [user] })]
  ])('UC-047 · an enrolled participant joins an ongoing hackathon in %s and receives the participant updates', async (_phase, ongoingHackathon) => {
    const user = participant(11)
    const hackathon = await ongoingHackathon(user)
    const socket = await socketAs(user, { hackathon })

    const outcome = await receivesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it.each([
    ['a not announced', () => aNotAnnouncedHackathon()],
    ['an announced', () => anAnnouncedHackathon()],
    ['an ended', () => anEndedHackathon()]
  ])('UC-047 · BRU-048 · a facilitator gets an error message joining %s hackathon', async (_state, hackathonNotOngoing) => {
    const hackathon = await hackathonNotOngoing()

    const outcome = await joinOutcomeOf(facilitator(2), hackathon.id)

    expect(outcome).toBeRefused()
  })

  it.each([
    ['an announced', (user) => anAnnouncedHackathon({ participants: [user] })],
    ['an ended', (user) => anEndedHackathon({ participants: [user] })]
  ])('UC-047 · an enrolled participant gets an error message joining %s hackathon', async (_state, hackathonNotOngoing) => {
    const user = participant(12)
    const hackathon = await hackathonNotOngoing(user)

    const outcome = await joinOutcomeOf(user, hackathon.id)

    expect(outcome).toBeRefused()
  })
})

describe('UC-047 · bad join requests', () => {
  it.each(MALFORMED_JOINS)('UC-047 · a join with %s gets an error message', async (_value, sendMalformedJoin) => {
    const user = participant(13)
    await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user)

    const outcome = await sendMalformedJoin(socket)

    expect(outcome).toBeRefused()
  })

  it.each(MALFORMED_JOINS)('UC-047 · a join with %s does not crash the server', async (_value, sendMalformedJoin) => {
    const user = participant(13)
    await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user)

    await sendMalformedJoin(socket)

    expect(await serverCrashes()).toEqual([])
  })

  it.each(MALFORMED_JOINS)('UC-047 · a socket that sends a join with %s receives no participant updates', async (_value, sendMalformedJoin) => {
    const user = participant(13)
    const hackathon = await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user)

    await sendMalformedJoin(socket)
    const outcome = await missesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('UC-047 · after a malformed join, the same socket joins the hackathon and receives its participant updates', async () => {
    const user = participant(14)
    const hackathon = await aClosedHackathon({ participants: [user] })
    const socket = await socketAs(user)
    await emit(socket, 'join_hackathon_rooms', 'not-an-id')

    await emit(socket, 'join_hackathon_rooms', hackathon.id)
    const outcome = await receivesUpdate(socket, hackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it('UC-047 · a join with the id of a hackathon that does not exist gets an error message', async () => {
    const outcome = await joinOutcomeOf(facilitator(3), NONEXISTENT_HACKATHON_ID)

    expect(outcome).toBeRefused()
  })
})

describe('UC-047 · joining another hackathon', () => {
  it('UC-047 · a socket that joins another hackathon no longer receives the first one\'s participant updates', async () => {
    const firstHackathon = await aClosedHackathon()
    const secondHackathon = await aClosedHackathon()
    const socket = await socketAs(facilitator(4), { hackathon: firstHackathon })

    await emit(socket, 'join_hackathon_rooms', secondHackathon.id)
    const outcome = await missesUpdate(socket, firstHackathon, PARTICIPANT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })
})

describe('BRU-001 · FRQ-003 · entering as one of several roles', () => {
  it.each([
    ['an enrolled facilitator', 'staff', () => facilitator(5), (user) => aClosedHackathon({ participants: [user] })],
    ['an enrolled evaluator', 'evaluator', () => participant(15), (user) => aClosedHackathon({ evaluators: [user], participants: [user] })]
  ])('BRU-001 · FRQ-003 · %s joining as %s receives the management updates', async (_who, actingRoleName, user, hackathonOf) => {
    const hackathon = await hackathonOf(user())
    const socket = await socketActingAs(user(), hackathon, actingRoleName)

    const outcome = await receivesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_RECEIVED)
  })

  it('BRU-001 · FRQ-003 · an enrolled facilitator joining as participant does not receive the management updates', async () => {
    const user = facilitator(6)
    const hackathon = await aClosedHackathon({ participants: [user] })
    const socket = await socketActingAs(user, hackathon, 'participant')

    const outcome = await missesUpdate(socket, hackathon, MANAGEMENT_UPDATES)

    expect(outcome).toEqual(UPDATE_NOT_RECEIVED)
  })

  it('BRU-001 · FRQ-003 · a participant joining as staff gets an error message', async () => {
    const user = participant(13)
    const hackathon = await aClosedHackathon({ participants: [user] })

    const outcome = await joinActingAsOutcomeOf(user, hackathon, 'staff')

    expect(outcome).toBeRefused()
  })

  it('BRU-001 · FRQ-003 · a join as an unknown role gets an error message', async () => {
    const user = facilitator(7)
    const hackathon = await aClosedHackathon({ participants: [user] })

    const outcome = await joinActingAsOutcomeOf(user, hackathon, 'admin')

    expect(outcome).toBeRefused()
  })
})
