import { CalendarCheck, ClipboardList, PawPrint, TrendingUp } from "lucide-react"
import { Link } from "react-router-dom"

import DashboardSection from "@/components/dashboard/DashboardSection"
import UpcomingAppointment from "@/components/dashboard/owner/overview/UpcomingAppointment"
import WelcomeBanner from "@/components/dashboard/owner/overview/WelcomeBanner"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import StatCard from "@/components/dashboard/StatCard"
import Avatar from "@/components/ui/Avatar"
import EmptyState from "@/components/ui/EmptyState"
import { useOwnerAppointments } from "@/hooks/useOwnerAppointments"
import { usePetName, usePets } from "@/hooks/usePets"
import { useReminders } from "@/hooks/useReminders"
import { isUpcoming, startOf } from "@/lib/appointments"
import { appointmentStatusKey, petSpeciesLabel } from "@/lib/clinicDisplay"

const NOT_KNOWN = "-"

export default function OwnerDashboardPage() {
  const pets = usePets()
  const petName = usePetName()
  const appointments = useOwnerAppointments()
  const { data: reminders } = useReminders()

  const upcoming = appointments.data
    ?.filter((appointment) => isUpcoming(appointment))
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime())
  const completedCount = appointments.data?.filter(({ status }) => appointmentStatusKey(status) === "completed").length
  const activeReminderCount = reminders?.filter(({ status }) => status.toLowerCase() === "pending").length

  const count = (value?: number, isAtLeast = false) => (value === undefined ? NOT_KNOWN : `${value}${isAtLeast ? "+" : ""}`)

  // The most urgent first.
  const statusLine = () => {
    if (activeReminderCount) return `Bạn có ${activeReminderCount} nhắc nhở đang cần chú ý.`
    if (upcoming?.length) return `Bạn có ${upcoming.length} lịch hẹn sắp tới.`
    if (pets.data?.length === 0) return "Thêm thú cưng đầu tiên để bắt đầu hành trình chăm sóc."
    if (activeReminderCount === 0 && upcoming && pets.data) return "Mọi thứ đang ổn — không có việc nào cần gấp hôm nay."
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <WelcomeBanner statusLine={statusLine()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Thú cưng đang quản lý" value={count(pets.data?.length)} icon={PawPrint} hint="Thú cưng của bạn" />
        <StatCard label="Lịch hẹn sắp tới" value={count(upcoming?.length)} icon={CalendarCheck} hint="Chưa diễn ra" />
        <StatCard
          label="Lịch sử khám"
          value={count(completedCount, appointments.hasNextPage)}
          icon={ClipboardList}
          hint="Đã hoàn thành"
        />
        <StatCard
          label="Nhắc nhở đang hoạt động"
          value={count(activeReminderCount)}
          icon={TrendingUp}
          hint="Đang theo dõi"
        />
      </div>

      <DashboardSection
        title="Lịch hẹn sắp tới"
        subtitle="Các lịch hẹn gần nhất của thú cưng"
        action={<SeeAll to="/dashboard/owner/appointments" />}
      >
        <WhenLoaded query={appointments}>
          {() =>
            upcoming?.length ? (
              <div className="grid gap-3">
                {upcoming.slice(0, 5).map((appointment) => (
                  <UpcomingAppointment
                    key={appointment.appointmentId}
                    appointment={appointment}
                    petName={petName(appointment.petId)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CalendarCheck}
                title="Không có lịch hẹn sắp tới"
                description="Hãy đặt lịch hẹn để chăm sóc thú cưng của bạn."
              />
            )
          }
        </WhenLoaded>
      </DashboardSection>

      <DashboardSection
        title="Thú cưng của bạn"
        subtitle="Quản lý hồ sơ sức khỏe và lịch tiêm phòng"
        action={<SeeAll to="/dashboard/owner/pets" />}
      >
        <WhenLoaded query={pets}>
          {(all) =>
            all.length === 0 ? (
              <EmptyState
                icon={PawPrint}
                title="Chưa có thú cưng"
                description="Thêm thú cưng đầu tiên để bắt đầu."
                action={
                  <Link
                    to="/dashboard/owner/pets?add=1"
                    className="inline-flex h-10 items-center rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover active:translate-y-0"
                  >
                    Thêm thú cưng
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {all.slice(0, 6).map((pet) => (
                  <Link
                    key={pet.petId}
                    to={`/dashboard/owner/pets/${pet.petId}`}
                    className="flex items-center gap-3 rounded-2xl bg-po-surface-muted/75 p-4 ring-1 ring-po-border/70 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md hover:shadow-orange-200/20"
                  >
                    <Avatar src={pet.avatarUrl} alt={pet.name} size="lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-po-text">{pet.name}</p>
                      <p className="truncate text-xs text-po-text-muted">
                        {[petSpeciesLabel(pet.species), pet.breed].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )
          }
        </WhenLoaded>
      </DashboardSection>
    </div>
  )
}

function SeeAll({ to }: { to: string }) {
  return (
    <Link
      to={to}
      className="inline-flex h-9 items-center rounded-full bg-po-primary-soft px-4 text-xs font-semibold text-po-primary transition hover:-translate-y-0.5 hover:bg-po-primary hover:text-white active:translate-y-0"
    >
      Xem tất cả
    </Link>
  )
}
