import { appointmentStatusKey } from "@/lib/clinicDisplay"

interface Appointment {
  appointmentDate: string
  startTime: string
  status: string
}

/** Day and time of an appointment are those on the clock of the clinic, in Vietnam, wherever the browser is. */
export const startOf = ({ appointmentDate, startTime }: Omit<Appointment, "status">) =>
  new Date(`${appointmentDate.slice(0, 10)}T${startTime}+07:00`)

export const isUpcoming = (appointment: Appointment, now = new Date()) =>
  ["pending", "confirmed", "checkedin"].includes(appointmentStatusKey(appointment.status)) && startOf(appointment) > now

/** Whether the owner can still cancel or move it. */
export const canStillChange = (appointment: Appointment, now = new Date()) =>
  ["pending", "confirmed"].includes(appointmentStatusKey(appointment.status)) && startOf(appointment) > now
