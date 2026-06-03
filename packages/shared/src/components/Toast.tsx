import { useEffect, useRef } from 'react'
import { Animated, View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { colors, radius, spacing, fontSize } from '../tokens'

type ToastIntent = 'success' | 'error' | 'warning' | 'info'

interface ToastProps {
  message: string
  intent?: ToastIntent
  onDismiss?: () => void
  duration?: number
}

const intentStyles: Record<ToastIntent, { bg: string; text: string; border: string }> = {
  success: { bg: colors.success[50],  text: colors.success[700], border: colors.success[500] },
  error:   { bg: colors.danger[50],   text: colors.danger[700],  border: colors.danger[500]  },
  warning: { bg: colors.warning[50],  text: colors.warning[700], border: colors.warning[500] },
  info:    { bg: colors.info[50],     text: colors.info[700],    border: colors.info[500]    },
}

export function Toast({ message, intent = 'info', onDismiss, duration = 3000 }: ToastProps) {
  const translateY = useRef(new Animated.Value(-80)).current

  useEffect(() => {
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start()
    const t = setTimeout(() => {
      Animated.timing(translateY, { toValue: -80, duration: 300, useNativeDriver: true })
        .start(() => onDismiss?.())
    }, duration)
    return () => clearTimeout(t)
  }, [])

  const s = intentStyles[intent]
  return (
    <Animated.View style={[styles.toast, { backgroundColor: s.bg, borderLeftColor: s.border, transform: [{ translateY }] }]}>
      <Text style={[styles.message, { color: s.text }]}>{message}</Text>
      <TouchableOpacity onPress={onDismiss}><Text style={{ color: s.text }}>✕</Text></TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[3], borderRadius: radius.md, borderLeftWidth: 3, gap: spacing[2], maxWidth: 400 },
  message: { fontSize: fontSize.sm, flex: 1 },
})