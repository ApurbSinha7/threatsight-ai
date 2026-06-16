import tlsModule from 'tls'

/**
 * Get days remaining on a TLS certificate for a given hostname.
 * Returns a number (days left) or throws on error.
 */
export function checkTLS(hostname) {
  return new Promise((resolve, reject) => {
    const socket = tlsModule.connect(443, hostname, { servername: hostname }, () => {
      const cert = socket.getPeerCertificate()
      socket.destroy()
      if (!cert || !cert.valid_to) return reject(new Error('No cert info'))
      const expiresAt = new Date(cert.valid_to)
      const daysLeft = Math.floor((expiresAt - Date.now()) / 86400000)
      resolve(daysLeft)
    })
    socket.on('error', reject)
    socket.setTimeout(5000, () => { socket.destroy(); reject(new Error('TLS timeout')) })
  })
}
