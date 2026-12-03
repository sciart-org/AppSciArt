import { describe, it, expect } from 'vitest'
import {
  facilitator,
  participant,
  anAnnouncedEdition,
  aPublishedSeed,
  anOngoingHackathonAt,
  aGroup,
  socketAs,
  emit,
  serverCrashes,
  arrivalOf,
  absenceOf,
  NOT_RECEIVED
} from '../support/index.js'

const RATING = 4

const CHANGED_RATING = 2.5

const assistingInNoGroup = () => participant(1)

const firstGroupMember = () => participant(2)

const secondGroupMember = () => participant(3)

const notAssisting = () => participant(4)

const facilitatorOpeningRatings = () => facilitator(1)

const staffObserver = () => facilitator(2)

const staffReader = () => facilitator(3)

const EVALUATORS = {
  receiving: () => participant(5),
  reading: () => participant(6),
  submittingRefused: () => participant(7),
  submittingUnheard: () => participant(8),
  submittingUnrecorded: () => participant(9)
}

const aRatingsHackathon = async ({ evaluator } = {}) => {
  const edition = await anAnnouncedEdition()
  const firstSeed = await aPublishedSeed({ edition })
  const secondSeed = await aPublishedSeed({ edition })
  const hackathon = await anOngoingHackathonAt('GROUP_PRESENTATION', {
    edition,
    seeds: [firstSeed, secondSeed],
    participants: [notAssisting()],
    assisting: [assistingInNoGroup(), firstGroupMember(), secondGroupMember()],
    evaluators: evaluator ? [evaluator] : []
  })
  await aGroup({ hackathon, seed: firstSeed, members: [firstGroupMember()] })
  await aGroup({ hackathon, seed: secondSeed, members: [secondGroupMember()] })
  return { hackathon, seeds: [firstSeed, secondSeed] }
}

const ratingsFor = (seeds, rating = RATING) => seeds.map((seed) => ({ seedId: seed.id, rating }))

const bySeed = (list) =>
  Array.isArray(list) ? [...list].sort((a, b) => String(a?.seedId).localeCompare(String(b?.seedId))) : list

const openRatings = async (hackathon) => {
  const socket = await socketAs(facilitatorOpeningRatings(), { hackathon })
  await emit(socket, 'enable_ratings_submission')
  return socket
}

const entryOf = (payload, user) =>
  payload === NOT_RECEIVED ? NOT_RECEIVED : { [user.id]: bySeed(payload?.[user.id]) }

const expectedEntry = (user, list) => ({ ratings: { [user.id]: bySeed(list) } })

const noEntry = (user) => ({ ratings: { [user.id]: undefined } })

const submit = (socket, list) => emit(socket, 'submit_ratings', list)

const ratingsReceivedBy = async (receiver, sender, user, list) => {
  const arrival = arrivalOf(receiver, 'ratings')
  await submit(sender, list)
  return { ratings: entryOf(await arrival, user) }
}

const ratingsMissedBy = async (receiver, sender, list) => {
  const absence = absenceOf(receiver, 'ratings')
  await submit(sender, list)
  return { ratings: await absence }
}

const ratingsReadBy = async (reader, user) => {
  const arrival = arrivalOf(reader, 'ratings')
  await emit(reader, 'get_ratings')
  return { ratings: entryOf(await arrival, user) }
}

const ratingsOf = async (hackathon, user) =>
  ratingsReadBy(await socketAs(staffReader(), { hackathon }), user)

const submittedBy = async (hackathon, user, list) => {
  const socket = await socketAs(user, { hackathon })
  await submit(socket, list)
  return socket
}

describe('UC-052 · a participant submits their seed ratings', () => {
  it('UC-052 · UC-050 · the joined facilitator receives the ratings a participant submitted for every group\'s seed', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })
    const list = ratingsFor(seeds)

    const outcome = await ratingsReceivedBy(receiver, sender, assistingInNoGroup(), list)

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })

  it('UC-052 · BRU-025 · the joined evaluator receives the ratings a participant submitted', async () => {
    const evaluator = EVALUATORS.receiving()
    const { hackathon, seeds } = await aRatingsHackathon({ evaluator })
    const receiver = await socketAs(evaluator, { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })
    const list = ratingsFor(seeds)

    const outcome = await ratingsReceivedBy(receiver, sender, assistingInNoGroup(), list)

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })

  it('UC-052 · UC-057 · an enrolled participant who is not assisting submits their ratings', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(notAssisting(), { hackathon })
    const list = ratingsFor(seeds)

    const outcome = await ratingsReceivedBy(receiver, sender, notAssisting(), list)

    expect(outcome).toEqual(expectedEntry(notAssisting(), list))
  })

  it('UC-052 · BRU-023 · a participant submits a rating for their own group\'s seed', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(firstGroupMember(), { hackathon })
    const list = ratingsFor(seeds)

    const outcome = await ratingsReceivedBy(receiver, sender, firstGroupMember(), list)

    expect(outcome).toEqual(expectedEntry(firstGroupMember(), list))
  })
})

describe('UC-052 · reading submitted ratings', () => {
  it('UC-052 · a facilitator reads the ratings a participant submitted', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const list = ratingsFor(seeds)
    await submittedBy(hackathon, assistingInNoGroup(), list)
    const reader = await socketAs(staffReader(), { hackathon })

    const outcome = await ratingsReadBy(reader, assistingInNoGroup())

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })

  it('UC-052 · BRU-025 · an evaluator reads the ratings a participant submitted', async () => {
    const evaluator = EVALUATORS.reading()
    const { hackathon, seeds } = await aRatingsHackathon({ evaluator })
    await openRatings(hackathon)
    const list = ratingsFor(seeds)
    await submittedBy(hackathon, assistingInNoGroup(), list)
    const reader = await socketAs(evaluator, { hackathon })

    const outcome = await ratingsReadBy(reader, assistingInNoGroup())

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })

  it('UC-052 · a participant\'s request for the ratings gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await submittedBy(hackathon, assistingInNoGroup(), ratingsFor(seeds))

    const outcome = await emit(socket, 'get_ratings')

    expect(outcome).toBeRefused()
  })
})

describe('UC-052 · a submission before ratings open is refused', () => {
  it('UC-052 · a submission before ratings open gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, ratingsFor(seeds))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · a submission before ratings open reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · after a submission before ratings open, a facilitator reads no ratings of that participant', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await submittedBy(hackathon, assistingInNoGroup(), ratingsFor(seeds))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })
})

describe('UC-052 · a submission without a rating for every group\'s seed is refused', () => {
  it('UC-052 · a submission missing a group\'s seed gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, ratingsFor([seeds[0]]))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · a submission missing a group\'s seed reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor([seeds[0]]))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · after a submission missing a group\'s seed, a facilitator reads no ratings of that participant', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    await submittedBy(hackathon, assistingInNoGroup(), ratingsFor([seeds[0]]))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })
})

describe('UC-052 · BRU-042 · a second submission is refused', () => {
  it('UC-052 · BRU-042 · a second submission gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await submittedBy(hackathon, assistingInNoGroup(), ratingsFor(seeds))

    const outcome = await submit(socket, ratingsFor(seeds, CHANGED_RATING))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · BRU-042 · a second submission reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })
    await ratingsReceivedBy(receiver, sender, assistingInNoGroup(), ratingsFor(seeds))

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor(seeds, CHANGED_RATING))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · BRU-042 · after a second submission, a facilitator still reads the first ratings', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const first = ratingsFor(seeds)
    const socket = await submittedBy(hackathon, assistingInNoGroup(), first)
    await submit(socket, ratingsFor(seeds, CHANGED_RATING))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), first))
  })
})

describe('UC-052 · BRU-025 · an evaluator\'s submission is refused', () => {
  it('UC-052 · BRU-025 · an evaluator\'s submission gets an error message', async () => {
    const evaluator = EVALUATORS.submittingRefused()
    const { hackathon, seeds } = await aRatingsHackathon({ evaluator })
    await openRatings(hackathon)
    const socket = await socketAs(evaluator, { hackathon })

    const outcome = await submit(socket, ratingsFor(seeds))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · BRU-025 · an evaluator\'s submission reaches no staff member', async () => {
    const evaluator = EVALUATORS.submittingUnheard()
    const { hackathon, seeds } = await aRatingsHackathon({ evaluator })
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(evaluator, { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · BRU-025 · after an evaluator\'s submission, a facilitator reads no ratings of that evaluator', async () => {
    const evaluator = EVALUATORS.submittingUnrecorded()
    const { hackathon, seeds } = await aRatingsHackathon({ evaluator })
    await openRatings(hackathon)
    await submittedBy(hackathon, evaluator, ratingsFor(seeds))

    const outcome = await ratingsOf(hackathon, evaluator)

    expect(outcome).toEqual(noEntry(evaluator))
  })
})

describe('UC-052 · a facilitator\'s submission is refused', () => {
  it('UC-052 · a facilitator\'s submission gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const socket = await openRatings(hackathon)

    const outcome = await submit(socket, ratingsFor(seeds))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · a facilitator\'s submission reaches no other staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    const sender = await openRatings(hackathon)

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · after a facilitator\'s submission, a facilitator reads no ratings of that facilitator', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const socket = await openRatings(hackathon)
    await submit(socket, ratingsFor(seeds))

    const outcome = await ratingsOf(hackathon, facilitatorOpeningRatings())

    expect(outcome).toEqual(noEntry(facilitatorOpeningRatings()))
  })
})

const repeatingFirstSeed = (seeds) => ratingsFor([seeds[0], seeds[0]])

const replacingSecondSeedWith = (seeds, outsideSeed) => ratingsFor([seeds[0], outsideSeed])

describe('UC-052 · a submission that repeats a group\'s seed in place of another\'s is refused', () => {
  it('UC-052 · a submission repeating a group\'s seed in place of another\'s gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, repeatingFirstSeed(seeds))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · a submission repeating a group\'s seed in place of another\'s reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, repeatingFirstSeed(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · after a submission repeating a group\'s seed in place of another\'s, a facilitator reads no ratings of that participant', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    await submittedBy(hackathon, assistingInNoGroup(), repeatingFirstSeed(seeds))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })
})

describe('UC-052 · a submission that replaces a group\'s seed with a seed outside the hackathon is refused', () => {
  it('UC-052 · a submission replacing a group\'s seed with a seed outside the hackathon gets an error message', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const outsideSeed = await aPublishedSeed()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, replacingSecondSeedWith(seeds, outsideSeed))

    expect(outcome).toBeRefused()
  })

  it('UC-052 · a submission replacing a group\'s seed with a seed outside the hackathon reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const outsideSeed = await aPublishedSeed()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, replacingSecondSeedWith(seeds, outsideSeed))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it('UC-052 · after a submission replacing a group\'s seed with a seed outside the hackathon, a facilitator reads no ratings of that participant', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const outsideSeed = await aPublishedSeed()
    await openRatings(hackathon)
    await submittedBy(hackathon, assistingInNoGroup(), replacingSecondSeedWith(seeds, outsideSeed))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })
})

const OFF_SCALE_RATINGS = [0, 5.5, 3.2, -1]

const ratingTheSeeds = (seeds, firstRating, secondRating) => [
  { seedId: seeds[0].id, rating: firstRating },
  { seedId: seeds[1].id, rating: secondRating }
]

describe('UC-052 · UC-050 · a submission with a rating off the scale is refused', () => {
  it.each(OFF_SCALE_RATINGS)('UC-052 · UC-050 · a submission rating a seed %s gets an error message', async (offScale) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, ratingTheSeeds(seeds, offScale, RATING))

    expect(outcome).toBeRefused()
  })

  it.each(OFF_SCALE_RATINGS)('UC-052 · UC-050 · a submission rating a seed %s reaches no staff member', async (offScale) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, ratingTheSeeds(seeds, offScale, RATING))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it.each(OFF_SCALE_RATINGS)('UC-052 · UC-050 · after a submission rating a seed %s, a facilitator reads no ratings of that participant', async (offScale) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    await submittedBy(hackathon, assistingInNoGroup(), ratingTheSeeds(seeds, offScale, RATING))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })
})

describe('UC-052 · UC-050 · ratings on the scale are accepted', () => {
  it('UC-052 · UC-050 · the joined facilitator receives ratings of 0.5 and 5, the ends of the scale', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })
    const list = ratingTheSeeds(seeds, 0.5, 5)

    const outcome = await ratingsReceivedBy(receiver, sender, assistingInNoGroup(), list)

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })

  it('UC-052 · UC-050 · the joined facilitator receives ratings of 1.5 and 3, a half star and a whole star', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })
    const list = ratingTheSeeds(seeds, 1.5, 3)

    const outcome = await ratingsReceivedBy(receiver, sender, assistingInNoGroup(), list)

    expect(outcome).toEqual(expectedEntry(assistingInNoGroup(), list))
  })
})

const MALFORMED_SUBMISSIONS = [
  ['a value that is not a list', () => 'not a list'],
  ['a seedId that is not an id', (seeds) => [{ seedId: 'not an id', rating: RATING }, { seedId: seeds[1].id, rating: RATING }]],
  ['a rating that is not a number', (seeds) => [{ seedId: seeds[0].id, rating: 'high' }, { seedId: seeds[1].id, rating: RATING }]]
]

const EVENTS_NEEDING_A_HACKATHON = [
  ['submit_ratings', assistingInNoGroup, (socket, seeds) => submit(socket, ratingsFor(seeds))],
  ['get_ratings', staffReader, (socket) => emit(socket, 'get_ratings')]
]

describe('UC-052 · bad rating requests', () => {
  it.each(MALFORMED_SUBMISSIONS)('UC-052 · a submission with %s gets an error message', async (_value, malformed) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await submit(socket, malformed(seeds))

    expect(outcome).toBeRefused()
  })

  it.each(MALFORMED_SUBMISSIONS)('UC-052 · a submission with %s does not crash the server', async (_value, malformed) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    const socket = await socketAs(assistingInNoGroup(), { hackathon })

    await submit(socket, malformed(seeds))

    expect(await serverCrashes()).toEqual([])
  })

  it.each(MALFORMED_SUBMISSIONS)('UC-052 · a submission with %s reaches no staff member', async (_value, malformed) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup(), { hackathon })

    const outcome = await ratingsMissedBy(receiver, sender, malformed(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it.each(MALFORMED_SUBMISSIONS)('UC-052 · after a submission with %s, a facilitator reads no ratings of that participant', async (_value, malformed) => {
    const { hackathon, seeds } = await aRatingsHackathon()
    await openRatings(hackathon)
    await submittedBy(hackathon, assistingInNoGroup(), malformed(seeds))

    const outcome = await ratingsOf(hackathon, assistingInNoGroup())

    expect(outcome).toEqual(noEntry(assistingInNoGroup()))
  })

  it('UC-052 · submit_ratings from a socket that joined no hackathon reaches no staff member', async () => {
    const { hackathon, seeds } = await aRatingsHackathon()
    const receiver = await socketAs(staffObserver(), { hackathon })
    await openRatings(hackathon)
    const sender = await socketAs(assistingInNoGroup())

    const outcome = await ratingsMissedBy(receiver, sender, ratingsFor(seeds))

    expect(outcome).toEqual({ ratings: NOT_RECEIVED })
  })

  it.each(EVENTS_NEEDING_A_HACKATHON)('UC-052 · %s from a socket that joined no hackathon gets an error message', async (_event, user, send) => {
    const { seeds } = await aRatingsHackathon()
    const socket = await socketAs(user())

    const outcome = await send(socket, seeds)

    expect(outcome).toBeRefused()
  })

  it.each(EVENTS_NEEDING_A_HACKATHON)('UC-052 · %s from a socket that joined no hackathon does not crash the server', async (_event, user, send) => {
    const { seeds } = await aRatingsHackathon()
    const socket = await socketAs(user())

    await send(socket, seeds)

    expect(await serverCrashes()).toEqual([])
  })
})
