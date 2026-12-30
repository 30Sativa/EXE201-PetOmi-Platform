interface AuthSubmitButtonProps {
  label: string
  busyLabel: string
  isBusy: boolean
}

export default function AuthSubmitButton({ label, busyLabel, isBusy }: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isBusy}
      className="h-12 w-full rounded-full bg-po-primary text-[15px] font-semibold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover hover:shadow-xl active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
    >
      {isBusy ? busyLabel : label}
    </button>
  )
}
