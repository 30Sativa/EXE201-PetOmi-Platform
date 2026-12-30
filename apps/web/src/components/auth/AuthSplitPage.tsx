import type { ReactNode } from "react"

import AuthAside, { type AuthAsideProps } from "@/components/auth/AuthAside"
import AuthHeader from "@/components/auth/AuthHeader"

interface AuthSplitPageProps {
  back: { to: string; label: string }
  aside: AuthAsideProps
  form: { label: string; eyebrow: string; title: string; description: string }
  children: ReactNode
}

/** A page with a form on the right and the reason for it on the left. */
export default function AuthSplitPage({ back, aside, form, children }: AuthSplitPageProps) {
  return (
    <main className="min-h-screen overflow-x-hidden bg-po-bg text-po-text">
      <AuthHeader backTo={back.to} backLabel={back.label} />

      <section className="mx-auto grid min-h-[calc(100dvh-80px)] w-full max-w-[1200px] min-w-0 items-center justify-items-start gap-10 px-3 pb-12 pt-4 sm:px-6 lg:grid-cols-[1.05fr_0.86fr] lg:justify-items-stretch lg:gap-16">
        <AuthAside {...aside} />

        <section
          aria-label={form.label}
          className="w-full min-w-0 rounded-[30px] border border-po-border bg-white/[0.92] p-5 shadow-2xl shadow-orange-200/25 backdrop-blur motion-safe:animate-scale-in md:p-7"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-po-text-subtle">{form.eyebrow}</span>
          <h2 className="mt-2 max-w-full break-words text-3xl font-extrabold leading-tight text-po-text">
            {form.title}
          </h2>
          <p className="mt-2 max-w-full break-words text-sm leading-6 text-po-text-muted">{form.description}</p>
          <div className="mt-6">{children}</div>
        </section>
      </section>
    </main>
  )
}
