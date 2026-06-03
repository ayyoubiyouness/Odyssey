import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { colors, spacing, fontSize } from '../tokens'

interface NavItem { label: string; route: string; icon?: React.ReactNode }
interface NavProps { items: NavItem[]; activeRoute: string; onNavigate: (route: string) => void }

export function Sidebar({ items, activeRoute, onNavigate }: NavProps) {
  return (
    <View style={styles.sidebar}>
      {items.map(item => {
        const active = activeRoute === item.route
        return (
          <TouchableOpacity
            key={item.route}
            style={[styles.item, active && styles.itemActive]}
            onPress={() => onNavigate(item.route)}
          >
            {item.icon && <View style={styles.icon}>{item.icon}</View>}
            <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  sidebar:     { width: 220, paddingVertical: spacing[4], paddingHorizontal: spacing[2], backgroundColor: colors.neutral[0], borderRightWidth: 1, borderRightColor: colors.neutral[200] },
  item:        { flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingVertical: spacing[2], paddingHorizontal: spacing[3], borderRadius: 8, marginBottom: 2 },
  itemActive:  { backgroundColor: colors.brand[50] },
  icon:        { width: 20, alignItems: 'center' },
  label:       { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  labelActive: { color: colors.brand[600] },
})