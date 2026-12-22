import { driveApi, driveCredentials } from './driveStore.js'
import { markFakeLoadedByApp } from '../native.js'

markFakeLoadedByApp('googleapis')

class FakeOAuth2 {
  constructor (clientId, clientSecret) {
    driveCredentials.clientId = clientId
    driveCredentials.clientSecret = clientSecret
  }

  setCredentials ({ refresh_token: refreshToken } = {}) {
    driveCredentials.refreshToken = refreshToken
  }

  on () {}
  generateAuthUrl () { return 'https://accounts.google.com/o/oauth2/fake' }
  async getToken () { return { tokens: {} } }
}

export const google = {
  auth: { OAuth2: FakeOAuth2 },
  drive: () => driveApi
}

export default { google }
