import { useEffect, useRef } from "react"
import Lenis from "lenis"
import { useLocation } from "react-router-dom"

/**
 * Smooth scrolling for the whole page, and to the section that the address names (`/#faq`), also when somebody comes
 * from another page. `scroll-margin-top` in index.css leaves room for the menu.
 */
export function useSmoothScroll() {
  const { hash, key } = useLocation()
  const lenis = useRef<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const smoothScroll = new Lenis({
      autoRaf: true,
      duration: 1.1,
      easing: (progress) => Math.min(1, 1.001 - Math.pow(2, -10 * progress)),
    })
    lenis.current = smoothScroll

    return () => {
      smoothScroll.destroy()
      lenis.current = null
    }
  }, [])

  // `key` changes with every click, so a link works again after the user has scrolled away.
  useEffect(() => {
    const section = document.getElementById(hash.slice(1))
    if (!section) return

    if (lenis.current) lenis.current.scrollTo(section)
    else section.scrollIntoView()
  }, [hash, key])
}
