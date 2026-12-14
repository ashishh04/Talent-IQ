import type { Product } from '../data/types'

/** Portal name in one place, so the umbrella brand can be renamed without a hunt (SkillIQ BRD 13.1). */
export const PORTAL_NAME = 'IQ Portal'
export const PRODUCT_NAME: Record<Product, string> = { talent: 'Talent-IQ', skill: 'SkillIQ', platform: PORTAL_NAME }

/**
 * Marks for the portal and its two products.
 * Talent-IQ: a "T" whose stem lands on a verified dot. SkillIQ: a map pin with a spark.
 * Portal: two linked nodes, one skills graph shared by both products.
 */
export default function Logo({ size = 28, product = 'talent' }: { size?: number; dark?: boolean; product?: Product }) {
  if (product === 'skill') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#DB2777" />
        <path d="M16 25.5c-4.2-4.6-6.4-8-6.4-10.6a6.4 6.4 0 0 1 12.8 0c0 2.6-2.2 6-6.4 10.6Z" fill="#fff" />
        <circle cx="16" cy="14.9" r="2.5" fill="#F9A8D4" />
      </svg>
    )
  }
  if (product === 'platform') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#1E2A4A" />
        <path d="M11.5 16h9" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="10.5" cy="16" r="4.2" fill="#818CF8" />
        <circle cx="21.5" cy="16" r="4.2" fill="#F472B6" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#4F46E5" />
      <path d="M9 10.5h14M16 10.5v12" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="23.2" cy="22" r="2.7" fill="#A5B4FC" />
    </svg>
  )
}
