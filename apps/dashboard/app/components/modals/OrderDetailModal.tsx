import { GetOrders200Item, PatchOrdersIdStatusBodyStatus } from "@ody/api-client"
import { Badge, Button, colors, fontSize, radius, spacing } from "@ody/shared";
import { Modal, ScrollView, Text, TouchableOpacity, StyleSheet, View } from 'react-native'
import { VALID_ACTIONS } from "../../constants/data";


const STATUS_INTENT = {
    pending: 'warning',
    confirmed: 'info',
    preparing: 'info',
    ready: 'success',
    completed: 'success',
    cancelled: 'danger',
} as const


function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailRowLabel}>{label}</Text>
            <Text style={[styles.detailRowValue, mono && styles.detailRowMono]} numberOfLines={1}>
                {value}
            </Text>
        </View>
    )
}

export function OrderDetailModal({ order, onClose, onAction, isUpdating }: {
    order: GetOrders200Item | null
    onClose: () => void
    onAction: (id: string, status: PatchOrdersIdStatusBodyStatus) => void
    isUpdating: boolean
}) {
    console.log("selected order", order)
    const actions = order ? (VALID_ACTIONS[order.status] ?? []) : []

    return (
        <Modal
            visible={!!order}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
                    {order && (
                        <ScrollView>
                            <View style={styles.modalHeader}>
                                <View>
                                    <Text style={styles.modalTitle}>Order #{order.id.slice(0, 8).toUpperCase()}</Text>
                                    <Text style={styles.modalSubtitle}>
                                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                                            weekday: 'short', month: 'long', day: 'numeric',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </Text>
                                </View>
                                <TouchableOpacity onPress={onClose}>
                                    <Text style={styles.modalClose}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionLabel}>Status</Text>
                                <Badge
                                    label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                    intent={STATUS_INTENT[order.status as keyof typeof STATUS_INTENT] ?? 'neutral'}
                                    dot
                                />
                            </View>

                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionLabel}>Details</Text>
                                <View style={styles.detailsCard}>
                                    <DetailRow label="Order ID" value={order.id} mono />
                                    <DetailRow label="Total" value={`$${(order.total / 100).toFixed(2)}`} />
                                    <DetailRow label="Customer" value={order.customerId ?? 'Guest'} />
                                    {order.notes && <DetailRow label="Notes" value={order.notes} />}
                                    {order.items?.length > 0 && (
                                        <View style={styles.modalSection}>
                                            <Text style={styles.modalSectionLabel}>Items</Text>
                                            <View style={styles.detailsCard}>
                                                {order.items.map((item, index) => (
                                                    <DetailRow
                                                        key={index}
                                                        label={item.name}
                                                        value={`$${(item.price / 100).toFixed(2)}`}
                                                    />
                                                ))}
                                            </View>
                                        </View>
                                    )}
                                </View>

                            </View>

                            {actions.length > 0 && (
                                <View style={styles.modalSection}>
                                    <Text style={styles.modalSectionLabel}>Update status</Text>
                                    <View style={styles.actionsGrid}>
                                        {actions.map(action => (
                                            <Button
                                                key={action.next}
                                                label={isUpdating ? 'Updating…' : action.label}
                                                variant={action.variant}
                                                disabled={isUpdating}
                                                onPress={() => onAction(order.id, action.next)}
                                            />
                                        ))}
                                    </View>
                                </View>
                            )}

                            {actions.length === 0 && (
                                <View style={styles.modalSection}>
                                    <View style={styles.terminalState}>
                                        <Text style={styles.terminalStateText}>
                                            {order.status === 'completed' ? '✓ Order completed' : '✕ Order cancelled'}
                                        </Text>
                                    </View>
                                </View>
                            )}

                            <View style={styles.modalFooter}>
                                <Button label="Close" variant="ghost" onPress={onClose} />
                            </View>
                        </ScrollView>
                    )}
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}


const styles = StyleSheet.create({
    modalFooter: { padding: spacing[4], alignItems: 'flex-end' },
    terminalStateText: { fontSize: fontSize.sm, color: colors.neutral[500], fontWeight: '500' },
    terminalState: { backgroundColor: colors.neutral[50], borderRadius: radius.md, padding: spacing[4], alignItems: 'center', borderWidth: 1, borderColor: colors.neutral[200] },
    modalSection: { padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
    actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
    modalSectionLabel: { fontSize: 11, fontWeight: '600', color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: spacing[3] },
    detailsCard: { backgroundColor: colors.neutral[50], borderRadius: radius.md, borderWidth: 1, borderColor: colors.neutral[200], overflow: 'hidden' },
    modalClose: { fontSize: fontSize.lg, color: colors.neutral[400], padding: spacing[1] },
    modalSubtitle: { fontSize: fontSize.sm, color: colors.neutral[400], marginTop: 2 },
    modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
    modalSheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 480, maxHeight: '90%' },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
    detailRowLabel: { fontSize: fontSize.sm, color: colors.neutral[500] },
    detailRowValue: { fontSize: fontSize.sm, color: colors.neutral[800], fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
    detailRowMono: { fontFamily: 'monospace', fontSize: fontSize.xs, color: colors.neutral[600] },

})