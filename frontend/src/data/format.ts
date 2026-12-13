/** Indian formats: lakhs per annum, ₹ with en-IN grouping (NFR-09). */
export const lpa = (n: number) => `₹${n % 1 === 0 ? n : n.toFixed(1)} LPA`
export const lpaRange = (a: number, b: number) => `₹${a}–${b} LPA`
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
export const pct = (n: number, d = 0) => `${n.toFixed(d)}%`
export const compact = (n: number) => {
  if (n >= 1e7) return (n / 1e7).toFixed(n >= 1e8 ? 0 : 1) + ' Cr'
  if (n >= 1e5) return (n / 1e5).toFixed(n >= 1e6 ? 0 : 1) + ' L'
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'k'
  return String(n)
}
export const daysAgo = (d: number) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`)
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
