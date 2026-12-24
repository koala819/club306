import { NextResponse } from 'next/server'

import { isValidResetToken, readResetEmail } from '@/src/lib/resetToken'
import supabase from 'backend/config/dbConnect'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const { pwd, token } = await request.json()

    if (
      typeof token !== 'string' ||
      typeof pwd !== 'string' ||
      pwd.length < 8 ||
      pwd.length > 20 ||
      pwd.includes(' ')
    ) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    const email = readResetEmail(token)
    const { data, error } = await supabase
      .from('members')
      .select('password')
      .eq('email', email)
      .limit(1)
    if (error) throw error

    const passwordHash = data?.[0]?.password
    if (!passwordHash || !isValidResetToken(token, passwordHash)) {
      return NextResponse.json({ ok: false }, { status: 401 })
    }

    const { error: updateError } = await supabase
      .from('members')
      .update({ password: await bcrypt.hash(pwd, 12) })
      .eq('email', email)
    if (updateError) throw updateError

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[changePwd]', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
