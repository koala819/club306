import { NextResponse } from 'next/server'

import { createResetToken } from '@/src/lib/resetToken'
import supabase from 'backend/config/dbConnect'
import nodemailer from 'nodemailer'

// Sur la Preview, NEXT_PUBLIC_CLIENT_URL désigne le vrai site : on prend
// l'adresse de la branche fournie par Vercel. Jamais l'en-tête Host.
function siteUrl() {
  const { VERCEL_ENV, VERCEL_BRANCH_URL, NEXT_PUBLIC_CLIENT_URL } = process.env

  return VERCEL_ENV === 'preview' && VERCEL_BRANCH_URL
    ? `https://${VERCEL_BRANCH_URL}`
    : NEXT_PUBLIC_CLIENT_URL
}

async function sendResetMail(to: string, link: string) {
  const { MAIL_USER, MAIL_PWD, MAIL_HOST, MAIL_PORT } = process.env
  if (!MAIL_USER || !MAIL_PWD || !MAIL_HOST || !MAIL_PORT) {
    throw new Error('Configuration mail incomplète')
  }

  const transporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: parseInt(MAIL_PORT),
    secure: true,
    auth: { user: MAIL_USER, pass: MAIL_PWD },
    tls: { rejectUnauthorized: false },
  })

  await transporter.sendMail({
    from: 'contact@club306.fr',
    to,
    // Pas de copie cachée : le lien ne doit être lu que par son destinataire.
    subject: 'Définir un nouveau mot de passe',
    text: `Pour choisir un nouveau mot de passe, ouvrez ce lien (valable 30 minutes) : ${link}\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`,
    html: `<p>Bonjour,</p>
<p><a href="${link}">Choisir un nouveau mot de passe</a></p>
<p>Ce lien est valable 30 minutes et ne sert qu'une fois.</p>
<p>Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
<p>Club 306</p>`,
  })
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('members')
      .select('email, password')
      .eq('email', email.trim().toLowerCase())
      .limit(1)
    if (error) throw error

    const member = data?.[0]
    if (member?.password) {
      const token = createResetToken(member.email, member.password)
      // Dans le fragment : le jeton n'apparaît pas dans les journaux serveur.
      await sendResetMail(
        member.email,
        `${siteUrl()}/recoverPwd#token=${token}`,
      )
    }

    // Même réponse que l'adresse soit connue ou non.
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[resetPwd]', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
