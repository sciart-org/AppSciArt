'use strict'
/** @type {import('sequelize-cli').Migration} */
export async function up (queryInterface, Sequelize) {
  await queryInterface.addColumn('editions', 'primaryColor', { type: Sequelize.STRING(7), allowNull: true })
  await queryInterface.addColumn('editions', 'secondaryColor', { type: Sequelize.STRING(7), allowNull: true })
}

export async function down (queryInterface) {
  await queryInterface.removeColumn('editions', 'secondaryColor')
  await queryInterface.removeColumn('editions', 'primaryColor')
}
