import { describe, it, expect } from 'vitest'
import {
  as,
  facilitator,
  participant,
  anAnnouncedEdition,
  aPublishedSeed,
  anOngoingHackathonAt,
  aGroup,
  aTeam
} from '../support/index.js'

const READS = 5

const followingFacilitator = () => facilitator(1)

const firstVoice = () => participant(1)

const secondVoice = () => participant(2)

const firstSpeaker = () => participant(3)

const secondSpeaker = () => participant(4)

const DELIVERED_MAP = {
  nodes: [{ id: 'n1', position: { x: 0, y: 0 }, data: { label: 'Delivered idea' } }],
  edges: []
}

const DELIVERED_FLOWER = { title: 'Delivered flower' }

const groupsListOf = (hackathon) => `/hackathons/${hackathon.id}/clusters/1/exploring-groups`

const teamsListOf = (hackathon) => `/hackathons/${hackathon.id}/clusters/1/co-creation-teams`

const numbersById = (items) =>
  Array.isArray(items) ? Object.fromEntries(items.map((item) => [item.id, item.number])) : items

const numbersRead = async (user, path) => {
  const res = await (await as(user)).get(path)
  return { status: res.status, numbers: numbersById(res.body) }
}

const readsOf = async (user, path) => {
  const reads = []
  for (let read = 0; read < READS; read++) reads.push(await numbersRead(user, path))
  return reads
}

const firstListedOf = async (user, path) => {
  const res = await (await as(user)).get(path)
  return Array.isArray(res.body) ? res.body[0] : undefined
}

const twoSeedsOf = async (edition) => [await aPublishedSeed({ edition }), await aPublishedSeed({ edition })]

const aHackathonWithTwoGroups = async () => {
  const edition = await anAnnouncedEdition()
  const [firstSeed, secondSeed] = await twoSeedsOf(edition)
  const hackathon = await anOngoingHackathonAt('GROUP_WORK', {
    edition,
    seeds: [firstSeed, secondSeed],
    assisting: [firstVoice(), secondVoice()]
  })
  const createdAt = new Date()
  await aGroup({ hackathon, seed: firstSeed, members: [firstVoice()], voice: firstVoice(), createdAt })
  await aGroup({ hackathon, seed: secondSeed, members: [secondVoice()], voice: secondVoice(), createdAt })
  const voiceBySeedId = { [firstSeed.id]: firstVoice(), [secondSeed.id]: secondVoice() }
  return { hackathon, voiceBySeedId }
}

const aHackathonWithTwoTeams = async () => {
  const edition = await anAnnouncedEdition()
  const [firstSeed, secondSeed] = await twoSeedsOf(edition)
  const hackathon = await anOngoingHackathonAt('TEAM_WORK', {
    edition,
    seeds: [firstSeed, secondSeed],
    assisting: [firstSpeaker(), secondSpeaker()]
  })
  const createdAt = new Date()
  await aTeam({ hackathon, seed: firstSeed, members: [firstSpeaker()], speaker: firstSpeaker(), number: 1, flowerState: 'IN_PROGRESS', createdAt })
  await aTeam({ hackathon, seed: secondSeed, members: [secondSpeaker()], speaker: secondSpeaker(), number: 2, flowerState: 'IN_PROGRESS', createdAt })
  const speakerBySeedId = { [firstSeed.id]: firstSpeaker(), [secondSeed.id]: secondSpeaker() }
  return { hackathon, speakerBySeedId }
}

const deliveryStatusOfMap = async (voice, groupId) => {
  const res = await (await as(voice)).patch(`/exploring-groups/${groupId}/conceptual-map/submit`).send(DELIVERED_MAP)
  return res.status
}

const deliveryStatusOfFlower = async (speaker, teamId) => {
  const res = await (await as(speaker)).patch(`/co-creation-teams/${teamId}/flower/submit`).send(DELIVERED_FLOWER)
  return res.status
}

describe('UC-059 · D-063 · group numbers stay the same', () => {
  it('UC-059 · D-063 · the facilitator gets the same number for each group on every read', async () => {
    const { hackathon } = await aHackathonWithTwoGroups()

    const reads = await readsOf(followingFacilitator(), groupsListOf(hackathon))

    expect(reads).toEqual(Array(READS).fill(reads[0]))
  })

  it('UC-059 · D-063 · the facilitator gets a different number for each of the two groups', async () => {
    const { hackathon } = await aHackathonWithTwoGroups()

    const { numbers } = await numbersRead(followingFacilitator(), groupsListOf(hackathon))

    const [first, second] = Object.values(numbers ?? {})
    expect(first).not.toEqual(second)
  })

  it('UC-059 · D-063 · after the voice of the first listed group delivers its map, each group keeps its number', async () => {
    const { hackathon, voiceBySeedId } = await aHackathonWithTwoGroups()
    const before = await numbersRead(followingFacilitator(), groupsListOf(hackathon))
    const deliveringGroup = await firstListedOf(followingFacilitator(), groupsListOf(hackathon))

    const delivery = await deliveryStatusOfMap(voiceBySeedId[deliveringGroup.seedId], deliveringGroup.id)

    const after = await numbersRead(followingFacilitator(), groupsListOf(hackathon))
    expect({ delivery, ...after }).toEqual({ delivery: 200, ...before })
  })

  it('UC-059 · D-063 · a group member gets the same number for each group as the facilitator', async () => {
    const { hackathon } = await aHackathonWithTwoGroups()
    const facilitatorRead = await numbersRead(followingFacilitator(), groupsListOf(hackathon))

    const memberRead = await numbersRead(firstVoice(), groupsListOf(hackathon))

    expect(memberRead).toEqual(facilitatorRead)
  })
})

describe('UC-062 · D-063 · team numbers stay the same', () => {
  it('UC-062 · D-063 · the facilitator gets the same number for each team on every read', async () => {
    const { hackathon } = await aHackathonWithTwoTeams()

    const reads = await readsOf(followingFacilitator(), teamsListOf(hackathon))

    expect(reads).toEqual(Array(READS).fill(reads[0]))
  })

  it('UC-062 · D-063 · the facilitator gets a different number for each of the two teams', async () => {
    const { hackathon } = await aHackathonWithTwoTeams()

    const { numbers } = await numbersRead(followingFacilitator(), teamsListOf(hackathon))

    const [first, second] = Object.values(numbers ?? {})
    expect(first).not.toEqual(second)
  })

  it('UC-062 · D-063 · after the speaker of the first listed team delivers its flower, each team keeps its number', async () => {
    const { hackathon, speakerBySeedId } = await aHackathonWithTwoTeams()
    const before = await numbersRead(followingFacilitator(), teamsListOf(hackathon))
    const deliveringTeam = await firstListedOf(followingFacilitator(), teamsListOf(hackathon))

    const delivery = await deliveryStatusOfFlower(speakerBySeedId[deliveringTeam.seed.id], deliveringTeam.id)

    const after = await numbersRead(followingFacilitator(), teamsListOf(hackathon))
    expect({ delivery, ...after }).toEqual({ delivery: 200, ...before })
  })
})
