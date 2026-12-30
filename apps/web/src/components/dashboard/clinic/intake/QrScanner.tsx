import type { IScannerControls } from "@zxing/browser"
import { Camera, CameraOff, ScanLine } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import IntakeCard from "./IntakeCard"
import { readIntakeCode, type IntakeCode } from "./intakeCode"

export default function QrScanner({ onScan }: { onScan: (code: IntakeCode) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isOn, setIsOn] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const finish = useEffectEvent((text: string) => {
    setIsOn(false)
    onScan(readIntakeCode(text))
  })

  useEffect(() => {
    if (!isOn || !videoRef.current) return

    // The camera starts only after the user has allowed it. If the scanner was closed by then, it has to go off again.
    let isClosed = false
    let camera: IScannerControls | undefined
    openCamera(videoRef.current, (text) => {
      if (!isClosed) finish(text)
    }).then(
      (opened) => {
        if (isClosed) opened.stop()
        camera = opened
      },
      () => {
        if (isClosed) return
        setIsOn(false)
        setHasFailed(true)
      },
    )

    return () => {
      isClosed = true
      camera?.stop()
    }
  }, [isOn])

  return (
    <IntakeCard
      icon={ScanLine}
      title="Quét mã QR"
      description="Đưa camera vào mã QR trên hộ chiếu thú cưng. Mã QR chia sẻ sức khỏe cũng dùng được."
      action={
        <button
          type="button"
          onClick={() => {
            setHasFailed(false)
            setIsOn(!isOn)
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
        >
          {isOn ? <CameraOff className="size-4" /> : <Camera className="size-4" />}
          {isOn ? "Tắt camera" : "Bật camera"}
        </button>
      }
    >
      <div className="overflow-hidden rounded-2xl border border-po-border bg-black">
        <video ref={videoRef} muted playsInline className="aspect-video w-full object-cover" />
      </div>
      {hasFailed ? (
        <p role="alert" className="rounded-2xl border border-po-warning/30 bg-po-warning-soft px-4 py-3 text-sm font-semibold text-po-warning">
          Không mở được camera. Hãy cho phép trình duyệt dùng camera, hoặc nhập PetOmi ID hay mã chia sẻ bằng tay.
        </p>
      ) : null}
    </IntakeCard>
  )
}

async function openCamera(video: HTMLVideoElement, onText: (text: string) => void) {
  const { BrowserMultiFormatReader } = await import("@zxing/browser")
  return new BrowserMultiFormatReader().decodeFromConstraints(
    { audio: false, video: { facingMode: { ideal: "environment" } } },
    video,
    (result) => {
      if (result) onText(result.getText())
    },
  )
}
