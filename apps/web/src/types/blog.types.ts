export type BlogBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; text: string }

export interface BlogPost {
  /** The address: /blog/<slug> */
  slug: string
  title: string
  /** About 150 characters, for the list and for search engines. */
  description: string
  /** YYYY-MM-DD */
  date: string
  author: string
  readingMinutes: number
  tags: string[]
  /** A file in public/. */
  cover: string
  content: BlogBlock[]
}
