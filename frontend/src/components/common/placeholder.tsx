import type { ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface PlaceholderProps {
  title: string
  description?: string
  icon?: ReactNode
  className?: string
}

/**
 * Generic "not built yet / empty state" panel. Used as the body of feature
 * pages until they are implemented.
 */
export function Placeholder({
  title,
  description,
  icon,
  className,
}: PlaceholderProps) {
  return (
    <Card className={cn('border-dashed', className)}>
      <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        {icon ? <div className="text-muted-foreground">{icon}</div> : null}
        <div className="space-y-1">
          <p className="font-medium">{title}</p>
          {description ? (
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
