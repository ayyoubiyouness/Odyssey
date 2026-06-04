import { TextInput, View, Text, StyleSheet, TextInputProps } from 'react-native'
import { spacing, fontSize, colors } from '../tokens'
export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <View style={styles.formField}>
            <Text style={styles.formLabel}>{label}</Text>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    formField: { marginBottom: spacing[4] },
    formLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[700], marginBottom: spacing[1] },
})