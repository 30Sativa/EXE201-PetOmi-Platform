import { CalendarDays, Clock } from "lucide-react"

import { formatDate } from "@/lib/format"
import type { BlogPost } from "@/types"

/** Date and reading time; the icons follow the text size around them. */
export default function PostMeta({ post }: { post: BlogPost }) {
  return (
    <>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-[1.15em]" />
        {formatDate(post.date, { day: "numeric", month: "long", year: "numeric" })}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="size-[1.15em]" />
        {post.readingMinutes} phút đọc
      </span>
    </>
  )
}
