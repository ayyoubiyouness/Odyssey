// packages/shared/src/components/ui/Button.tsx
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native'
import { colors, spacing, radius, fontSize, fontWeight } from '../tokens'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps {
  label: string
  onPress?: () => void
  variant?: Variant
  size?: Size
  loading?: boolean
  disabled?: boolean
  leftIcon?: React.ReactNode
}

export function Button({
  label, onPress, variant = 'primary', size = 'md', loading, disabled, leftIcon
}: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.base, styles[variant], styles[size], (disabled || loading) && styles.disabled]}
      activeOpacity={0.75}
    >
      {loading
        ? <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.brand[500]} size="small" />
        : <>
            {leftIcon}
            <Text style={[styles.label, styles[`label_${variant}`], styles[`label_${size}`]]}>
              {label}
            </Text>
          </>
      }
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], borderRadius: radius.md, borderWidth: 1 },
  primary:   { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
  secondary: { backgroundColor: colors.neutral[100], borderColor: colors.neutral[300] },
  ghost:     { backgroundColor: 'transparent', borderColor: 'transparent' },
  danger:    { backgroundColor: colors.danger[500], borderColor: colors.danger[700] },
  disabled:  { opacity: 0.45 },
  sm:        { paddingVertical: spacing[1], paddingHorizontal: spacing[3] },
  md:        { paddingVertical: spacing[2], paddingHorizontal: spacing[4] },
  lg:        { paddingVertical: spacing[3], paddingHorizontal: spacing[6] },
  label:           { fontWeight: fontWeight.semibold },
  label_primary:   { color: '#fff' },
  label_secondary: { color: colors.neutral[800] },
  label_ghost:     { color: colors.brand[500] },
  label_danger:    { color: '#fff' },
  label_sm:        { fontSize: fontSize.xs },
  label_md:        { fontSize: fontSize.sm },
  label_lg:        { fontSize: fontSize.md },
})