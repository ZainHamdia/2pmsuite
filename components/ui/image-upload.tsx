"use client"

import { useState, useRef } from 'react'
import { Camera, User } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  value?: File | string
  onChange: (file: File | null) => void
  disabled?: boolean
  className?: string
  maxSize?: number // in MB
  accept?: string
}

export function ImageUpload({
  value,
  onChange,
  disabled = false,
  className,
  maxSize = 5, // 5MB default
  accept = "image/*"
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Set initial preview if value is a string (URL)
  useState(() => {
    if (typeof value === 'string' && value) {
      setPreview(value)
    }
  })

  const handleFileSelect = (file: File) => {
    if (file.size > maxSize * 1024 * 1024) {
      alert(`File size must be less than ${maxSize}MB`)
      return
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    onChange(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (disabled) return

    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleRemove = () => {
    setPreview(null)
    onChange(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  return (
    <div className={cn("w-full", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={disabled}
        className="hidden"
      />
      
      {preview ? (
        <div className="relative group">
          <div className="relative w-32 h-32 mx-auto rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-lg">
            <img
              src={preview}
              alt="Profile preview"
              className="w-full h-full object-cover"
            />
            {!disabled && (
              <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                   onClick={handleClick}>
                <div className="bg-white bg-opacity-90 rounded-full p-3">
                  <Camera className="w-6 h-6 text-gray-700" />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "relative w-32 h-32 mx-auto rounded-full border-2 border-dashed border-gray-300 bg-gray-50 cursor-pointer transition-all hover:border-brand-teal hover:bg-light-teal/20",
            dragActive && "border-brand-teal bg-light-teal/20",
            disabled && "cursor-not-allowed opacity-50"
          )}
          onClick={handleClick}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
            <User className="w-12 h-12 mb-3 text-gray-400" />
            <div className="bg-brand-teal rounded-full p-2 mb-2">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}