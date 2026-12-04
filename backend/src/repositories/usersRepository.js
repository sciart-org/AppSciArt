import { Op } from 'sequelize'
import { UserProfile } from '../models/UserProfile.js'
import { ROLES } from '../services/Roles.js'
import { normalizeEmail } from '../models/modelUtils.js'

export async function getMinimalUserProfile (userId) {
  return UserProfile.findByPk(userId, {
    attributes: ['id']
  })
}

export async function getMinimalUserProfileByAuthId (authId) {
  if (!authId) return null

  return UserProfile.findOne({
    where: { authId },
    attributes: ['id']
  })
}

export async function getUserProfileByEmail (email) {
  if (!email) return null

  return UserProfile.findOne({
    where: { email: normalizeEmail(email) }
  })
}

export async function getUserProfileById (userId) {
  return UserProfile.findByPk(userId)
}

export function getAuthenticatedUserProfiles () {
  return UserProfile.scope(ROLES.PUBLIC.name).findAll({
    where: { authId: { [Op.not]: null } }
  })
}
