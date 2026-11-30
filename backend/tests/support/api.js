import request from 'supertest'
import { io as ioClient } from 'socket.io-client'
import { tokenOf } from './tokens.js'
import { assertAppUsesFakes, importFromSrc } from './native.js'

let runningApp

const listenOnFreeLocalPort = (server) => new Promise(resolve => server.listen(0, '127.0.0.1', resolve))

export const startApp = async () => {
  if (runningApp) return runningApp
  const { createApp } = await importFromSrc('app.js')
  const { server, io } = await createApp()
  assertAppUsesFakes()
  await listenOnFreeLocalPort(server)
  runningApp = { server, io, url: `http://127.0.0.1:${server.address().port}` }
  return runningApp
}

export const stopApp = async () => {
  if (!runningApp) return
  const { server, io } = runningApp
  runningApp = undefined
  await new Promise(resolve => io.close(() => resolve()))
  if (server.listening) await new Promise(resolve => server.close(() => resolve()))
}

const appUrl = () => {
  if (!runningApp) throw new Error('The app is not running; tests/support/setup.js starts it.')
  return runningApp.url
}

const httpClient = (baseUrl, authorizationHeader) => {
  const authorized = (pendingRequest) =>
    authorizationHeader ? pendingRequest.set('Authorization', authorizationHeader) : pendingRequest
  const agent = request(baseUrl)
  return {
    get: (path) => authorized(agent.get(path)),
    post: (path) => authorized(agent.post(path)),
    put: (path) => authorized(agent.put(path)),
    patch: (path) => authorized(agent.patch(path)),
    delete: (path) => authorized(agent.delete(path)),
    options: (path) => authorized(agent.options(path))
  }
}

const openSockets = new Set()

const detailOf = (error) =>
  ['string', 'number'].includes(typeof error?.description) ? ` (${error.description})` : ''

const connectionRefusal = (error) =>
  new Error(`real-time connection refused: ${error?.message ?? error}${detailOf(error)}`)

const waitUntilConnected = (socket) => new Promise((resolve, reject) => {
  socket.once('connect', resolve)
  socket.once('connect_error', (error) => reject(connectionRefusal(error)))
})

const ANSWER_TIMEOUT_MS = 2000

const openSocket = async (baseUrl, user, { hackathon, token } = {}) => {
  const jwt = token ?? await tokenOf(user)
  const socket = ioClient(baseUrl, {
    auth: { token: jwt },
    transports: ['polling', 'websocket'],
    reconnection: false,
    forceNew: true
  })
  openSockets.add(socket)
  await waitUntilConnected(socket)
  if (hackathon) await socket.timeout(ANSWER_TIMEOUT_MS).emitWithAck('join_hackathon_rooms', hackathon.id)
  return socket
}

export const clientsFor = (baseUrl) => ({
  asGuest: () => httpClient(baseUrl),
  as: async (user) => httpClient(baseUrl, `Bearer ${await tokenOf(user)}`),
  withToken: (token) => httpClient(baseUrl, `Bearer ${token}`),
  socketAs: (user, options) => openSocket(baseUrl, user, options)
})

export const asGuest = () => clientsFor(appUrl()).asGuest()

export const as = async (user) => clientsFor(appUrl()).as(user)

export const withToken = (token) => clientsFor(appUrl()).withToken(token)

export const socketAs = (user, options) => clientsFor(appUrl()).socketAs(user, options)

const CORS_HEADER_PREFIX = 'access-control-'

const camelCased = (dashedName) => dashedName.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())

export const corsHeadersOf = (response) => Object.fromEntries(
  Object.entries(response.headers)
    .filter(([name]) => name.toLowerCase().startsWith(CORS_HEADER_PREFIX))
    .map(([name, value]) => [camelCased(name.toLowerCase().slice(CORS_HEADER_PREFIX.length)), value])
)

export const nextEvent = (socket, event, timeoutMs = 2000) => new Promise((resolve, reject) => {
  const onEvent = (...payload) => {
    clearTimeout(timer)
    resolve(payload.length > 1 ? payload : payload[0])
  }
  const timer = setTimeout(() => {
    socket.off(event, onEvent)
    reject(new Error(`No "${event}" event within ${timeoutMs} ms`))
  }, timeoutMs)
  socket.once(event, onEvent)
})

export const emit = async (socket, event, ...args) => {
  let errorMessage
  const recordErrorMessage = (message) => { errorMessage = message }
  socket.on('error_message', recordErrorMessage)
  try {
    const answer = await socket.timeout(ANSWER_TIMEOUT_MS).emitWithAck(event, ...args).catch(() => undefined)
    return { event, answer, errorMessage }
  } finally {
    socket.off('error_message', recordErrorMessage)
  }
}

export const noEventArrives = (socket, event, timeoutMs = 500) =>
  nextEvent(socket, event, timeoutMs).then(() => false, () => true)

export const RECEIVED = 'received'

export const NOT_RECEIVED = 'not received'

const ABSENCE_WAIT_MS = 1000

export const arrivalOf = (socket, event) =>
  nextEvent(socket, event).then((payload) => payload, () => NOT_RECEIVED)

export const absenceOf = (socket, event) =>
  noEventArrives(socket, event, ABSENCE_WAIT_MS).then((absent) => (absent ? NOT_RECEIVED : RECEIVED))

export const closeSockets = () => {
  for (const socket of openSockets) socket.disconnect()
  openSockets.clear()
}
