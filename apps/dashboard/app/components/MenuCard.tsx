import { GetMenuItems200Item } from "@ody/api-client"
import { Badge, Card, colors, fontSize, spacing } from "@ody/shared"
import { StyleSheet, Switch, Text, View } from "react-native"

export function MenuCard({
    item, categoryName, onToggle, isToggling
}: {
    item: GetMenuItems200Item
    categoryName?: string
    onToggle: () => void
    isToggling: boolean
}) {
    return (
        <Card style={[styles.itemCard, !item.available && styles.itemCardUnavailable]}>
            <View style={styles.itemImageBlock}>
                <Text style={styles.itemImageEmoji}>🍽</Text>
                {!item.available && (
                    <View style={styles.unavailableBanner}>
                        <Text style={styles.unavailableBannerText}>Unavailable</Text>
                    </View>
                )}
            </View>

            <View style={styles.itemBody}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemPrice}>${(item.price / 100).toFixed(2)}</Text>
                </View>
                {item.description ? (
                    <Text style={styles.itemDesc} numberOfLines={2}>{item.description}</Text>
                ) : null}
                {categoryName && (
                    <Badge label={categoryName} intent="neutral" style={{ marginTop: spacing[2] }} />
                )}
                <View style={styles.itemFooter}>
                    <View style={styles.toggleRow}>
                        <Text style={styles.toggleLabel}>{item.available ? 'Available' : 'Off'}</Text>
                        <Switch
                            value={item.available}
                            onValueChange={onToggle}
                            disabled={isToggling}
                            trackColor={{ false: colors.neutral[200], true: colors.success[500] }}
                            thumbColor={colors.neutral[0]}
                        />
                    </View>
                </View>
            </View>
        </Card>
    )
}

const styles = StyleSheet.create({
    toggleLabel: { fontSize: fontSize.xs, color: colors.neutral[500] },
    toggleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
    itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing[3], paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    itemDesc: { fontSize: fontSize.xs, color: colors.neutral[500], lineHeight: 16 },
    itemPrice: { fontSize: fontSize.md, fontWeight: '700', color: colors.brand[600] },
    itemName: { fontSize: fontSize.md, fontWeight: '600', color: colors.neutral[900], flex: 1, marginRight: spacing[2] },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[1] },
    itemImageBlock: { height: 120, backgroundColor: colors.neutral[100], alignItems: 'center', justifyContent: 'center', position: 'relative' },
    itemBody: { padding: spacing[3] },
    unavailableBannerText: { color: '#fff', fontSize: fontSize.xs, fontWeight: '600' },
    unavailableBanner: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.55)', paddingVertical: 4, alignItems: 'center' },
    itemImageEmoji: { fontSize: 40 },
    itemCard: { width: 220, padding: 0, overflow: 'hidden' },
    itemCardUnavailable: { opacity: 0.7 },

})