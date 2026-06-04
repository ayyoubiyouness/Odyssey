import { colors, fontSize, radius, spacing } from "@ody/shared";
import { View, Text, StyleSheet } from "react-native";

export function StatCustomerCard({ label, value }: { label: string; value: string }) {
    return (
        <View style={styles.statCard}>
            <Text style={styles.statCardLabel}>{label}</Text>
            <Text style={styles.statCardValue}>{value}</Text>
        </View>
    )
}


const styles = StyleSheet.create({
    statCard: { flex: 1, backgroundColor: colors.neutral[50], borderRadius: radius.md, padding: spacing[3], borderWidth: 1, borderColor: colors.neutral[200] },
    statCardLabel: { fontSize: 10, fontWeight: '600', color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4 },
    statCardValue: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900] },

})