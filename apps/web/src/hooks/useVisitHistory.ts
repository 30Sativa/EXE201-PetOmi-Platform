import { useQueries } from "@tanstack/react-query"

import { usePets } from "@/hooks/usePets"
import { parseDate } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getPetExaminationsApi, getPetMedicalRecordsApi } from "@/services/pets.service"
import type { PetActivityResponse, PetMedicalRecordResponse } from "@/types"

export interface Visit {
  id: string
  petId: string
  source: string
  title: string
  note?: string | null
  date: string
  isCancelled: boolean
}

function diagnosisOf({ metadata }: PetActivityResponse): string | null {
  try {
    return (JSON.parse(metadata ?? "{}") as { diagnosis?: string | null }).diagnosis || null
  } catch {
    return null
  }
}

const fromExamination = (examination: PetActivityResponse): Visit => ({
  id: examination.activityId,
  petId: examination.petId,
  source: "Lượt khám tại phòng khám",
  title: diagnosisOf(examination) ?? "Đã khám xong",
  note: examination.description,
  date: examination.occurredAt,
  isCancelled: false,
})

const fromRecord = (record: PetMedicalRecordResponse): Visit => ({
  id: record.medicalRecordId,
  petId: record.petId,
  source: record.clinicName || "Không xác định",
  title: record.title,
  date: record.recordDate,
  isCancelled: false,
})

export const byDateDescending = (a: Visit, b: Visit) =>
  (parseDate(b.date)?.getTime() ?? 0) - (parseDate(a.date)?.getTime() ?? 0)

/** What was done to all pets of the owner: at clinics, and what the owner has written down. */
export function useVisitHistory() {
  const pets = usePets()
  const petIds = pets.data?.map((pet) => pet.petId) ?? []

  const examinations = useQueries({
    queries: petIds.map((petId) => ({
      queryKey: queryKeys.pet(petId).examinations,
      queryFn: () => getPetExaminationsApi(petId),
    })),
  })
  const records = useQueries({
    queries: petIds.map((petId) => ({
      queryKey: queryKeys.pet(petId).medicalRecords,
      queryFn: () => getPetMedicalRecordsApi(petId),
    })),
  })

  const queries = [pets, ...examinations, ...records]
  const isComplete = queries.every((query) => query.data !== undefined)

  return {
    data: isComplete
      ? [
          ...examinations.flatMap(({ data = [] }) => data.map(fromExamination)),
          ...records.flatMap(({ data = [] }) => data.map(fromRecord)),
        ]
      : undefined,
    error: queries.find((query) => query.isError)?.error ?? null,
    isError: queries.some((query) => query.isError),
    refetch: () => Promise.all(queries.filter((query) => query.isError).map((query) => query.refetch())),
  }
}
