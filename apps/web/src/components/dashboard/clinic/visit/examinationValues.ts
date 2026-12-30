import { parseDecimal, parseWholeNumber } from "@/lib/parseInput"
import type { ExaminationResponse, UpdateExaminationRequest } from "@/types"

const NUMBERS = { weightKg: parseDecimal, temperatureC: parseDecimal, heartRate: parseWholeNumber, respiratoryRate: parseWholeNumber }

type NumberField = keyof typeof NUMBERS
type TextField = "examinationNotes" | "diagnosis" | "treatmentPlan"
export type ExaminationValues = Record<NumberField | TextField | "chiefComplaint", string>
export type ExaminationErrors = Partial<Record<keyof ExaminationValues, string>>

export function valuesOf(examination: ExaminationResponse | null): ExaminationValues {
  const text = (field: keyof ExaminationValues) => examination?.[field]?.toString() ?? ""
  return {
    chiefComplaint: text("chiefComplaint"),
    weightKg: text("weightKg"),
    temperatureC: text("temperatureC"),
    heartRate: text("heartRate"),
    respiratoryRate: text("respiratoryRate"),
    examinationNotes: text("examinationNotes"),
    diagnosis: text("diagnosis"),
    treatmentPlan: text("treatmentPlan"),
  }
}

/**
 * The typed values for the API, or what is wrong with them. The API leaves out what is null: an emptied text goes as
 * "", but there is no way to take a saved number back.
 */
export function readValues(
  values: ExaminationValues,
  saved: ExaminationResponse | null,
): { request: UpdateExaminationRequest & { chiefComplaint: string }; errors: ExaminationErrors } {
  const errors: ExaminationErrors = {}
  const number = (field: NumberField) => {
    const isEmpty = !values[field].trim()
    const value = NUMBERS[field](values[field])
    if (!isEmpty && value === null) errors[field] = "Nhập một số."
    if (isEmpty && saved?.[field] != null) errors[field] = "Không xóa được số đã lưu, hãy nhập số đúng."
    return value
  }
  const text = (field: TextField) => values[field].trim() || (saved?.[field] ? "" : null)

  if (saved && !values.chiefComplaint.trim()) errors.chiefComplaint = "Nhập triệu chứng chính."
  const request = {
    chiefComplaint: values.chiefComplaint.trim() || "Khám tại quầy",
    weightKg: number("weightKg"),
    temperatureC: number("temperatureC"),
    heartRate: number("heartRate"),
    respiratoryRate: number("respiratoryRate"),
    examinationNotes: text("examinationNotes"),
    diagnosis: text("diagnosis"),
    treatmentPlan: text("treatmentPlan"),
  }

  return { request, errors }
}
