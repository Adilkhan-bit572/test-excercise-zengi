import { useId } from 'react'
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
}

/** Reusable, fully-typed select bound to a React Hook Form field. */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = 'Select…',
  disabled,
}: SelectFieldProps<T>) {
  const id = useId()
  const { field, fieldState } = useController({ control, name })

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
      >
        <SelectTrigger
          id={id}
          onBlur={field.onBlur}
          disabled={disabled}
          aria-invalid={!!fieldState.error}
        >
          <SelectValue placeholder={placeholder}>
            {(value) =>
              options.find((option) => option.value === value)?.label ??
              placeholder
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {fieldState.error ? (
        <p className="text-sm text-destructive">{fieldState.error.message}</p>
      ) : null}
    </div>
  )
}
