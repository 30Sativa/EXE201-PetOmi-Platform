import StatusBadge from "@/components/ui/StatusBadge"

export default function UserActiveBadge({ isActive }: { isActive: boolean }) {
  return (
    <StatusBadge
      variant={isActive ? "success" : "danger"}
      label={isActive ? "Hoạt động" : "Bị khóa"}
      className="whitespace-nowrap px-3 py-1 text-[11px] font-bold"
    />
  )
}
