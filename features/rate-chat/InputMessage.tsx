'use client'

import { RoundedButton } from '@/components/RoundedButton'

import { Field } from '@/components/ui/field'
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group'
import { RiSendInsLine } from 'react-icons/ri'
import * as React from 'react'
import { useEffect } from 'react'

interface InputMessageProps {
    /** Callback khi user gửi — nhận text đã trim. Bỏ qua khi text rỗng. */
    onSend: (text: string) => void
    /** Disable khi đang streaming hoặc chưa chọn conversation */
    disabled?: boolean
    /** Placeholder tuỳ biến theo state */
    placeholder?: string
}

export function InputMessage({
    onSend,
    disabled = false,
    placeholder = 'Trò chuyện cùng tôi',
}: InputMessageProps) {
    const [value, setValue] = React.useState('')
    const inputRef = React.useRef<HTMLInputElement>(null)

    const handleSend = () => {
        const trimmed = value.trim()
        if (!trimmed || disabled) return
        onSend(trimmed)
        setValue('')
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Enter gửi, Shift+Enter xuống dòng (mặc định của input là Enter submit)
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus()
        }
    }, [])

    return (
        <Field className="max-w-3xl">
            <InputGroup className="bg-background rounded-10 h-14 border p-1.5">
                {/* <InputGroupAddon className="border-none pl-2">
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
                </InputGroupAddon> */}

                <InputGroupInput
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    className="placeholder:text-muted-foreground/70 border-none px-2 text-lg shadow-none focus-visible:ring-0"
                    ref={inputRef}
                />

                <InputGroupAddon align="inline-end" className="gap-2 border-none pr-1">
                    <InputGroupButton
                        variant="ghost"
                        className="text-muted-foreground hover:text-foreground rounded-full size-11"
                        asChild
                    >
                        <RoundedButton onClick={handleSend} disabled={disabled || !value.trim()}>
                            <RiSendInsLine className="size-5" />
                        </RoundedButton>
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </Field>
    )
}
