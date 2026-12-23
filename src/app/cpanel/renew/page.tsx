'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import Paiement from '@/src/components/cpanel/Paiement'
import WaitSession from '@/src/components/cpanel/WaitSession'

import { getPendingRenewalYear } from '@/src/lib/supabase'

export default function Page() {
  const { data: dataSession } = useSession()
  const [canRenew, setCanRenew] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const email = dataSession?.user?.email
    if (!email) return

    // Deja paye : retour a l'espace membre pour eviter un double paiement.
    getPendingRenewalYear(email).then((year) =>
      year ? setCanRenew(true) : router.replace('/cpanel'),
    )
  }, [dataSession, router])

  return canRenew ? <Paiement /> : <WaitSession />
}
