import membershipConfig from '@/content/membership.json'

export type MembershipConfig = {
  switchMonth: number
  switchDay: number
  newMemberPriceCents: number
  renewalPriceCents: number
}

const config = membershipConfig as MembershipConfig

export function getMembershipConfig(): MembershipConfig {
  return config
}

/**
 * Annee d'adhesion proposee a la vente a la date `now`.
 * A partir du jour de bascule (1er decembre par defaut) c'est l'annee
 * suivante ; avant, c'est l'annee en cours. Fonctionne chaque annee,
 * sans rien changer : en janvier 2027 elle renvoie 2027.
 */
export function getMembershipYear(
  now: Date = new Date(),
  cfg: Pick<MembershipConfig, 'switchMonth' | 'switchDay'> = config,
): number {
  const afterSwitch =
    now.getMonth() + 1 > cfg.switchMonth ||
    (now.getMonth() + 1 === cfg.switchMonth && now.getDate() >= cfg.switchDay)
  return now.getFullYear() + (afterSwitch ? 1 : 0)
}

/**
 * Un membre est a jour si sa derniere annee payee couvre l'annee
 * calendaire en cours (payer 2027 en decembre 2026 reste valable en 2027).
 */
export function isUpToDate(
  paidYears: number[],
  now: Date = new Date(),
): boolean {
  const year = now.getFullYear()
  return paidYears.some((y) => y >= year)
}
