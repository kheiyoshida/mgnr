/* eslint-disable no-console */
import net from 'net'
import path from 'path'
import os from 'os'
import fs from 'fs'
import { printLog } from './print'

export function getSocketPath() {
  // Use a platform-safe socket path
  return os.platform() === 'win32'
    ? '\\\\.\\pipe\\mgnr-cli-socket'
    : path.join(os.tmpdir(), 'mgnr-cli-socket.sock')
}

export function startStream() {
  const socketPath = getSocketPath()

  // Delete the socket file first if exists (Linux/Mac)
  if (os.platform() !== 'win32' && fs.existsSync(socketPath)) {
    fs.unlinkSync(socketPath)
  }

  const server = net.createServer((socket) => {
    socket.on('data', (data) => {
      try {
        printLog(JSON.parse(data.toString()))
      } catch (e) {
        console.error(e)
      }
    })
  })

  try {
    server.listen(socketPath, () => {
      console.log(`stream socket is listening on ${socketPath}`)
    })
  } catch (err) {
    if (err instanceof Error) {
      console.error(`${err.message}`)
    } else {
      console.error(err)
    }
  }
}
