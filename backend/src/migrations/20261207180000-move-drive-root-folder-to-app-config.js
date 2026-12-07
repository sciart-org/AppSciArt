'use strict'

const DRIVE_ROOT_FOLDER_KEY = 'DRIVE_FOLDER_ID'

export async function up (queryInterface) {
  const rootFolderIdFromEnv = process.env.DRIVE_FOLDER_ID
  if (!rootFolderIdFromEnv) return
  await queryInterface.sequelize.query(
    `INSERT INTO app_configs (key, value) VALUES (:key, :value)
     ON CONFLICT (key) DO NOTHING`,
    { replacements: { key: DRIVE_ROOT_FOLDER_KEY, value: rootFolderIdFromEnv } }
  )
}

export async function down (queryInterface) {
  await queryInterface.bulkDelete('app_configs', { key: DRIVE_ROOT_FOLDER_KEY })
}
