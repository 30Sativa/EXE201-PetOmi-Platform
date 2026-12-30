import Modal from "@/components/ui/Modal"
import { isPdfUrl } from "@/lib/isPdfUrl"

interface LicenseModalProps {
  clinicName: string
  url: string
  onClose: () => void
}

export default function LicenseModal({ clinicName, url, onClose }: LicenseModalProps) {
  const name = `Giấy phép phòng khám ${clinicName}`

  return (
    <Modal title={clinicName} description="Ảnh giấy phép" onClose={onClose} className="w-[min(1024px,100%)]">
      {isPdfUrl(url) ? (
        <div className="grid gap-3">
          <iframe
            src={url}
            title={name}
            className="h-[72vh] w-full rounded-2xl bg-white shadow-sm ring-1 ring-po-border/80"
          />
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex justify-self-center rounded-2xl bg-po-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-po-primary-hover"
          >
            Mở PDF trong tab mới
          </a>
        </div>
      ) : (
        <img
          src={url}
          alt={name}
          className="mx-auto max-h-[72vh] w-auto rounded-2xl bg-white object-contain shadow-sm ring-1 ring-po-border/80"
        />
      )}
    </Modal>
  )
}
