import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { useAssignAdmin, useRevokeAdmin, useSetUserActive } from "@/hooks/useAdminActions"
import type { AdminUserListResponse } from "@/types"

interface UserDialogProps {
  user: AdminUserListResponse
  onClose: () => void
}

const nameOf = (user: AdminUserListResponse) => user.fullName ?? user.email

/** Locks an active account and unlocks a locked one. */
export function ToggleUserDialog({ user, onClose }: UserDialogProps) {
  const setUserActive = useSetUserActive()

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() => setUserActive.mutate({ userId: user.userId, isActive: !user.isActive }, { onSettled: onClose })}
      title={user.isActive ? "Khóa tài khoản?" : "Mở khóa tài khoản?"}
      description={
        user.isActive
          ? `${nameOf(user)} sẽ không thể đăng nhập vào hệ thống.`
          : `${nameOf(user)} sẽ có thể đăng nhập trở lại.`
      }
      confirmLabel={user.isActive ? "Khóa" : "Mở khóa"}
      variant={user.isActive ? "danger" : "primary"}
      isLoading={setUserActive.isPending}
    />
  )
}

export function AssignAdminDialog({ user, onClose }: UserDialogProps) {
  const assignAdmin = useAssignAdmin()

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() => assignAdmin.mutate(user.userId, { onSettled: onClose })}
      title="Gán quyền Admin?"
      description={`${nameOf(user)} sẽ có quyền Admin và có thể truy cập dashboard quản trị hệ thống.`}
      confirmLabel="Gán Admin"
      isLoading={assignAdmin.isPending}
    />
  )
}

export function RevokeAdminDialog({ user, onClose }: UserDialogProps) {
  const revokeAdmin = useRevokeAdmin()

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() => revokeAdmin.mutate(user.userId, { onSettled: onClose })}
      title="Thu hồi quyền Admin?"
      description={`${nameOf(user)} sẽ mất quyền Admin và không còn có thể truy cập dashboard quản trị.`}
      confirmLabel="Thu hồi"
      variant="danger"
      isLoading={revokeAdmin.isPending}
    />
  )
}
