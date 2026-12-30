import { useEffect, useState } from "react"

/** The current time in milliseconds, renewed every second: for a countdown. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return now
}
