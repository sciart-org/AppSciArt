import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import {
  asGuest,
  as,
  designer,
  anEdition,
  driveFiles,
  revokeDriveAccess,
  restoreDriveAccess,
  productionApp,
  drive,
  FAKE_DRIVE_ROOT_FOLDER_ID,
  setDriveRootFolder,
  removeDriveRootFolder
} from '../support/index.js'

const EDITION_YEAR = 2026

const MENTIONS_DRIVE = 'Drive'

const ASKS_TO_REAUTHORISE = /re-?authori[sz]/i

const GENERIC_ERROR_MESSAGE = 'Internal Server Error'

const namesOf = (editions) => editions.map((edition) => edition.name)

const idsOf = (editions) => editions.map((edition) => edition.id)

const countOf = async (files) => (await files).length

const ANOTHER_DRIVE_ROOT_FOLDER_ID = 'anotherFakeRootFolderId000000'

const driveFileWithId = (fileId) => driveFiles().find((file) => file.id === fileId)

const driveRootFolderOf = async (edition) => {
  const seedMasterTemplate = await drive.seedMasterTemplateOf(edition)
  const editionFolder = driveFileWithId(seedMasterTemplate.parents[0])
  const editionsFolder = driveFileWithId(editionFolder.parents[0])
  return editionsFolder.parents[0]
}

describe('GRQ-010 · NFRQ-015 · UC-029 · testing app with its Drive access expired', () => {
  afterEach(() => {
    restoreDriveAccess()
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · designer creating an edition gets 503, not 401 or 403', async () => {
    const api = await as(designer(1))
    revokeDriveAccess()

    const res = await api.post('/editions').send({ name: 'Drive expired status', year: EDITION_YEAR })

    expect(res.status).toBe(503)
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · designer creating an edition is told Google Drive access must be re-authorised', async () => {
    const api = await as(designer(1))
    revokeDriveAccess()

    const res = await api.post('/editions').send({ name: 'Drive expired message', year: EDITION_YEAR })

    expect({ error: res.body.error }).toEqual({ error: expect.stringContaining(MENTIONS_DRIVE) })
    expect({ error: res.body.error }).toEqual({ error: expect.stringMatching(ASKS_TO_REAUTHORISE) })
  })

  it('GRQ-010 · UC-029 · the edition refused for expired Drive access is not listed to the designer', async () => {
    const api = await as(designer(1))
    const name = 'Drive expired not listed'
    revokeDriveAccess()

    await api.post('/editions').send({ name, year: EDITION_YEAR })

    restoreDriveAccess()
    const res = await api.get('/editions')
    expect(res.status).toBe(200)
    expect(namesOf(res.body)).not.toContain(name)
  })

  it('GRQ-010 · NFRQ-015 · the edition refused for expired Drive access leaves no new file in Drive', async () => {
    const api = await as(designer(1))
    const filesBefore = await countOf(driveFiles())
    revokeDriveAccess()

    await api.post('/editions').send({ name: 'Drive expired no file', year: EDITION_YEAR })

    expect({ files: await countOf(driveFiles()) }).toEqual({ files: filesBefore })
  })

  it('GRQ-010 · UC-029 · the designer\'s session still works after the refusal for expired Drive access', async () => {
    const api = await as(designer(1))
    revokeDriveAccess()
    await api.post('/editions').send({ name: 'Drive expired session', year: EDITION_YEAR })

    restoreDriveAccess()
    const res = await api.get('/editions')

    expect(res.status).toBe(200)
  })

  it('GRQ-010 · NFRQ-015 · guest still gets the edition list, with the announced edition in it', async () => {
    const announced = await anEdition({ state: 'ACTIVE', name: 'Announced with logo, list answers' })
    revokeDriveAccess()

    const res = await asGuest().get('/editions')

    expect(res.status).toBe(200)
    expect(idsOf(res.body)).toContain(announced.id)
  })

  it('GRQ-010 · NFRQ-015 · guest sees the announced edition\'s logo as null', async () => {
    const announced = await anEdition({ state: 'ACTIVE', name: 'Announced with logo, logo null' })
    revokeDriveAccess()

    const res = await asGuest().get('/editions')

    expect(res.status).toBe(200)
    const listed = res.body.find((edition) => edition.id === announced.id)
    expect({ listed: listed !== undefined, logo: listed?.logo }).toEqual({ listed: true, logo: null })
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · designer creates an edition once Drive access works again', async () => {
    const api = await as(designer(1))
    revokeDriveAccess()
    restoreDriveAccess()

    const res = await api.post('/editions').send({ name: 'Drive restored', year: EDITION_YEAR })

    expect(res.status).toBe(201)
  })
})

describe('GRQ-010 · NFRQ-015 · UC-029 · production instance with its Drive access expired', () => {
  let app

  beforeAll(async () => {
    app = await productionApp({ driveAccess: 'revoked' })
  })

  afterAll(async () => {
    await app.stop()
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · in production, designer creating an edition gets 503', async () => {
    const api = await app.as(designer(1))

    const res = await api.post('/editions').send({ name: 'Production Drive expired status', year: EDITION_YEAR })

    expect(res.status).toBe(503)
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · in production, designer is told Google Drive access must be re-authorised', async () => {
    const api = await app.as(designer(1))

    const res = await api.post('/editions').send({ name: 'Production Drive expired message', year: EDITION_YEAR })

    expect({ error: res.body.error }).toEqual({ error: expect.stringContaining(MENTIONS_DRIVE) })
    expect({ error: res.body.error }).toEqual({ error: expect.stringMatching(ASKS_TO_REAUTHORISE) })
  })

  it('GRQ-010 · NFRQ-015 · UC-029 · in production, the refusal is not turned into the generic unexpected error', async () => {
    const api = await app.as(designer(1))

    const res = await api.post('/editions').send({ name: 'Production Drive expired not generic', year: EDITION_YEAR })

    expect({ errorId: res.body.errorId }).toEqual({ errorId: undefined })
    expect({ error: res.body.error }).not.toEqual({ error: GENERIC_ERROR_MESSAGE })
  })
})

describe('D-088 · Drive root folder read from the app configuration', () => {
  it('D-088 · an edition created after the root folder changes gets its folder under the new root, without a restart', async () => {
    const api = await as(designer(1))
    const before = await api.post('/editions').send({ name: 'Root folder before change', year: EDITION_YEAR })

    await setDriveRootFolder(ANOTHER_DRIVE_ROOT_FOLDER_ID)
    const after = await api.post('/editions').send({ name: 'Root folder after change', year: EDITION_YEAR })

    expect({
      before: await driveRootFolderOf(before.body),
      after: await driveRootFolderOf(after.body)
    }).toEqual({ before: FAKE_DRIVE_ROOT_FOLDER_ID, after: ANOTHER_DRIVE_ROOT_FOLDER_ID })
  })

  it('D-088 · designer creating an edition while no root folder is configured gets 503', async () => {
    const api = await as(designer(1))
    await removeDriveRootFolder()

    const res = await api.post('/editions').send({ name: 'No root folder status', year: EDITION_YEAR })

    expect(res.status).toBe(503)
  })

  it('D-088 · the edition refused for a missing root folder is not listed to the designer', async () => {
    const api = await as(designer(1))
    const name = 'No root folder not listed'
    await removeDriveRootFolder()

    await api.post('/editions').send({ name, year: EDITION_YEAR })

    const res = await api.get('/editions')
    expect(namesOf(res.body)).not.toContain(name)
  })
})
