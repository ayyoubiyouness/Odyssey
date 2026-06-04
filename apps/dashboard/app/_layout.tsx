import { Stack, useRouter, usePathname } from 'expo-router'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import {  ToastProvider } from '@ody/shared'
import { Sidebar } from './components/Sidebar'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
})


export default function Layout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <View style={styles.shell}>
          {Platform.OS === 'web' && <Sidebar />}
          <View style={styles.main}>
            <Stack screenOptions={{ headerShown: false }} />
          </View>
        </View>
      </ToastProvider>
    </QueryClientProvider>
  )
}

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: 'row', backgroundColor: colors.neutral[50] },
  main: { flex: 1 },
})
