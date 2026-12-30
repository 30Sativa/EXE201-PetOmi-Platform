import type { LucideIcon } from "lucide-react"

export interface AuthAsideProps {
  eyebrow: string
  headline: string
  description: string
  image: { src: string; alt: string }
  caption: string
  highlights: Array<{ icon: LucideIcon; title: string; text: string }>
}

/** What stands beside the form: why the visitor is here, with a picture. */
export default function AuthAside({ eyebrow, headline, description, image, caption, highlights }: AuthAsideProps) {
  return (
    <aside className="grid w-full min-w-0 gap-7 motion-safe:animate-slide-in-left">
      <div className="min-w-0">
        <p className="border-l-2 border-po-primary pl-3 text-xs font-semibold uppercase tracking-[0.18em] text-po-text-subtle">
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-full break-words text-3xl font-extrabold leading-[1.06] text-po-text sm:text-4xl md:max-w-3xl md:text-6xl">
          {headline}
        </h1>
        <p className="mt-5 max-w-full break-words text-sm leading-7 text-po-text-muted sm:text-base sm:leading-8 md:max-w-2xl">
          {description}
        </p>
      </div>

      <div className="relative min-h-[430px] w-full min-w-0 overflow-hidden rounded-[30px] bg-po-text shadow-xl shadow-orange-200/25 sm:min-h-[360px]">
        <img {...image} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,_rgba(74,47,33,0.1),_rgba(74,47,33,0.78))]" />
        <div className="absolute bottom-4 left-4 right-4 min-w-0 rounded-[24px] border border-white/70 bg-white/[0.88] p-4 shadow-xl backdrop-blur sm:bottom-5 sm:left-5 sm:right-5">
          <p className="max-w-full break-words text-sm font-semibold text-po-text">{caption}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="min-w-0 border-t border-po-border pt-3 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0"
              >
                <Icon className="size-4 text-po-primary" />
                <strong className="mt-2 block text-xs text-po-text">{title}</strong>
                <span className="mt-1 block break-words text-xs leading-5 text-po-text-muted">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
