import { useCountUp } from "@/hooks/useCountUp"

interface AnimatedStatProps {
  /** As it is shown, for example "100+", "50K+", "4.9" or "24/7". */
  value: string
  /** Counting starts when this turns true. */
  start: boolean
  className?: string
}

/** Counts up to the number in the text and leaves what stands around it. A value like "24/7" does not move. */
export default function AnimatedStat({ value, start, className }: AnimatedStatProps) {
  const match = value.match(/^(\D*)([\d.]+)(.*)$/)
  const isNumeric = Boolean(match) && !value.includes("/")

  const numStr = isNumeric ? match![2] : "0"
  const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0
  const end = parseFloat(numStr)

  const count = useCountUp({ end, start: start && isNumeric, decimals, duration: 1500 })

  if (!isNumeric) {
    return <span className={className}>{value}</span>
  }

  return (
    <span className={className}>
      {match![1]}
      {count}
      {match![3]}
    </span>
  )
}
