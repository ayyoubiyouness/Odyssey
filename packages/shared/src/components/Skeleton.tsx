import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, ViewStyle } from 'react-native'
import { colors, radius } from '../tokens'

interface SkeletonProps {
  width?: number | string
  height?: number
  style?: ViewStyle
  rounded?: boolean
}

export function Skeleton({ width = '100%', height = 16, style, rounded }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1,   duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  return (
    <Animated.View
      style={[
        styles.base,
        { width: width as any, height, borderRadius: rounded ? 999 : radius.sm },
        { opacity },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.neutral[200] },
})