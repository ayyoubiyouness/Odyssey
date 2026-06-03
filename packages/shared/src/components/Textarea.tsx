import { Input } from './Input'
import type { TextInputProps } from 'react-native'

interface TextareaProps extends TextInputProps {
  label?: string
  error?: string
  rows?: number
}

export function Textarea({ rows = 4, ...props }: TextareaProps) {
  return (
    <Input
      multiline
      numberOfLines={rows}
      textAlignVertical="top"
      style={{ minHeight: rows * 24 }}
      {...props}
    />
  )
}