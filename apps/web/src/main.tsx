import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AlertTriangle, CheckCircle2, Info } from "lucide-react"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import { Toaster } from "sonner"

import { AuthProvider } from "@/contexts/AuthProvider"
import { reloadWhenOutdated, removeFallbackMetadata, whenFirstPageIsLoaded } from "@/lib/startup"
import router from "@/routes"

import "./index.css"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Colleagues and customers change the same data, so a page that is opened again asks again.
      staleTime: 30_000,
      retry: 1,
    },
  },
})

reloadWhenOutdated()

whenFirstPageIsLoaded(router).then(() => {
  removeFallbackMetadata()

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Toaster
            position="top-right"
            offset={88}
            mobileOffset={12}
            visibleToasts={3}
            closeButton
            toastOptions={{
              duration: 4200,
              classNames: {
                toast: "po-toast",
                success: "po-toast-success",
                error: "po-toast-error",
                warning: "po-toast-warning",
                info: "po-toast-info",
                title: "po-toast-title",
                description: "po-toast-description",
                content: "po-toast-content",
                icon: "po-toast-icon",
              },
            }}
            icons={{
              success: <CheckCircle2 className="size-5" />,
              error: <AlertTriangle className="size-5" />,
              warning: <AlertTriangle className="size-5" />,
              info: <Info className="size-5" />,
            }}
          />
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </StrictMode>,
  )
})
