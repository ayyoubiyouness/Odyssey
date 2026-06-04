import { colors, fontSize, radius, spacing } from "@ody/shared"
import { usePathname, useRouter } from "expo-router"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"

const NAV_ITEMS = [
    { label: 'Home', route: '/', icon: '⌂' },
    { label: 'Orders', route: '/orders', icon: '📋' },
    { label: 'Menu', route: '/menu', icon: '🍽' },
    { label: 'CRM', route: '/crm', icon: '👥' },
    { label: 'Settings', route: '/settings', icon: '⚙' },
]


export function Sidebar() {
    const router = useRouter()
    const pathname = usePathname()

    return (
        <View style={styles.sidebar}>
            <View style={styles.logo}>
                <View style={styles.logoMark} />
                <Text style={styles.logoText}>Odyssey</Text>
            </View>
            <View style={styles.nav}>
                {NAV_ITEMS.map(item => {
                    const active = pathname === item.route
                    return (
                        <TouchableOpacity
                            key={item.route}
                            style={[styles.navItem, active && styles.navItemActive]}
                            onPress={() => router.push(item.route as any)}
                        >
                            <Text style={styles.navIcon}>{item.icon}</Text>
                            <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </View>
            <View style={styles.sidebarFooter}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>YA</Text>
                </View>
                <View>
                    <Text style={styles.userName}>Youness A.</Text>
                    <Text style={styles.userRole}>Admin</Text>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    sidebar: { width: 220, backgroundColor: colors.neutral[0], borderRightWidth: 1, borderRightColor: colors.neutral[200], paddingVertical: spacing[4], justifyContent: 'space-between' },
    userRole: { fontSize: fontSize.xs, color: colors.neutral[400] },
    userName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
    avatarText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.brand[600] },
    avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.brand[100], alignItems: 'center', justifyContent: 'center' },
    sidebarFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingHorizontal: spacing[4], paddingTop: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    navLabel: { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
    navLabelActive: { color: colors.brand[600], fontWeight: '600' },
    navIcon: { fontSize: 16, width: 20, textAlign: 'center' },
    navItem: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[2], paddingHorizontal: spacing[3], borderRadius: radius.md, marginBottom: 2 },
    navItemActive: { backgroundColor: colors.brand[50] },
    nav: { flex: 1, paddingHorizontal: spacing[2] },
    logo: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingHorizontal: spacing[5], paddingBottom: spacing[6] },
    logoMark: { width: 28, height: 28, borderRadius: radius.md, backgroundColor: colors.brand[500] },
    logoText: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },

})
