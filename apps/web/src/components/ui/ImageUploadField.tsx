import { useRef, useState, type ChangeEvent } from "react"
import { Camera, FileText, Upload, X } from "lucide-react"

import { getErrorMessage } from "@/lib/apiError"
import { isPdfUrl } from "@/lib/isPdfUrl"
import { cn } from "@/lib/utils"
import { uploadImageApi, type CloudinaryUploadResult, type ImageType } from "@/services/upload.service"

interface ImageUploadFieldProps {
  label?: string
  value?: string
  onChange: (url: string) => void
  imageType: ImageType
  resourceId?: string
  disabled?: boolean
  accept?: string
  maxSizeMb?: number
  previewClassName?: string
  buttonOnly?: boolean
  buttonLabel?: string
  buttonClassName?: string
  showHelpText?: boolean
  helpText?: string
  emptyLabel?: string
  replaceLabel?: string
  onUploadComplete?: (result: CloudinaryUploadResult) => void
  onUploadStateChange?: (isUploading: boolean) => void
}

interface Preview {
  url: string
  isPdf: boolean
}

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold transition disabled:opacity-60"
const SMALL_BUTTON = "h-8 gap-1.5 px-3 text-xs [&_svg]:size-3"

/** The API names the field that is missing, which means nothing to the user. */
function describeFailure(error: unknown, imageType: ImageType) {
  const reason = getErrorMessage(error, "Tải lên thất bại. Vui lòng thử lại.")
  if (!/resourceid|clinicid|petid|imagetype/i.test(reason)) return reason

  return imageType === "clinic_license"
    ? "Chưa thể tải lên giấy phép. Vui lòng tải lại trang hoặc thử lại sau."
    : "Chưa thể tải lên do thiếu thông tin liên kết. Vui lòng thử lại sau."
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  imageType,
  resourceId,
  disabled,
  accept = "image/jpeg,image/png,image/webp",
  maxSizeMb = 5,
  previewClassName,
  buttonOnly = false,
  buttonLabel,
  buttonClassName,
  showHelpText = true,
  helpText = `JPG, PNG, WEBP, tối đa ${maxSizeMb}MB`,
  emptyLabel = "Tải file lên",
  replaceLabel = "Thay file",
  onUploadComplete,
  onUploadStateChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [sending, setSending] = useState<Preview | null>(null)
  const [uploaded, setUploaded] = useState<Preview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null)

  const isUploading = sending !== null
  const saved = value ? { url: value, isPdf: isPdfUrl(value) || (uploaded?.url === value && uploaded.isPdf) } : null
  const preview = sending ?? saved
  const message = error ?? (preview && preview.url === brokenUrl ? "Không thể tải ảnh xem trước." : null)

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Without this the browser reports no change when the same file is chosen again.
    event.target.value = ""
    if (!file) return

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`Dung lượng tối đa là ${maxSizeMb}MB.`)
      return
    }

    const isPdf = file.type === "application/pdf"
    const localUrl = URL.createObjectURL(file)
    setSending({ url: localUrl, isPdf })
    setError(null)
    onUploadStateChange?.(true)
    try {
      const result = await uploadImageApi(file, imageType, resourceId)
      setUploaded({ url: result.secureUrl, isPdf: result.format ? result.format.toLowerCase() === "pdf" : isPdf })
      onChange(result.secureUrl)
      onUploadComplete?.(result)
    } catch (failure) {
      setError(describeFailure(failure, imageType))
    } finally {
      URL.revokeObjectURL(localUrl)
      setSending(null)
      onUploadStateChange?.(false)
    }
  }

  const chooseFile = () => inputRef.current?.click()

  const remove = () => {
    setError(null)
    onChange("")
  }

  const removeButton = (className?: string) => (
    <button
      type="button"
      onClick={remove}
      disabled={isUploading}
      className={cn(BUTTON, "text-po-danger hover:bg-po-danger-soft", className)}
    >
      <X className="size-4" />
      Xóa
    </button>
  )

  const uploadingLabel = (
    <>
      <Upload className="size-4 animate-pulse" />
      Đang tải lên...
    </>
  )

  let content
  if (buttonOnly) {
    content = (
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={chooseFile}
          disabled={disabled || isUploading}
          className={buttonClassName ?? cn(BUTTON, "text-po-text hover:bg-po-surface-muted")}
        >
          {isUploading ? (
            uploadingLabel
          ) : (
            <>
              <Camera className="size-4" />
              {buttonLabel ?? (preview ? replaceLabel : emptyLabel)}
            </>
          )}
        </button>
        {preview && !disabled ? removeButton() : null}
      </div>
    )
  } else if (preview) {
    content = (
      <>
        {preview.isPdf ? (
          <a
            href={preview.url}
            target="_blank"
            rel="noreferrer"
            className={
              previewClassName ??
              "flex h-24 w-full items-center justify-center gap-2 rounded-xl border border-po-border bg-white text-sm font-semibold text-po-primary"
            }
          >
            <FileText className="size-5" />
            PDF đã tải lên
          </a>
        ) : (
          <img
            src={preview.url}
            alt="Ảnh xem trước"
            className={previewClassName ?? "h-24 w-full rounded-xl border border-po-border object-cover"}
            onError={() => setBrokenUrl(preview.url)}
          />
        )}
        {disabled ? null : (
          <div className="mt-0.5 flex gap-2">
            <button
              type="button"
              onClick={chooseFile}
              disabled={isUploading}
              className={cn(BUTTON, "text-po-text hover:bg-po-surface-muted", SMALL_BUTTON)}
            >
              <Camera />
              {replaceLabel}
            </button>
            {removeButton(SMALL_BUTTON)}
          </div>
        )}
        {isUploading ? <p className="text-xs text-po-text-muted">Đang tải lên...</p> : null}
      </>
    )
  } else {
    content = (
      <button
        type="button"
        onClick={chooseFile}
        disabled={disabled}
        className="flex h-24 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-po-border bg-po-surface-muted text-sm font-semibold text-po-text-muted transition hover:border-po-primary hover:text-po-primary disabled:opacity-60"
      >
        <Camera className="size-4" />
        {emptyLabel}
      </button>
    )
  }

  return (
    <div className="grid gap-1.5">
      {label ? <span className="text-sm font-semibold text-po-text">{label}</span> : null}
      {content}
      {message ? <p role="alert" className="text-xs text-po-danger">{message}</p> : null}
      {showHelpText && (buttonOnly || !preview) ? (
        <p className="text-xs text-po-text-subtle">{helpText}</p>
      ) : null}
      <input ref={inputRef} type="file" accept={accept} onChange={upload} className="hidden" />
    </div>
  )
}
