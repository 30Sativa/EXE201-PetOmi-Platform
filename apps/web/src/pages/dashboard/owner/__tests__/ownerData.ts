import { screen } from "@testing-library/react"

import type { AppointmentListItemResponse, PetHealthProfileResponse, PetResponse, ReminderResponse } from "@/types"

export const mochi: PetResponse = {
  petId: "mochi",
  ownerUserId: "u1",
  name: "Mochi",
  species: "Dog",
  breed: "Corgi",
  gender: "Male",
  dateOfBirth: "2023-01-15",
  isBirthDateEstimated: false,
  avatarUrl: null,
  avatarCloudinaryPublicId: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: null,
}

export const luna: PetResponse = { ...mochi, petId: "luna", name: "Luna", species: "Cat", breed: null, gender: "Female" }

export const mochisHealth: PetHealthProfileResponse = {
  petHealthProfileId: "h1",
  petId: "mochi",
  currentWeightKg: 9.5,
  color: "Vàng cỏ",
  isNeutered: "Yes",
  allergies: "Hải sản",
  chronicConditions: null,
  microchipNumber: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: null,
}

export function appointment(changes: Partial<AppointmentListItemResponse> = {}): AppointmentListItemResponse {
  return {
    appointmentId: "a1",
    clinicId: "c1",
    serviceId: null,
    petId: "mochi",
    vetClinicId: "v1",
    appointmentDate: "2026-06-10",
    startTime: "15:00:00",
    endTime: "15:30:00",
    appointmentType: "Checkup",
    status: "Confirmed",
    isWalkIn: false,
    createdAt: "2026-06-01T00:00:00Z",
    ...changes,
  }
}

export function reminder(changes: Partial<ReminderResponse> = {}): ReminderResponse {
  return {
    reminderId: "r1",
    userId: "u1",
    petId: "mochi",
    reminderType: "Deworming",
    entityType: null,
    entityId: null,
    sourceType: "Manual",
    createdByUserId: "u1",
    title: "Tẩy giun cho Mochi",
    message: null,
    remindAt: "2026-06-12T02:00:00Z",
    status: "Pending",
    isEnabled: true,
    repeatRule: null,
    repeatUntil: null,
    sentAt: null,
    dismissedAt: null,
    createdAt: "2026-06-01T00:00:00Z",
    updatedAt: null,
    ...changes,
  }
}

/** What kind of toast a sentence appeared in; an error in a green toast looks like a success. */
export async function kindOfToast(text: string | RegExp) {
  const sentence = await screen.findByText(text)
  return sentence.closest("[data-sonner-toast]")?.getAttribute("data-type")
}
