import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native'
import { colors, radius, fontSize, fontWeight, spacing } from '../tokens'

type Intent = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface BadgeProps {
  label: string
  intent?: Intent
  dot?: boolean
  style?: StyleProp<ViewStyle> 
}

const intentMap: Record<Intent, { bg: string; text: string; dot: string }> = {
  success: { bg: colors.success[50],  text: colors.success[700], dot: colors.success[500] },
  warning: { bg: colors.warning[50],  text: colors.warning[700], dot: colors.warning[500] },
  danger:  { bg: colors.danger[50],   text: colors.danger[700],  dot: colors.danger[500]  },
  info:    { bg: colors.info[50],     text: colors.info[700],    dot: colors.info[500]    },
  neutral: { bg: colors.neutral[100], text: colors.neutral[700], dot: colors.neutral[400] },
}

export function Badge({ label, intent = 'neutral', dot, style }: BadgeProps) {
  const c = intentMap[intent]
  return (
    <View style={[styles.base, { backgroundColor: c.bg }, style]}>
      {dot && <View style={[styles.dot, { backgroundColor: c.dot }]} />}
      <Text style={[styles.label, { color: c.text }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  base:  { flexDirection: 'row', alignItems: 'center', gap: spacing[1], paddingVertical: 2, paddingHorizontal: spacing[2], borderRadius: radius.full, alignSelf: 'flex-start' },
  dot:   { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: fontSize.xs, fontWeight: fontWeight.normal },
})