import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr"

import { withUtcTimes } from "./apiDates"
import { HUBS_URL } from "./apiConfig"
import { getValidAccessToken } from "./session"

const RETRY_DELAYS = [0, 2_000, 5_000, 10_000, 30_000]
const delayBefore = (attempt: number) => RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]

interface HubOptions {
  hub: "notifications" | "chat"
  userId: string
  on: Record<string, (payload: never) => void>
  /** Also called with true after every reconnect: whatever was sent in between is lost, so load it again. */
  onConnectionChange: (isConnected: boolean) => void
}

/** Keeps a connection open, however often it breaks, until the returned function is called. */
export function openHubConnection({ hub, userId, on, onConnectionChange }: HubOptions): () => void {
  let isClosed = false
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const connection = new HubConnectionBuilder()
    // Asked for again on every reconnect, when the first token has long expired.
    .withUrl(`${HUBS_URL}/${hub}`, { accessTokenFactory: getValidAccessToken })
    .withAutomaticReconnect({ nextRetryDelayInMilliseconds: ({ previousRetryCount }) => delayBefore(previousRetryCount) })
    .configureLogging(LogLevel.Warning)
    .build()

  for (const [event, handle] of Object.entries(on)) {
    connection.on(event, (payload) => handle(withUtcTimes(payload) as never))
  }

  const joinGroup = async () => {
    await connection.invoke("JoinUserGroup", userId).catch(() => {})
    if (!isClosed) onConnectionChange(true)
  }

  // Automatic reconnects begin only after the first connection has succeeded.
  const start = (attempt: number) => {
    connection.start().then(joinGroup, () => {
      if (!isClosed) retryTimer = setTimeout(() => start(attempt + 1), delayBefore(attempt + 1))
    })
  }

  connection.onreconnecting(() => onConnectionChange(false))
  connection.onreconnected(joinGroup)
  start(0)

  return () => {
    isClosed = true
    clearTimeout(retryTimer)
    onConnectionChange(false)
    void connection.stop()
  }
}
