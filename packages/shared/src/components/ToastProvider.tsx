import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { View, StyleSheet } from 'react-native'
import { Toast } from './Toast'

interface ToastEntry {
    id: number
    message: string
    intent: 'success' | 'error' | 'warning' | 'info'
}

interface ToastContextValue {
    showToast: (message: string, intent?: ToastEntry['intent']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastEntry[]>([])
    const counter = useRef(0)

    const showToast = useCallback((message: string, intent: ToastEntry['intent'] = 'info') => {
        const id = ++counter.current
        setToasts(prev => [...prev, { id, message, intent }])
    }, [])

    const dismiss = useCallback((id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id))
    }, [])

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <View style={styles.container} pointerEvents="box-none">
                {toasts.map(t => (
                    <Toast
                        key={t.id}
                        message={t.message}
                        intent={t.intent}
                        onDismiss={() => dismiss(t.id)}
                    />
                ))}
            </View>
        </ToastContext.Provider>
    )
}

export function useToast() {
    const ctx = useContext(ToastContext)
    if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
    return ctx
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 16,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 9999,
        gap: 8,
    },
})