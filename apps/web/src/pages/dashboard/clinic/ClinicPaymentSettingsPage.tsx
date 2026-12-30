import { useQuery } from "@tanstack/react-query"
import { CreditCard, Landmark, Save, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import QueryState from "@/components/dashboard/clinic/QueryState"
import MetricCard from "@/components/dashboard/MetricCard"
import EmptyState from "@/components/ui/EmptyState"
import { TextField } from "@/components/ui/fields"
import StatusBadge from "@/components/ui/StatusBadge"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import { getSePayAccountApi, upsertSePayAccountApi } from "@/services/clinic.service"
import type { ClinicSePayAccountResponse } from "@/types"

export default function ClinicPaymentSettingsPage() {
  const { clinicId } = useCurrentClinic()
  const account = useQuery({
    queryKey: queryKeys.clinic(clinicId).paymentAccount,
    queryFn: () => getSePayAccountApi(clinicId),
  })

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Thanh toán phòng khám"
        title="Cấu hình SePay"
        description="Thiết lập tài khoản nhận tiền dùng cho QR SePay và đối soát hóa đơn."
      >
        <MetricCard
          label="Trạng thái"
          value={account.data === undefined ? "-" : account.data?.isActive ? "Đang hoạt động" : "Chưa sẵn sàng"}
          icon={ShieldCheck}
          tone="info"
          className="lg:w-64"
        />
      </ClinicPageHeader>

      <QueryState query={account} errorTitle="Chưa tải được cấu hình SePay">
        {(current) => (
          <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
            <CurrentAccount account={current} />
            <AccountForm key={current?.accountNumberMasked} account={current} />
          </div>
        )}
      </QueryState>
    </div>
  )
}

function CurrentAccount({ account }: { account: ClinicSePayAccountResponse | null }) {
  return (
    <section className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-po-text">Tài khoản hiện tại</h3>
          <p className="mt-1 text-xs text-po-text-muted">Hệ thống trả số tài khoản đã che bớt.</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          <Landmark className="size-5" />
        </span>
      </div>

      <div className="mt-4">
        {account ? (
          <div className="rounded-[22px] bg-po-surface-muted/55 p-4 ring-1 ring-po-border/70">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold text-po-text">{account.bankCode}</p>
                <p className="mt-1 text-xs text-po-text-muted">{account.bankName ?? "Chưa có tên ngân hàng"}</p>
              </div>
              <StatusBadge variant={account.isActive ? "success" : "warning"} label={account.isActive ? "Đang hoạt động" : "Tạm ngưng"} />
            </div>
            <div className="mt-4 rounded-2xl bg-white px-4 py-3 ring-1 ring-po-border/70">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-po-text-subtle">Số tài khoản</p>
              <p className="mt-1 font-mono text-lg font-extrabold text-po-text">{account.accountNumberMasked}</p>
            </div>
            <p className="mt-3 text-sm font-semibold text-po-text-muted">{account.accountName ?? "Chưa có tên chủ tài khoản"}</p>
          </div>
        ) : (
          <EmptyState icon={CreditCard} title="Chưa cấu hình SePay" description="Nhập thông tin tài khoản để phòng khám có thể tạo QR thanh toán." className="py-8" />
        )}
      </div>
    </section>
  )
}

function AccountForm({ account }: { account: ClinicSePayAccountResponse | null }) {
  const { clinicId } = useCurrentClinic()
  const [values, setValues] = useState({
    bankCode: account?.bankCode ?? "",
    bankName: account?.bankName ?? "",
    accountNumber: "",
    accountName: account?.accountName ?? "",
  })
  const save = useClinicMutation({
    mutationFn: () =>
      upsertSePayAccountApi(clinicId, {
        bankCode: values.bankCode.trim(),
        bankName: values.bankName.trim() || null,
        accountNumber: values.accountNumber.trim(),
        accountName: values.accountName.trim() || null,
      }),
    failure: "Không thể lưu cấu hình SePay.",
    onSuccess: () => {
      toast.success("Đã lưu cấu hình SePay.")
      setValues((current) => ({ ...current, accountNumber: "" }))
    },
  })

  const field = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [name]: event.target.value }),
  })

  return (
    <form
      className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate()
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-po-text">Cập nhật tài khoản</h3>
          <p className="mt-1 text-xs text-po-text-muted">Mỗi lần lưu cần nhập lại số tài khoản đầy đủ vì màn hình không giữ số thật.</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-po-success-soft text-po-success">
          <Save className="size-5" />
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <TextField label="Mã ngân hàng" placeholder="VD: MBBANK" {...field("bankCode")} />
        <TextField label="Tên ngân hàng" placeholder="VD: MB Bank" {...field("bankName")} />
        <TextField label="Số tài khoản" placeholder="Nhập số tài khoản đầy đủ" autoComplete="off" {...field("accountNumber")} />
        <TextField label="Tên chủ tài khoản" placeholder="Tên chủ tài khoản" {...field("accountName")} />
      </div>
      <button
        type="submit"
        disabled={!values.bankCode.trim() || !values.accountNumber.trim() || save.isPending}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
      >
        <Save className="size-4" />
        {save.isPending ? "Đang lưu..." : "Lưu cấu hình"}
      </button>
    </form>
  )
}
