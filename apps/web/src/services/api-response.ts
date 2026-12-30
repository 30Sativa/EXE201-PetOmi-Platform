import type { AxiosResponse } from "axios"

/** The API wraps every answer as `{ success, statusCode, message, data, errors }`. */
export const unwrapResponse = <T>(response: AxiosResponse): T => response.data.data

/** For actions whose only result is a sentence for the user. */
export const unwrapMessage = (response: AxiosResponse): string => response.data.message
