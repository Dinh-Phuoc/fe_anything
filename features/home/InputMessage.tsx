import { RoundedButton } from '@/components/RoundedButton'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field } from '@/components/ui/field'
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group'
import { PaperclipIcon, PlusIcon } from 'lucide-react'
import { RiSendInsLine } from 'react-icons/ri'
interface InputMessageProps {
    onClick: () => void
    disabled: boolean
}

export function InputMessage({ onClick, disabled }: InputMessageProps) {
    return (
        <Field className="max-w-3xl">
            <InputGroup className="bg-background rounded-10 h-14 border p-1.5">
                <InputGroupAddon className="border-none pl-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <InputGroupButton
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-muted-foreground hover:text-foreground rounded-full size-10"
                                />
                            }
                        >
                            <PlusIcon className="size-6" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            side="top"
                            align="start"
                            sideOffset={12}
                            className="w-56"
                        >
                            <DropdownMenuItem>
                                <PaperclipIcon />
                                <span>Add photos & files</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </InputGroupAddon>

                <InputGroupInput
                    placeholder="Ask anything"
                    className="placeholder:text-muted-foreground/70 border-none px-2 text-lg shadow-none focus-visible:ring-0"
                />

                <InputGroupAddon align="inline-end" className="gap-2 border-none pr-1">
                    <InputGroupButton
                        variant="ghost"
                        className="text-muted-foreground hover:text-foreground rounded-full size-11"
                        asChild
                    >
                        <RoundedButton onClick={onClick} disabled={disabled}>
                            <RiSendInsLine className="size-5" />
                        </RoundedButton>
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </Field>
    )
}
