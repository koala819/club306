import { NextResponse } from 'next/server'

/**
 * Réserve une route de tâche planifiée à Vercel, qui envoie
 * `Authorization: Bearer $CRON_SECRET`. Sans secret configuré, tout est refusé.
 *
 * Renvoie la réponse de refus, ou `null` si l'appel est autorisé.
 */
export function rejectUnauthorizedCron(request: Request) {
  const secret = process.env.CRON_SECRET

  if (secret && request.headers.get('authorization') === `Bearer ${secret}`) {
    return null
  }

  return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
}
