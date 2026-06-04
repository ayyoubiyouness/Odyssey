import { Badge, Card, colors, fontSize, spacing } from "@ody/shared";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ACCENT_COLOR } from "../constants/data";
import { GetOrders200Item } from "@ody/api-client";

const STATUS_INTENT = {
    pending: 'warning',
    confirmed: 'info',
    preparing: 'info',
    ready: 'success',
    completed: 'success',
    cancelled: 'danger',
} as const

export function OrderCard({ order, onPress }: { order: GetOrders200Item; onPress: () => void }) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
            <Card style={styles.orderCard}>
                <View style={[styles.statusAccent, { backgroundColor: ACCENT_COLOR[order.status as keyof typeof ACCENT_COLOR] ?? colors.neutral[300] }]} />

                <View style={styles.orderCardBody}>
                    <View style={styles.orderCardHeader}>
                        <Text style={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                        <Badge
                            label={order.status}
                            intent={STATUS_INTENT[order.status as keyof typeof STATUS_INTENT] ?? 'neutral'}
                            dot
                        />
                    </View>

                    <View style={styles.orderCardMeta}>
                        <Text style={styles.orderMetaText}>
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric',
                                hour: '2-digit', minute: '2-digit',
                            })}
                        </Text>
                        <Text style={styles.orderTotal}>${(order.total / 100).toFixed(2)}</Text>
                    </View>

                    {order.notes ? (
                        <Text style={styles.orderNotes} numberOfLines={1}>{order.notes}</Text>
                    ) : null}

                    {order.customerId && (
                        <View style={styles.orderFooter}>
                            <Text style={styles.orderCustomer}>Customer #{order.customerId.slice(0, 6)}</Text>
                        </View>
                    )}
                </View>
            </Card>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    orderCustomer: { fontSize: fontSize.xs, color: colors.neutral[500] },
    orderFooter: { marginTop: spacing[3], paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    orderNotes: { fontSize: fontSize.xs, color: colors.neutral[400], fontStyle: 'italic', marginTop: spacing[1] },
    orderTotal: { fontSize: fontSize.md, fontWeight: '700', color: colors.brand[600] },
    orderMetaText: { fontSize: fontSize.xs, color: colors.neutral[400] },
    orderCardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[1] },
    orderId: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900] },
    statusAccent: { height: 3 },
    orderCard: { width: 240, padding: 0, overflow: 'hidden' },

    orderCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[3] },
    orderCardBody: { padding: spacing[4] },

})