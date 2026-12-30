export default function PostTags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span key={tag} className="rounded-full bg-po-primary-soft px-2.5 py-1 text-[11px] font-semibold text-po-primary">
          {tag}
        </span>
      ))}
    </div>
  )
}
