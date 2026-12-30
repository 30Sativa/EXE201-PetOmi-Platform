import { useState } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import ImageUploadField from "@/components/ui/ImageUploadField"
import { fakeApi, Refusal } from "@/test/fakeApi"

const UPLOAD = "POST /images"
const file = (name = "meo.png", type = "image/png") => new File(["x".repeat(2000)], name, { type })

function Form({ savedUrl = "", maxSizeMb }: { savedUrl?: string; maxSizeMb?: number }) {
  const [url, setUrl] = useState(savedUrl)

  return (
    <>
      <ImageUploadField imageType="pet_avatar" value={url} onChange={setUrl} maxSizeMb={maxSizeMb} accept="image/*,application/pdf" />
      <button onClick={() => setUrl("https://cdn.test/other.png")}>chọn ảnh khác</button>
    </>
  )
}

const input = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type="file"]')!

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:preview")
  URL.revokeObjectURL = vi.fn()
})

describe("ImageUploadField", () => {
  it("shows the uploaded file", async () => {
    fakeApi({ [UPLOAD]: { secureUrl: "https://cdn.test/meo.png", format: "png" } })
    const { container } = render(<Form />)

    await userEvent.upload(input(container), file())

    await waitFor(() => expect(screen.getByRole("img")).toHaveAttribute("src", "https://cdn.test/meo.png"))
  })

  it("links to an uploaded PDF, also when its address does not say what it is", async () => {
    fakeApi({ [UPLOAD]: { secureUrl: "https://cdn.test/license", format: "pdf" } })
    const { container } = render(<Form />)

    await userEvent.upload(input(container), file("license.pdf", "application/pdf"))

    await waitFor(() =>
      expect(screen.getByRole("link", { name: "PDF đã tải lên" })).toHaveAttribute("href", "https://cdn.test/license"),
    )
  })

  it("says why a file was refused and keeps the picture before", async () => {
    fakeApi({ [UPLOAD]: new Refusal(400, "Định dạng không được hỗ trợ.") })
    const { container } = render(<Form savedUrl="https://cdn.test/old.png" />)

    await userEvent.upload(input(container), file())

    expect(await screen.findByText("Định dạng không được hỗ trợ.")).toBeInTheDocument()
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://cdn.test/old.png")
  })

  it("lets the user choose the same file again after it was too big", async () => {
    const { container } = render(<Form maxSizeMb={0.001} />)

    await userEvent.upload(input(container), file())

    expect(screen.getByText("Dung lượng tối đa là 0.001MB.")).toBeInTheDocument()
    expect(input(container).files).toHaveLength(0)
  })

  it("shows another picture as soon as the form has one", async () => {
    render(<Form savedUrl="https://cdn.test/old.png" />)

    await userEvent.click(screen.getByText("chọn ảnh khác"))

    expect(screen.getByRole("img")).toHaveAttribute("src", "https://cdn.test/other.png")
  })
})
