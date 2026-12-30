import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { startOf } from "@/lib/appointments"
import { queryKeys } from "@/lib/queryKeys"
import {
  bookAppointmentApi,
  cancelAppointmentApi,
  getAvailableSlotsApi,
  getOwnerAppointmentsApi,
  rescheduleAppointmentApi,
} from "@/services/appointments.service"
import type { RescheduleAppointmentRequest } from "@/types"

const PAGE_SIZE = 50

/** The latest appointments first; the older ones only when `fetchNextPage` is called. */
export const useOwnerAppointments = () =>
  useInfiniteQuery({
    queryKey: queryKeys.ownerAppointments,
    queryFn: ({ pageParam }) => getOwnerAppointmentsApi({ page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.pageNumber * meta.pageSize < meta.totalRecords ? meta.pageNumber + 1 : undefined,
    select: ({ pages }) => pages.flatMap((page) => page.items),
  })

/** Refreshes after a refusal too: it often means that the appointment or the free times have changed. */
export function useAppointmentChanges() {
  const queryClient = useQueryClient()

  const onSettled = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.ownerAppointments })
    void queryClient.invalidateQueries({ queryKey: queryKeys.freeSlots.all })
    // The API makes the reminders of an appointment itself.
    void queryClient.invalidateQueries({ queryKey: queryKeys.reminders })
  }

  return {
    book: useMutation({ mutationFn: bookAppointmentApi, onSettled }),
    cancel: useMutation({
      mutationFn: (appointmentId: string) => cancelAppointmentApi(appointmentId, {}),
      onSettled,
    }),
    reschedule: useMutation({
      mutationFn: ({ appointmentId, ...request }: RescheduleAppointmentRequest & { appointmentId: string }) =>
        rescheduleAppointmentApi(appointmentId, request),
      onSettled,
    }),
  }
}

export interface SlotSearch {
  clinicId: string
  vetClinicId?: string
  serviceId?: string
}

/** The times of a day that can still be booked. Never from the cache alone: others book at the same time. */
export const useFreeSlots = (search: SlotSearch, date: string) =>
  useQuery({
    queryKey: queryKeys.freeSlots.of({ ...search, date }),
    queryFn: () => getAvailableSlotsApi({ ...search, date }),
    enabled: date !== "",
    staleTime: 0,
    select: (slots) =>
      slots.filter(({ isAvailable, startTime }) => isAvailable && startOf({ appointmentDate: date, startTime }) > new Date()),
  })
