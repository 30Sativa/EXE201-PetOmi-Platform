import { useQuery } from "@tanstack/react-query"

import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import { getExaminationByAppointmentApi } from "@/services/clinic-visit.service"

/** The examination of an appointment, or null when nobody has started one. */
export function useExamination(appointmentId: string | null) {
  const { clinicId } = useCurrentClinic()
  return useQuery({
    queryKey: queryKeys.clinic(clinicId).examinations.ofAppointment(appointmentId ?? ""),
    queryFn: () => getExaminationByAppointmentApi(appointmentId ?? ""),
    enabled: appointmentId !== null,
  })
}
