import { useState, type FormEvent } from "react"
import { Check, Pencil, X } from "lucide-react"

import { SETTING_DEFINITIONS } from "@/components/dashboard/admin/settings/settingDefinitions"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { SystemSettingResponse } from "@/types"

interface SettingRowProps {
  setting: SystemSettingResponse
  isEditing: boolean
  isSaving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (value: string) => void
}

export default function SettingRow({ setting, isEditing, isSaving, onEdit, onCancel, onSave }: SettingRowProps) {
  const definition = SETTING_DEFINITIONS[setting.settingKey]
  const label = definition?.label ?? setting.settingKey

  return (
    <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-po-text">{label}</p>
          {definition?.type === "boolean" ? (
            <span className="inline-flex items-center rounded-2xl bg-po-surface-muted px-2 py-0.5 text-[10px] font-semibold text-po-text-muted">
              Bật/Tắt
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-po-text-muted">
          {definition?.description ?? setting.description ?? setting.settingKey}
        </p>
        <p className="mt-1 font-mono text-[10px] text-po-text-subtle">
          Cập nhật lúc: {formatDateTime(setting.updatedAt)}
        </p>
      </div>

      <div className="w-full sm:w-auto sm:shrink-0">
        {isEditing ? (
          <SettingEditor
            label={label}
            type={definition?.type}
            initialValue={setting.settingValue}
            isSaving={isSaving}
            onCancel={onCancel}
            onSave={onSave}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <span className="max-w-full break-words rounded-2xl bg-po-surface-muted/50 px-3 py-1 text-xs font-semibold text-po-text">
              {setting.settingValue}
            </span>
            <button
              type="button"
              onClick={onEdit}
              disabled={isSaving}
              title="Chỉnh sửa"
              aria-label={`Chỉnh sửa ${label}`}
              className="inline-flex size-9 items-center justify-center rounded-2xl bg-po-primary-soft text-po-primary transition hover:-translate-y-0.5 hover:bg-po-primary hover:text-white disabled:opacity-40"
            >
              <Pencil className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

interface SettingEditorProps {
  label: string
  type?: "number" | "boolean"
  initialValue: string
  isSaving: boolean
  onCancel: () => void
  onSave: (value: string) => void
}

function SettingEditor({ label, type, initialValue, isSaving, onCancel, onSave }: SettingEditorProps) {
  const [value, setValue] = useState(initialValue)
  const isOn = value === "true"

  const save = (event: FormEvent) => {
    event.preventDefault()
    onSave(value.trim())
  }

  return (
    <form onSubmit={save} className="flex flex-wrap items-center gap-2 sm:justify-end">
      {type === "boolean" ? (
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label={label}
          onClick={() => setValue(isOn ? "false" : "true")}
          className={cn(
            "inline-flex h-9 min-w-20 items-center justify-center rounded-2xl px-4 text-xs font-semibold text-white transition",
            isOn ? "bg-po-success" : "bg-po-danger",
          )}
        >
          {isOn ? "Bật" : "Tắt"}
        </button>
      ) : (
        <input
          type={type ?? "text"}
          aria-label={label}
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-9 w-full min-w-0 rounded-2xl bg-po-surface-muted/50 px-4 text-xs text-po-text ring-1 ring-po-border/60 focus:outline-none focus:ring-2 focus:ring-po-primary/40 sm:w-48"
        />
      )}

      <button
        type="submit"
        disabled={isSaving}
        title="Lưu"
        aria-label="Lưu"
        className="inline-flex size-9 items-center justify-center rounded-2xl bg-po-success text-white transition hover:-translate-y-0.5 disabled:opacity-40"
      >
        <Check className="size-4" />
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={isSaving}
        title="Hủy"
        aria-label="Hủy"
        className="inline-flex size-9 items-center justify-center rounded-2xl bg-po-surface-muted text-po-text-muted transition hover:-translate-y-0.5 disabled:opacity-40"
      >
        <X className="size-4" />
      </button>
    </form>
  )
}
