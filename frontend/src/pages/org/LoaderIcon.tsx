import { LoaderCircle } from 'lucide-react'

export default function LoaderIcon({ size = 16 }: { size?: number }) {
  return <LoaderCircle className="spin" width={size} height={size} />
}
