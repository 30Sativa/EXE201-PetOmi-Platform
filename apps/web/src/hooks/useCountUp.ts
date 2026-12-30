import { useEffect, useRef, useState } from "react"

interface UseCountUpOptions {
  end: number
  start?: boolean
  /** Milliseconds */
  duration?: number
  decimals?: number
}

/** Counts from 0 to `end` once `start` is true. People who want less motion see the result at once. */
export const useCountUp = ({ end, start = true, duration = 1400, decimals = 0 }: UseCountUpOptions) => {
  const [value, setValue] = useState(0)
  const frameRef = useRef<number | null>(null)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!start || startedRef.current) return
    startedRef.current = true

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced || duration <= 0) {
      frameRef.current = requestAnimationFrame(() => setValue(end))
      return () => {
        if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
      }
    }

    const startTime = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(end * eased)
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        setValue(end)
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    }
  }, [start, end, duration])

  const display = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()
  return display
}
