import { query } from './db.js'

const DRIVE_ROOT_FOLDER_KEY = 'DRIVE_FOLDER_ID'

export const FAKE_DRIVE_ROOT_FOLDER_ID = 'fakeRootFolderId0000000000000'

export const setDriveRootFolder = (folderId) => query(`
  INSERT INTO app_configs (key, value) VALUES ($1, $2)
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, "updatedAt" = now()`, [DRIVE_ROOT_FOLDER_KEY, folderId])

export const removeDriveRootFolder = () => query('DELETE FROM app_configs WHERE key = $1', [DRIVE_ROOT_FOLDER_KEY])

export const restoreDriveRootFolder = () => setDriveRootFolder(FAKE_DRIVE_ROOT_FOLDER_ID)
