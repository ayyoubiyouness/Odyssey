import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native'
import { colors, radius, shadow, spacing } from '../tokens'

interface CardProps {
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
  padded?: boolean
}

export function Card({ children, style, padded = true }: CardProps) {
  return (
    <View style={[styles.card, padded && styles.padded, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card:   { backgroundColor: colors.neutral[0], borderRadius: radius.lg, borderWidth: 1, borderColor: colors.neutral[200] },
  padded: { padding: spacing[4] },
})