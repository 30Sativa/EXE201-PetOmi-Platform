import { CalendarCheck, ChevronRight, Sparkles, Syringe, Utensils } from "lucide-react"

const SUGGESTIONS = [
  { text: "Bé nhà mình bỏ ăn từ sáng, mình nên theo dõi dấu hiệu nào?", icon: Utensils },
  { text: "Lịch tiêm phòng cơ bản cho chó con gồm những mũi nào?", icon: Syringe },
  { text: "Trước khi đưa thú cưng đi khám cần chuẩn bị gì?", icon: CalendarCheck },
]

/** What a new conversation begins with. */
export default function QuestionSuggestions({ onChoose }: { onChoose: (question: string) => void }) {
  return (
    <div className="relative mx-auto grid w-full max-w-3xl flex-1 content-center">
      <div className="rounded-[26px] bg-white/88 p-5 ring-1 ring-po-border/80 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
            <Sparkles className="size-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-2xl font-extrabold leading-tight text-po-text">Bắt đầu bằng một câu hỏi rõ ràng</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-po-text-muted">
              Hỏi về dinh dưỡng, lịch tiêm phòng, dấu hiệu bất thường hoặc cách chuẩn bị trước khi đưa thú cưng đi khám.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2">
          {SUGGESTIONS.map(({ text, icon: Icon }) => (
            <button
              key={text}
              type="button"
              onClick={() => onChoose(text)}
              className="group flex min-w-0 items-center gap-3 rounded-2xl bg-po-surface-muted/70 px-3 py-3 text-left text-sm font-semibold leading-6 text-po-text transition hover:bg-po-primary-soft hover:text-po-primary"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-po-primary shadow-sm shadow-orange-100/60">
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">{text}</span>
              <ChevronRight className="size-4 shrink-0 text-po-text-subtle transition group-hover:translate-x-0.5 group-hover:text-po-primary" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
