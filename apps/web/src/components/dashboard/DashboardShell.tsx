import type { ReactNode } from "react"
import { Bell, LogOut, MessageSquareText, type LucideIcon } from "lucide-react"
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom"

import Seo from "@/components/common/Seo"
import { useAuth } from "@/contexts/AuthContext"
import { cn } from "@/lib/utils"

export interface DashboardMenuItem {
  label: string
  to: string
  icon: LucideIcon
  /** Marks the item only on this very page, not on the pages below it. */
  exact?: boolean
}

interface DashboardShellProps {
  seoTitle: string
  eyebrow: string
  title: string
  homePath: string
  menu: DashboardMenuItem[]
  account: { picture: ReactNode; name: string; description: string }
  /** Stands above the menu. */
  note?: ReactNode
  /** Stands above every page. */
  banner?: ReactNode
  notificationsPath?: string
  feedbackPath?: string
}

/** What the areas of owners, clinics and admins have in common: menu, header and the place for the page. */
export default function DashboardShell({
  seoTitle,
  eyebrow,
  title,
  homePath,
  menu,
  account,
  note,
  banner,
  notificationsPath,
  feedbackPath,
}: DashboardShellProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const signOut = async () => {
    await logout()
    navigate("/login")
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-po-bg text-po-text">
      <Seo title={seoTitle} noindex />
      <div className="mx-auto grid w-full max-w-[1360px] min-w-0 gap-5 px-3 py-4 sm:px-5 lg:grid-cols-[248px_minmax(0,1fr)] lg:py-6">
        <aside className="sticky top-6 hidden h-fit flex-col gap-4 rounded-[30px] bg-white/88 p-4 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 backdrop-blur lg:flex">
          <Link
            to={homePath}
            className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-sm font-extrabold text-po-text no-underline transition hover:bg-po-surface-muted"
          >
            {account.picture}
            <span className="min-w-0">
              <span className="block truncate text-base leading-tight">{account.name}</span>
              <span className="block truncate text-xs font-semibold text-po-text-subtle">{account.description}</span>
            </span>
          </Link>

          {note}

          <nav aria-label="Menu chính" className={cn("grid gap-1", note ? "mt-1" : "mt-3")}>
            {menu.map(({ label, to, icon: Icon, exact }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                    isActive
                      ? "bg-po-primary text-white shadow-sm shadow-orange-200/40"
                      : "text-po-text-muted hover:bg-po-surface-muted hover:text-po-text",
                  )
                }
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-[30px] bg-white/78 px-4 py-4 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 backdrop-blur sm:px-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-po-text-subtle">{eyebrow}</p>
              <h1 className="mt-1 text-2xl font-extrabold leading-tight text-po-text md:text-3xl">{title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {notificationsPath ? (
                <NavLink
                  to={notificationsPath}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold shadow-sm ring-1 ring-po-border/80 transition hover:-translate-y-0.5 hover:shadow-md",
                      isActive ? "text-po-primary" : "text-po-text-muted hover:text-po-text",
                    )
                  }
                >
                  <Bell className="size-4" />
                  Thông báo
                </NavLink>
              ) : null}
              <button
                type="button"
                onClick={signOut}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover hover:shadow-xl active:translate-y-0"
              >
                <LogOut className="size-4" />
                Đăng xuất
              </button>
            </div>
          </header>

          <div className="flex min-w-0 flex-col gap-3 rounded-[28px] bg-white/82 p-4 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 lg:hidden">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-po-text-subtle">Menu</p>
            {note}
            <nav aria-label="Menu trên điện thoại" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {menu.map(({ label, to, icon: Icon, exact }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={exact}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition",
                      isActive
                        ? "bg-po-primary text-white shadow-sm shadow-orange-200/40"
                        : "bg-po-surface-muted text-po-text-muted hover:text-po-text",
                    )
                  }
                >
                  <Icon className="size-3 shrink-0" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          {banner}

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>

      {feedbackPath ? (
        <NavLink
          to={feedbackPath}
          className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-extrabold text-white shadow-xl shadow-orange-200/50 transition hover:-translate-y-0.5 hover:bg-po-primary-hover"
        >
          <MessageSquareText className="size-4" />
          Gửi góp ý
        </NavLink>
      ) : null}
    </div>
  )
}
