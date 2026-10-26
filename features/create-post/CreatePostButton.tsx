'use client'
import { IoCreateOutline } from 'react-icons/io5'
import CreatePostDialog from './CreatePostDialog'
import { useState } from 'react'
import { RoundedButton } from '@/components/RoundedButton'
export const CreatePostButton = () => {
    const [open, setOpen] = useState(false)
    const handleOpenChange = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        setOpen(true)
    }
    return (
        <>
            <RoundedButton onClick={handleOpenChange} className="size-8">
                <IoCreateOutline />
            </RoundedButton>
            {open && <CreatePostDialog open={open} onOpenChange={setOpen} />}
        </>
    )
}
