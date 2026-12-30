import { useExamination } from "@/hooks/useExamination"
import type { InvoiceResponse } from "@/types"

/**
 * What a cashier has to know before taking the money: paying completes an appointment that is checked in, and an
 * examination can only be started and completed while the appointment is open.
 */
export function usePaymentWarning(invoice: InvoiceResponse): string | null {
  const { data: examination } = useExamination(invoice.status === "Unpaid" ? invoice.appointmentId : null)
  if (examination === undefined || examination?.status === "Completed") return null

  return examination
    ? "Lưu ý: phiếu khám chưa hoàn tất. Nếu khách đã check-in, thu tiền sẽ đóng lịch hẹn và phiếu khám này không thể hoàn tất được nữa."
    : "Lưu ý: lịch hẹn chưa có phiếu khám. Nếu khách đã check-in, thu tiền sẽ đóng lịch hẹn và không thể lập phiếu khám được nữa."
}
