/**
 * Jeton de réinitialisation du mot de passe, à n'utiliser que côté serveur.
 *
 * La signature couvre l'e-mail, l'expiration et l'empreinte du mot de passe
 * actuel : dès que le mot de passe change, le lien ne fonctionne plus.
 * Rien n'est donc à enregistrer en base.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

const LIFETIME_MS = 30 * 60 * 1000

function sign(email: string, expires: number, passwordHash: string) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET manquant')

  return createHmac('sha256', secret)
    .update(JSON.stringify(['reset', email, expires, passwordHash]))
    .digest('base64url')
}

export function createResetToken(email: string, passwordHash: string) {
  const expires = Date.now() + LIFETIME_MS
  const encodedEmail = Buffer.from(email).toString('base64url')

  return `${encodedEmail}.${expires}.${sign(email, expires, passwordHash)}`
}

/** E-mail annoncé par le jeton, à vérifier ensuite avec `isValidResetToken`. */
export function readResetEmail(token: string) {
  return Buffer.from(token.split('.')[0], 'base64url').toString()
}

export function isValidResetToken(token: string, passwordHash: string) {
  const [, expiresText, signature] = token.split('.')
  const expires = Number(expiresText)
  if (!signature || !(expires > Date.now())) return false

  const expected = Buffer.from(
    sign(readResetEmail(token), expires, passwordHash),
  )
  const received = Buffer.from(signature)

  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  )
}
