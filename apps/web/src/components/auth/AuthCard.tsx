import type { ReactNode } from "react"

/** The narrow page of a single form. */
export default function AuthCard({ header, children }: { header?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-po-bg text-po-text">
      {header}
      <section className="mx-auto grid w-full max-w-[560px] flex-1 items-center px-3 py-8 sm:px-6">
        <div className="overflow-hidden rounded-[30px] border border-po-border bg-white/[0.92] p-5 shadow-2xl shadow-orange-200/25 md:p-7">
          {children}
        </div>
      </section>
    </main>
  )
}
