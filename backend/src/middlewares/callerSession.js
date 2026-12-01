import { errors as oasErrors } from '@oas-tools/commons'
import * as UsersService from '../services/usersService.js'

const { SecurityError } = oasErrors
const INVALID_TOKEN = 'Invalid token'

export const identifyCaller = (verifyAccessToken) => async (req, res, next) => {
  const authorizationHeader = req.headers.authorization
  if (!authorizationHeader) return next()
  const { sub } = await verifyAccessToken(authorizationHeader)
  const userProfile = await UsersService.getMinimalUserProfileByAuthId(sub)
  if (!userProfile) throw new SecurityError(INVALID_TOKEN)
  req.userProfileId = userProfile.id
  next()
}
