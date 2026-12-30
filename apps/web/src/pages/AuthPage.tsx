import { Bell, CalendarCheck, PawPrint, ShieldCheck, UserPlus } from "lucide-react"
import { useNavigate } from "react-router-dom"

import AuthSplitPage from "@/components/auth/AuthSplitPage"
import LoginForm from "@/components/auth/LoginForm"
import RegisterForm from "@/components/auth/RegisterForm"
import Seo from "@/components/common/Seo"
import { cn } from "@/lib/utils"
import type { AuthMode } from "@/types"

const FORM_LABEL = "Biểu mẫu tài khoản"

const CONTENT = {
  login: {
    seo: {
      title: "Đăng nhập",
      description: "Đăng nhập PetOmi để quản lý hồ sơ thú cưng, xem lịch hẹn và nhắc nhở chăm sóc.",
      path: "/login",
    },
    form: {
      label: FORM_LABEL,
      eyebrow: "Tài khoản đã có",
      title: "Đăng nhập",
      description: "Dùng email đã đăng ký để tiếp tục quản lý thú cưng và lịch chăm sóc.",
    },
    aside: {
      eyebrow: "Tiếp tục chăm sóc",
      headline: "Hồ sơ thú cưng luôn sẵn sàng.",
      description: "Xem lịch hẹn, nhắc nhở và thông tin bác sĩ cần trước lần khám tiếp theo.",
      image: { src: "/vet-clinic.png", alt: "Bác sĩ thú y kiểm tra sức khỏe cho chó trong phòng khám" },
      caption: "Theo dõi triệu chứng và lịch khám trong một hồ sơ.",
      highlights: [
        {
          icon: PawPrint,
          title: "Hồ sơ thú cưng",
          text: "Thông tin sức khỏe được giữ nhất quán qua từng lần khám.",
        },
        {
          icon: CalendarCheck,
          title: "Lịch chăm sóc",
          text: "Xem lịch hẹn, tái khám và các việc cần làm sắp tới.",
        },
        {
          icon: Bell,
          title: "Nhắc đúng lúc",
          text: "Không bỏ lỡ thuốc, vaccine hay mốc chăm sóc định kỳ.",
        },
      ],
    },
  },
  register: {
    seo: {
      title: "Đăng ký tài khoản",
      description:
        "Tạo tài khoản PetOmi miễn phí bằng email hoặc Google để bắt đầu chăm sóc thú cưng có hệ thống: hồ sơ sức khỏe, đặt lịch khám và tư vấn AI.",
      path: "/register",
    },
    form: {
      label: FORM_LABEL,
      eyebrow: "Người dùng mới",
      title: "Tạo tài khoản",
      description: "Sau khi đăng ký, bạn có thể hoàn tất hồ sơ và thêm thú cưng đầu tiên.",
    },
    aside: {
      eyebrow: "Bắt đầu với PetOmi",
      headline: "Bắt đầu chăm sóc có hệ thống.",
      description: "Tạo tài khoản, thêm thú cưng và bắt đầu lưu hồ sơ, nhắc lịch, đặt khám.",
      image: {
        src: "/hero-pets-new.png",
        alt: "Bác sĩ thú y đang khám cho một chú chó trong phòng khám sáng sủa",
      },
      caption: "Chuẩn bị thông tin rõ hơn trước khi tới phòng khám.",
      highlights: [
        { icon: UserPlus, title: "Tạo tài khoản", text: "Xác minh email để bảo vệ dữ liệu cá nhân." },
        {
          icon: PawPrint,
          title: "Thêm thú cưng",
          text: "Lưu giống, ngày sinh, ảnh đại diện và thông tin sức khỏe.",
        },
        {
          icon: ShieldCheck,
          title: "Chia sẻ có kiểm soát",
          text: "Chủ nuôi quyết định khi nào chia sẻ hồ sơ với phòng khám.",
        },
      ],
    },
  },
}

/** Signing in and creating an account; the address says which of the two. */
export default function AuthPage({ initialMode: mode = "login" }: { initialMode?: AuthMode }) {
  const navigate = useNavigate()
  const { seo, form, aside } = CONTENT[mode]

  const tab = (value: AuthMode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => navigate(`/${value}`, { replace: true })}
      className={cn(
        "h-11 rounded-xl text-sm font-semibold transition",
        mode === value ? "bg-white text-po-primary shadow-sm" : "text-po-text-muted hover:text-po-primary",
      )}
    >
      {label}
    </button>
  )

  return (
    <AuthSplitPage back={{ to: "/", label: "Về trang chủ" }} aside={aside} form={form}>
      <Seo {...seo} />
      <div
        role="tablist"
        aria-label="Chọn biểu mẫu tài khoản"
        className="mb-7 grid grid-cols-2 gap-1 rounded-2xl border border-po-border bg-po-surface-muted p-1"
      >
        {tab("login", "Đăng nhập")}
        {tab("register", "Đăng ký")}
      </div>
      {mode === "login" ? <LoginForm /> : <RegisterForm />}
    </AuthSplitPage>
  )
}
