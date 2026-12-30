import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "@/lib/queryKeys"
import { getClinicAppointmentsApi, type ClinicAppointmentFilters } from "@/services/clinic-appointments.service"
import {
  getClinicPublicApi,
  getClinicStaffApi,
  getInventoryApi,
  getLowStockApi,
  getMyClinicApi,
  searchClinicPetsApi,
} from "@/services/clinic.service"
import type { MyClinicResponse } from "@/types"

export function useMyClinic() {
  return useQuery({
    queryKey: queryKeys.myClinic,
    queryFn: getMyClinicApi,
    retry: false,
    staleTime: 60 * 1000,
  })
}

/** For everything below `RequireClinicPermission` or `ClinicGate`; they let nobody pass without a clinic. */
export function useCurrentClinic(): MyClinicResponse {
  const { data: clinic } = useMyClinic()
  if (!clinic) throw new Error("useCurrentClinic needs RequireClinicPermission or ClinicGate above it.")
  return clinic
}

export function useClinicAppointments(filters: ClinicAppointmentFilters, { enabled = true } = {}) {
  const { clinicId } = useCurrentClinic()
  return useQuery({
    queryKey: queryKeys.clinic(clinicId).appointments.list(filters),
    queryFn: () => getClinicAppointmentsApi(clinicId, filters),
    enabled,
  })
}

/** How many appointments there are, whatever fits on a page. */
export function useAppointmentCount(filters: Pick<ClinicAppointmentFilters, "status" | "date">) {
  return useClinicAppointments({ ...filters, page: 1, pageSize: 1 }).data?.meta.totalRecords
}

export function useClinicStaff() {
  const { clinicId } = useCurrentClinic()
  return useQuery({ queryKey: queryKeys.clinic(clinicId).doctors, queryFn: () => getClinicStaffApi(clinicId) })
}

export function useClinicPublicProfile() {
  const { clinicId } = useCurrentClinic()
  return useQuery({ queryKey: queryKeys.clinic(clinicId).publicProfile, queryFn: () => getClinicPublicApi(clinicId) })
}

/** The pets that have had an appointment here; without a search the latest ones. */
export function useKnownPets(search: string) {
  const { clinicId } = useCurrentClinic()
  return useQuery({
    queryKey: queryKeys.clinic(clinicId).petSearch(search),
    queryFn: () => searchClinicPetsApi(clinicId, { search: search || undefined, limit: 20 }),
  })
}

export function useInventory() {
  const { clinicId } = useCurrentClinic()
  return useQuery({ queryKey: queryKeys.clinic(clinicId).inventory.items, queryFn: () => getInventoryApi(clinicId) })
}

export function useLowStock({ enabled = true } = {}) {
  const { clinicId } = useCurrentClinic()
  return useQuery({
    queryKey: queryKeys.clinic(clinicId).inventory.lowStock,
    queryFn: () => getLowStockApi(clinicId),
    enabled,
  })
}
