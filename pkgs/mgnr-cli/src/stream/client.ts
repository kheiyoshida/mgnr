/* eslint-disable no-console */
import { CliMidiChOutletPort, CliScale } from '../aliases'
import { LogData } from './types'

import net from 'net'
import { getSocketPath } from './server'

export async function setupLogStream(ports: CliMidiChOutletPort[], scales: CliScale[]) {
  const client = connectSocket()
  if (!client) return

  let time = 0
  const interval = 250
  setInterval(() => {
    time += interval
    void sendStream(client, {
      head: msToMinutesSeconds(time),
      body: {
        p: ports.map((p) => p.logState),
        g: ports.map((p) => p.generator.logState),
        s: scales.map((s) => s.logState),
      },
    })
  }, interval)
}

function connectSocket() {
  try {
    const socketPath = getSocketPath()
    const socket = net.createConnection(socketPath, () => {
      console.log('Connected to stream socket.')
    })

    socket.on('error', (err) => {
      console.log(
        `Stream socket connection failed: ${(err as Error).message}. You can start stream server by "npx mgnr-cli-stream" in another window for monitoring`
      )
    })

    return socket
  } catch (e) {
    console.log(
      `Failed to initiate stream socket connection: ${(e as Error).message}`
    )
    return undefined
  }
}

function sendStream(client: net.Socket, log: LogData) {
  try {
    client.write(JSON.stringify(log) + '\n')
  } catch (e) {
    console.error(`failed to send log stream: ${(e as Error).message}`)
  }
}

function msToMinutesSeconds(millis: number) {
  const minutes = Math.floor(millis / 60_000).toString()
  const seconds = ((millis % 60_000) / 1000).toFixed()
  return `${zeroFill(minutes)}:${zeroFill(seconds)}`
}

function zeroFill(t: string) {
  return t.length === 1 ? `0${t}` : t
}
