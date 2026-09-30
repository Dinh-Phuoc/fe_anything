import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import { ComponentProps } from 'react'

interface RoundedButtonProps extends ComponentProps<typeof Button> {
    className?: string
}

export const RoundedButton = ({ className, children, ...props }: RoundedButtonProps) => {
    return (
        <Button className={cn('rounded-full w-10 h-10 border-2', className)} {...props}>
            {children}
        </Button>
    )
}
