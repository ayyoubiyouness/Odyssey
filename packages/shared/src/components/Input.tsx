import { TextInput, View, Text, StyleSheet, TextInputProps } from 'react-native'
import { colors, radius, fontSize, spacing } from '../tokens'

interface InputProps extends TextInputProps {
  label?: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, style, ...props }: InputProps) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={colors.neutral[400]}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper:    { gap: spacing[1] },
  label:      { fontSize: fontSize.sm, color: colors.neutral[700], fontWeight: '500' },
  input:      { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.md, color: colors.neutral[900], backgroundColor: colors.neutral[0] },
  inputError: { borderColor: colors.danger[500] },
  error:      { fontSize: fontSize.xs, color: colors.danger[600] },
  hint:       { fontSize: fontSize.xs, color: colors.neutral[500] },
})