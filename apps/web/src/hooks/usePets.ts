import { useQuery, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "@/lib/queryKeys"
import {
  getPetAccessApi,
  getPetByIdApi,
  getPetHealthProfileApi,
  getPetMedicalRecordsApi,
  getPetPhotosApi,
  getPetsApi,
  getPetWeightLogsApi,
} from "@/services/pets.service"

export const usePets = () => useQuery({ queryKey: queryKeys.pets, queryFn: getPetsApi })

/** For lists whose items carry only the id of the pet. */
export function usePetName() {
  const { data: pets } = usePets()
  return (petId: string) => pets?.find((pet) => pet.petId === petId)?.name ?? "Không rõ"
}

export const usePet = (petId: string) =>
  useQuery({ queryKey: queryKeys.pet(petId).detail, queryFn: () => getPetByIdApi(petId) })

/** The data is null for a pet without a health profile. */
export const usePetHealthProfile = (petId: string, enabled = true) =>
  useQuery({ queryKey: queryKeys.pet(petId).healthProfile, queryFn: () => getPetHealthProfileApi(petId), enabled })

/** The latest first. */
export const usePetWeightLogs = (petId: string) =>
  useQuery({ queryKey: queryKeys.pet(petId).weightLogs, queryFn: () => getPetWeightLogsApi(petId) })

export const usePetMedicalRecords = (petId: string) =>
  useQuery({ queryKey: queryKeys.pet(petId).medicalRecords, queryFn: () => getPetMedicalRecordsApi(petId) })

export const usePetPhotos = (petId: string) =>
  useQuery({ queryKey: queryKeys.pet(petId).photos, queryFn: () => getPetPhotosApi(petId) })

export const usePetAccess = (petId: string) =>
  useQuery({ queryKey: queryKeys.pet(petId).access, queryFn: () => getPetAccessApi(petId) })

/** After any change to a pet: the lists that show it, its own page and the reminders the API makes from its records. */
export function useRefreshPet() {
  const queryClient = useQueryClient()

  return (petId: string) => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.pets })
    void queryClient.invalidateQueries({ queryKey: queryKeys.pet(petId).all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.reminders })
  }
}
