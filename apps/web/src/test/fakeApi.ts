import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { vi } from "vitest"

import { API_BASE_URL } from "@/lib/apiConfig"
import { api, publicApi } from "@/lib/axios"

export interface ApiCall {
  method: string
  path: string
  params: Record<string, unknown>
  body: unknown
  token: string | null
}

type Answer = unknown | ((call: ApiCall) => unknown)

/** Thrown or returned by an answer to refuse the call the way the API does. */
export class Refusal {
  readonly status: number
  readonly error: string

  constructor(status: number, error = "") {
    this.status = status
    this.error = error
  }
}

/**
 * Answers the calls of the web app without a server: `{ "GET /pets": [...], "POST /pets": new Refusal(409, "…") }`.
 * What an answer returns is wrapped the way the API wraps it. A call without an answer fails the test.
 */
export function fakeApi(answers: Record<string, Answer>) {
  const calls: ApiCall[] = []

  const adapter = async (config: InternalAxiosRequestConfig) => {
    const url = new URL((config.url ?? "").replace(API_BASE_URL, ""), "http://api.test")
    const path = url.pathname
    const call: ApiCall = {
      method: (config.method ?? "get").toUpperCase(),
      path,
      params: { ...Object.fromEntries(url.searchParams), ...config.params },
      body: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
      token: typeof config.headers.Authorization === "string" ? config.headers.Authorization.replace("Bearer ", "") : null,
    }
    calls.push(call)

    const key = `${call.method} ${path}`
    if (!(key in answers)) throw new Error(`The test has no answer for ${key}`)

    const answer = answers[key]
    const result = await (typeof answer === "function" ? answer(call) : answer)
    const status = result instanceof Refusal ? result.status : 200
    const data = result instanceof Refusal
      ? { success: false, statusCode: status, message: null, data: null, errors: result.error ? [result.error] : null }
      : { success: true, statusCode: 200, message: "Success", data: result, errors: null }
    const response = { data, status, statusText: "", headers: {}, config }

    if (status >= 400) throw new AxiosError(`Request failed with status code ${status}`, undefined, config, null, response)
    return response
  }

  for (const client of [api, publicApi, axios]) client.defaults.adapter = adapter as never

  return {
    calls,
    answers,
    callsTo: (key: string) => calls.filter((call) => `${call.method} ${call.path}` === key),
  }
}

/** An answer that waits until the test lets it go. */
export function pending<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { answer: vi.fn(() => promise), resolve }
}
