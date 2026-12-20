'use strict'

const USER_PROFILES = { schema: 'profiles', tableName: 'user_profiles' }

/** @type {import('sequelize-cli').Migration} */
export async function up (queryInterface, Sequelize) {
  await queryInterface.addColumn(USER_PROFILES, 'termsAcceptedAt', {
    type: Sequelize.DATE,
    allowNull: true
  })
}

export async function down (queryInterface) {
  await queryInterface.removeColumn(USER_PROFILES, 'termsAcceptedAt')
}
