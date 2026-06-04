// TODO : here if i have time i will divide the components into different components 
// Maybe the KPIs first then popular items then recent orders  
import { ScrollView, View, Text, StyleSheet } from 'react-native'
import { Card, Badge, Skeleton } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'
import { useGetStats, useGetOrders } from '@ody/api-client'
import type { GetOrders200Item, GetStats200, GetStats200PopularItemsItem } from '@ody/api-client'

const STATUS_INTENT = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'info',
  ready: 'success',
  completed: 'success',
  cancelled: 'danger',
} as const


const KPI_CONFIG = [
  { key: 'totalOrders', label: 'Total orders', prefix: '', color: colors.brand[500] },
  { key: 'totalRevenue', label: 'Revenue', prefix: '$', color: colors.success[700] },
  { key: 'pendingOrders', label: 'Pending now', prefix: '', color: colors.warning[700] },
  { key: 'avgOrderValue', label: 'Avg order value', prefix: '$', color: colors.info[700] },
] as const


export default function HomePage() {
  const { data: statsResponse, isLoading: loadingStats, isError: statsError } = useGetStats()
  const stats = statsResponse as unknown as GetStats200
  const { data: ordersDataResponse, isLoading: loadingOrders } = useGetOrders(
    { limit: 5 },
  )
  const ordersData = ordersDataResponse as unknown as GetOrders200Item[]

  const avgOrderValue =
    stats && stats.totalOrders > 0
      ? Math.round(stats.totalRevenue / stats.totalOrders)
      : 0

  const kpiValues: Record<string, number> = {
    totalOrders: stats?.totalOrders ?? 0,
    totalRevenue: stats ? stats.totalRevenue / 100 : 0, 
    pendingOrders: stats?.pendingOrders ?? 0,
    avgOrderValue: stats ? avgOrderValue / 100 : 0,
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.subtitle}>Here's what's happening today</Text>
        </View>
        <View style={styles.datePill}>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </Text>
        </View>
      </View>

      <View style={styles.kpiGrid}>
        {KPI_CONFIG.map(cfg => (
          <Card key={cfg.key} style={styles.kpiCard}>
            <View style={[styles.kpiAccent, { backgroundColor: cfg.color }]} />
            {loadingStats ? (
              <>
                <Skeleton height={12} width={80} style={{ marginTop: spacing[2], borderRadius: radius.sm }} />
                <Skeleton height={28} width={60} style={{ marginTop: spacing[2], borderRadius: radius.sm }} />
              </>
            ) : statsError ? (
              <>
                <Text style={styles.kpiLabel}>{cfg.label}</Text>
                <Text style={styles.kpiError}>—</Text>
              </>
            ) : (
              <>
                <Text style={styles.kpiLabel}>{cfg.label}</Text>
                <Text style={styles.kpiValue}>
                  {cfg.prefix}{kpiValues[cfg.key].toLocaleString()}
                </Text>
              </>
            )}
          </Card>
        ))}
      </View>

      <View style={styles.bottomRow}>
        <Card style={styles.popularCard}>
          <Text style={styles.sectionTitle}>Popular items</Text>
          {loadingStats ? (
            Array.from({ length: 5 }).map((_, i) => (
              <View key={i} style={[styles.popularRow, i < 4 && styles.popularRowBorder]}>
                <Skeleton height={14} width={160} style={{ borderRadius: radius.sm }} />
                <Skeleton height={14} width={60} style={{ borderRadius: radius.sm }} />
              </View>
            ))
          ) : statsError ? (
            <EmptyState message="Could not load popular items" />
          ) : !stats?.popularItems?.length ? (
            <EmptyState message="No orders yet — popular items will appear here" />
          ) : (
            stats.popularItems.map((item: GetStats200PopularItemsItem, i: number) => (
              <View
                key={item.name}
                style={[styles.popularRow, i < stats.popularItems.length - 1 && styles.popularRowBorder]}
              >
                <View style={styles.popularLeft}>
                  <View style={styles.popularRank}>
                    <Text style={styles.popularRankText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.popularName}>{item.name}</Text>
                </View>
                <View style={styles.popularRight}>
                  <Text style={styles.popularOrders}>{item.count} orders</Text>
                </View>
              </View>
            ))
          )}
        </Card>

        <Card style={styles.recentCard}>
          <Text style={styles.sectionTitle}>Recent orders</Text>
          {loadingOrders ? (
            Array.from({ length: 4 }).map((_, i) => (
              <View key={i} style={[styles.recentRow, i < 3 && styles.recentRowBorder]}>
                <View>
                  <Skeleton height={14} width={100} style={{ borderRadius: radius.sm, marginBottom: 4 }} />
                  <Skeleton height={11} width={60} style={{ borderRadius: radius.sm }} />
                </View>
                <View style={styles.recentRight}>
                  <Skeleton height={14} width={40} style={{ borderRadius: radius.sm }} />
                  <Skeleton height={20} width={72} style={{ borderRadius: radius.full }} />
                </View>
              </View>
            ))
          ) : !ordersData?.length ? (
            <EmptyState message="No recent orders" />
          ) : (
            ordersData.map((order, i) => (
              <View
                key={order.id}
                style={[styles.recentRow, i < ordersData.length - 1 && styles.recentRowBorder]}
              >
                <View>
                  <Text style={styles.recentId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                  <Text style={styles.recentTime}>
                    {formatRelativeTime(order.createdAt)}
                  </Text>
                </View>
                <View style={styles.recentRight}>
                  <Text style={styles.recentTotal}>
                    ${(order.total / 100).toFixed(2)}
                  </Text>
                  <Badge
                    label={order.status}
                    intent={STATUS_INTENT[order.status as keyof typeof STATUS_INTENT] ?? 'neutral'}
                    dot
                  />
                </View>
              </View>
            ))
          )}
        </Card>
      </View>
    </ScrollView>
  )
}


function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>{message}</Text>
    </View>
  )
}


const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.neutral[50] },
  content: { padding: spacing[6], gap: spacing[6] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontSize: fontSize['2xl'], fontWeight: '700', color: colors.neutral[900] },
  subtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  datePill: { backgroundColor: colors.neutral[100], paddingVertical: spacing[1], paddingHorizontal: spacing[3], borderRadius: radius.full, borderWidth: 1, borderColor: colors.neutral[200] },
  dateText: { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },
  kpiCard: { flex: 1, minWidth: 140, padding: spacing[4], overflow: 'hidden' },
  kpiAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  kpiLabel: { fontSize: fontSize.xs, color: colors.neutral[500], fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: spacing[2] },
  kpiValue: { fontSize: 28, fontWeight: '700', color: colors.neutral[900], marginTop: spacing[1] },
  kpiError: { fontSize: 28, fontWeight: '700', color: colors.neutral[300], marginTop: spacing[1] },

  bottomRow: { flexDirection: 'row', gap: spacing[4], flexWrap: 'wrap' },
  popularCard: { flex: 1, minWidth: 280, padding: spacing[4] },
  recentCard: { flex: 1, minWidth: 280, padding: spacing[4] },
  sectionTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900], marginBottom: spacing[4] },

  popularRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3] },
  popularRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  popularLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  popularRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.neutral[100], alignItems: 'center', justifyContent: 'center' },
  popularRankText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.neutral[500] },
  popularName: { fontSize: fontSize.sm, color: colors.neutral[800], fontWeight: '500' },
  popularRight: { alignItems: 'flex-end' },
  popularOrders: { fontSize: fontSize.xs, color: colors.neutral[500] },

  recentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3] },
  recentRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  recentId: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  recentTime: { fontSize: fontSize.xs, color: colors.neutral[400], marginTop: 2 },
  recentRight: { alignItems: 'flex-end', gap: spacing[1] },
  recentTotal: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },

  emptyState: { paddingVertical: spacing[6], alignItems: 'center' },
  emptyStateText: { fontSize: fontSize.sm, color: colors.neutral[400] },
})