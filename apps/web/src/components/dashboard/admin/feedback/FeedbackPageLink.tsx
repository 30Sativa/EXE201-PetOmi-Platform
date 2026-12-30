/** The address comes from the browser of the sender, so only a web address becomes a link. */
export default function FeedbackPageLink({ url }: { url: string | null }) {
  if (!url) return <span className="text-xs text-po-text-subtle">-</span>
  if (!/^https?:\/\//i.test(url)) return <span className="line-clamp-2 text-xs text-po-text-muted">{url}</span>

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="line-clamp-2 text-xs font-semibold text-po-primary hover:underline"
    >
      {url}
    </a>
  )
}
