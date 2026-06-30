import { X } from 'lucide-react'

import type { UserPublic } from '@/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ALL = 'all'

interface ScheduleFiltersProps {
  masters: UserPublic[]
  masterId: string
  onMasterChange: (masterId: string) => void
  date: string
  onDateChange: (date: string) => void
}

/** Master + date filter controls for the schedule (admins). */
export function ScheduleFilters({
  masters,
  masterId,
  onMasterChange,
  date,
  onDateChange,
}: ScheduleFiltersProps) {
  const hasFilters = masterId !== '' || date !== ''

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={masterId || ALL}
        onValueChange={(value) =>
          onMasterChange(!value || value === ALL ? '' : value)
        }
      >
        <SelectTrigger className="w-48">
          <SelectValue>
            {(value) =>
              value === ALL
                ? 'All masters'
                : (masters.find((master) => master.id === value)?.full_name ??
                  'Master')
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All masters</SelectItem>
          {masters.map((master) => (
            <SelectItem key={master.id} value={master.id}>
              {master.full_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        type="date"
        className="w-44"
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
      />

      {hasFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onMasterChange('')
            onDateChange('')
          }}
        >
          <X />
          Clear
        </Button>
      ) : null}
    </div>
  )
}
