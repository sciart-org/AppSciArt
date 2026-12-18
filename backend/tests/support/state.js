import { resetDatabase } from './db.js'
import { loadBaseUsers } from './users.js'
import { resetDrive } from './fakes/driveStore.js'
import { clearOutbox } from './fakes/outbox.js'
import { restoreEmailDelivery } from './fakes/emailDelivery.js'
import { forgetServerCrashes } from './crashes.js'
import { restoreDriveRootFolder } from './driveRootFolder.js'

export const startFromCleanState = async () => {
  await resetDatabase()
  await loadBaseUsers()
  await restoreDriveRootFolder()
  resetDrive()
  clearOutbox()
  restoreEmailDelivery()
  forgetServerCrashes()
}
