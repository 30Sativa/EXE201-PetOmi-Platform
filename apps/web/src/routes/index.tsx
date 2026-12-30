import type { ComponentType } from "react"
import { Navigate, Outlet, ScrollRestoration, createBrowserRouter, type RouteObject } from "react-router-dom"

import { DashboardRedirect } from "@/components/guards/DashboardRedirect"
import { RequireAuth } from "@/components/guards/RequireAuth"
import { RequireClinicPermission } from "@/components/guards/RequireClinicPermission"
import { RequireRole } from "@/components/guards/RequireRole"
import { AUTH_ROLES } from "@/lib/authRoles"
import { CLINIC_PERMISSIONS, type ClinicPermission } from "@/lib/clinicPermissions"
import AuthPage from "@/pages/AuthPage"
import ErrorPage from "@/pages/ErrorPage"
import NotFoundPage from "@/pages/NotFoundPage"

type PageModule = () => Promise<{ default: ComponentType }>

/** Downloads a page when somebody opens it, not with the first page they see. */
const lazy = (load: PageModule) => async () => ({ Component: (await load()).default })

const page = (path: string, load: PageModule): RouteObject => ({ path, lazy: lazy(load) })

const redirect = (path: string, to: string): RouteObject => ({ path, element: <Navigate to={to} replace /> })

/** A page of the clinic for staff with this permission. */
const clinicPage = (path: string, permission: ClinicPermission, load: PageModule): RouteObject => ({
  element: <RequireClinicPermission permission={permission} />,
  children: [page(path, load)],
})

const publicRoutes: RouteObject[] = [
  { index: true, lazy: lazy(() => import("@/pages/LandingPage")) },
  redirect("auth", "/login"),
  { path: "login", element: <AuthPage initialMode="login" /> },
  { path: "register", element: <AuthPage initialMode="register" /> },
  page("for-clinics", () => import("@/pages/ForClinicsPage")),
  page("blog", () => import("@/pages/BlogListPage")),
  page("blog/:slug", () => import("@/pages/BlogPostPage")),
  page("forgot-password", () => import("@/pages/ForgotPasswordPage")),
  page("reset-password", () => import("@/pages/ResetPasswordPage")),
  page("verify-email", () => import("@/pages/VerifyEmailPage")),
  page("auth/callback", () => import("@/pages/GoogleCallbackPage")),
]

const ownerRoutes: RouteObject[] = [
  { index: true, lazy: lazy(() => import("@/pages/dashboard/owner/OwnerDashboardPage")) },
  page("pets", () => import("@/pages/dashboard/owner/OwnerPetsPage")),
  page("pets/:petId", () => import("@/pages/dashboard/owner/OwnerPetDetailPage")),
  page("appointments", () => import("@/pages/dashboard/owner/OwnerAppointmentsPage")),
  page("chat", () => import("@/pages/dashboard/owner/OwnerChatPage")),
  page("ai-plan", () => import("@/pages/dashboard/owner/OwnerAiPlanPage")),
  page("register-clinic", () => import("@/pages/dashboard/owner/OwnerClinicRegistrationPage")),
  page("history", () => import("@/pages/dashboard/owner/OwnerHistoryPage")),
  page("reviews", () => import("@/pages/dashboard/owner/OwnerReviewsPage")),
  page("feedback", () => import("@/pages/dashboard/WebsiteFeedbackPage")),
  page("reminders", () => import("@/pages/dashboard/owner/OwnerRemindersPage")),
  redirect("reminder-preferences", "/dashboard/owner/reminders"),
  page("sharing", () => import("@/pages/dashboard/owner/OwnerPetSharingPage")),
  page("notifications", () => import("@/pages/dashboard/owner/OwnerNotificationsPage")),
  page("profile", () => import("@/pages/dashboard/owner/OwnerProfilePage")),
]

const clinicRoutes: RouteObject[] = [
  { index: true, lazy: lazy(() => import("@/pages/dashboard/ClinicDashboardPage")) },
  page("pet-intake", () => import("@/pages/dashboard/clinic/ClinicPetIntakePage")),
  page("feedback", () => import("@/pages/dashboard/WebsiteFeedbackPage")),
  clinicPage("appointments", CLINIC_PERMISSIONS.VIEW_APPOINTMENTS, () => import("@/pages/dashboard/clinic/ClinicAppointmentsPage")),
  clinicPage("appointments/:appointmentId/visit", CLINIC_PERMISSIONS.WRITE_MEDICAL_RECORD, () => import("@/pages/dashboard/clinic/ClinicVisitPage")),
  clinicPage("doctors", CLINIC_PERMISSIONS.MANAGE_STAFF, () => import("@/pages/dashboard/clinic/ClinicDoctorsPage")),
  clinicPage("services", CLINIC_PERMISSIONS.EDIT_INFO, () => import("@/pages/dashboard/clinic/ClinicServicesPage")),
  clinicPage("inventory", CLINIC_PERMISSIONS.VIEW_INVENTORY, () => import("@/pages/dashboard/clinic/ClinicInventoryPage")),
  clinicPage("billing", CLINIC_PERMISSIONS.VIEW_INVOICE, () => import("@/pages/dashboard/clinic/ClinicBillingPage")),
  clinicPage("billing/reconciliation", CLINIC_PERMISSIONS.RECONCILE_PAYMENT, () => import("@/pages/dashboard/clinic/ClinicReconciliationPage")),
  clinicPage("profile", CLINIC_PERMISSIONS.EDIT_INFO, () => import("@/pages/dashboard/clinic/ClinicProfilePage")),
  clinicPage("payments", CLINIC_PERMISSIONS.CONFIGURE_PAYMENT, () => import("@/pages/dashboard/clinic/ClinicPaymentSettingsPage")),
]

const adminRoutes: RouteObject[] = [
  { index: true, lazy: lazy(() => import("@/pages/dashboard/AdminDashboardPage")) },
  page("ai", () => import("@/pages/dashboard/AdminAiPage")),
  page("behavior", () => import("@/pages/dashboard/AdminUserBehaviorPage")),
  redirect("synthetic-activity", "/dashboard/admin/behavior"),
  page("chat-subscriptions", () => import("@/pages/dashboard/AdminChatSubscriptionsPage")),
  page("chat-vouchers", () => import("@/pages/dashboard/AdminChatVouchersPage")),
  page("cta-report", () => import("@/pages/dashboard/AdminCtaReportPage")),
  page("feedback", () => import("@/pages/dashboard/AdminWebsiteFeedbackPage")),
  page("clinics", () => import("@/pages/dashboard/AdminClinicsPage")),
  page("users", () => import("@/pages/dashboard/AdminUsersPage")),
  page("roles", () => import("@/pages/dashboard/AdminRolesPage")),
  page("alerts", () => import("@/pages/dashboard/AdminAlertsPage")),
  page("audit-logs", () => import("@/pages/dashboard/AdminAuditLogsPage")),
  page("settings", () => import("@/pages/dashboard/AdminSettingsPage")),
  page("profile", () => import("@/pages/dashboard/AdminProfilePage")),
]

const signedInRoutes: RouteObject[] = [
  page("set-password", () => import("@/pages/SetPasswordPage")),
  page("complete-profile", () => import("@/pages/CompleteProfilePage")),
  {
    path: "dashboard",
    lazy: async () => ({ Component: (await import("@/contexts/NotificationProvider")).NotificationProvider }),
    children: [
      { index: true, element: <DashboardRedirect /> },
      { path: "owner", lazy: lazy(() => import("@/components/dashboard/OwnerDashboardLayout")), children: ownerRoutes },
      { path: "clinic", lazy: lazy(() => import("@/components/dashboard/ClinicDashboardLayout")), children: clinicRoutes },
      {
        element: <RequireRole role={AUTH_ROLES.ADMIN} />,
        children: [
          { path: "admin", lazy: lazy(() => import("@/components/dashboard/AdminDashboardLayout")), children: adminRoutes },
        ],
      },
    ],
  },
]

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <>
        <ScrollRestoration />
        <Outlet />
      </>
    ),
    errorElement: <ErrorPage />,
    children: [
      ...publicRoutes,
      { element: <RequireAuth />, children: signedInRoutes },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])

export default router
