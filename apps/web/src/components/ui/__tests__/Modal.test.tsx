import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import Modal from "@/components/ui/Modal"

describe("Modal", () => {
  const onClose = vi.fn()
  const open = (isBusy = false) => {
    onClose.mockClear()
    render(<Modal title="Ghi nhận cân nặng" onClose={onClose} isBusy={isBusy}>nội dung</Modal>)
    return screen.getByRole("dialog", { name: "Ghi nhận cân nặng" })
  }

  const clickBeside = (dialog: HTMLElement) => {
    fireEvent.mouseDown(dialog.parentElement!)
    fireEvent.mouseUp(dialog.parentElement!)
    fireEvent.click(dialog.parentElement!)
  }

  it("closes with the button, Escape and a click beside it", () => {
    const dialog = open()
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }))
    fireEvent.keyDown(document, { key: "Escape" })
    clickBeside(dialog)

    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it("stays open when somebody drags the scrollbar beside it", () => {
    const dialog = open()
    // Browsers report the press on a scrollbar, but no click.
    fireEvent.mouseDown(dialog.parentElement!)
    fireEvent.mouseUp(dialog.parentElement!)

    expect(onClose).not.toHaveBeenCalled()
  })

  it("stays open when a drag ends beside it", () => {
    const dialog = open()
    fireEvent.mouseDown(screen.getByText("nội dung"))
    fireEvent.mouseUp(dialog.parentElement!)
    fireEvent.click(dialog.parentElement!)

    expect(onClose).not.toHaveBeenCalled()
  })

  it("cannot be closed while it is saving", () => {
    const dialog = open(true)
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }))
    fireEvent.keyDown(document, { key: "Escape" })
    clickBeside(dialog)

    expect(onClose).not.toHaveBeenCalled()
  })
})
