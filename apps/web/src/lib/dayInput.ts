/** Turn the value of `<input type="date">`, a day here, into the moment that the API stores in UTC. */

export const startOfDay = (day: string) => new Date(`${day}T00:00:00`).toISOString()

/** For "until this day": the day itself still counts. */
export const endOfDay = (day: string) => new Date(`${day}T23:59:59`).toISOString()
