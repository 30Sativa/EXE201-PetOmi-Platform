import { Cat, Dog, PawPrint } from "lucide-react"

interface SpeciesIconProps {
  species?: string
  className?: string
}

export default function SpeciesIcon({ species, className }: SpeciesIconProps) {
  switch (species?.toLowerCase()) {
    case "dog":
      return <Dog className={className} aria-hidden="true" />
    case "cat":
      return <Cat className={className} aria-hidden="true" />
    default:
      return <PawPrint className={className} aria-hidden="true" />
  }
}
