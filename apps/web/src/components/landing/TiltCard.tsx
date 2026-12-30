import type { CSSProperties, ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

interface TiltCardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

/** A card that rises and tilts a little under the mouse, except for people who want less motion. */
export default function TiltCard({ children, className, style }: TiltCardProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 800, ...style }}
      whileHover={reduceMotion ? undefined : { y: -6, rotateX: 3, rotateY: -3, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      {children}
    </motion.div>
  )
}
