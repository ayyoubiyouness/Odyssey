// TODO : for pagination i retrieve all the data from the backend.
// if i have time i will update the route to retrieve just the data that will be displayed to the user 
// not all the orders. This is using offset and limit in Postgresql 
// also i was obliged to put  const orders = data as unknown as GetOrders200Item[] once i get data
// maybe i will search an other solution to avoid using this approch
import { useState, useMemo } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet
} from 'react-native'
import {
  useGetOrders,
  usePatchOrdersIdStatus,
  getGetOrdersQueryKey,
} from '@ody/api-client'
import type { GetOrders200Item, PatchOrdersIdStatusBodyStatus } from '@ody/api-client'
import { useQueryClient } from '@tanstack/react-query'
import { Card, Button, Skeleton, useToast } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'
import { OrderDetailModal } from './components/modals/OrderDetailModal'
import { OrderCard } from './components/OrderCard'
import { CreateOrderModal } from './components/modals/CreateOrderModal'

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'] as const


const PAGE_SIZE = 10

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedOrder, setSelectedOrder] = useState<GetOrders200Item | null>(null)
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false)
  const [page, setPage] = useState(1)

  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const { data, isLoading } = useGetOrders()
  const orders = data as unknown as GetOrders200Item[]

  const { mutate: updateStatus, isPending: isUpdating } = usePatchOrdersIdStatus({
    mutation: {
      onSuccess: (response) => {
        const updatedOrder = response as unknown as GetOrders200Item
        queryClient.setQueryData(
          getGetOrdersQueryKey(),
          (old: GetOrders200Item[] | undefined) =>
            old?.map(o => o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o)
        )
        setSelectedOrder(prev =>
          prev?.id === updatedOrder.id ? { ...prev, ...updatedOrder } : prev
        )
      },
      onError: () => {
        showToast('Failed to update status', 'error')
      },

    },
  })

  const filtered = useMemo(() =>
    orders?.filter(o => statusFilter === 'all' ? true : o.status === statusFilter) ?? []
    , [orders, statusFilter])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleFilterChange = (status: string) => {
    setStatusFilter(status)
    setPage(1)
  }

  const handleAction = (orderId: string, status: PatchOrdersIdStatusBodyStatus) => {
    updateStatus({ id: orderId, data: { status } })
  }

  return (
    <View style={styles.page}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.pageTitle}>Orders</Text>
          <Text style={styles.pageSubtitle}>
            {filtered.length} {statusFilter === 'all' ? 'total' : statusFilter} orders
          </Text>
        </View>
        <Button
          label="+ New Order"
          variant="primary"
          size="sm"
          onPress={() => setShowCreateOrderModal(true)}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsBar}
        contentContainerStyle={styles.tabsContent}
      >
        {STATUS_OPTIONS.map(s => {
          const count = s === 'all'
            ? (orders?.length ?? 0)
            : (orders?.filter(o => o.status === s).length ?? 0)
          const active = statusFilter === s
          return (
            <TouchableOpacity
              key={s}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => handleFilterChange(s)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {s.charAt(0).toUpperCase() + s.slice(1)} ({count})
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      <ScrollView style={styles.grid} contentContainerStyle={styles.gridContent}>
        {isLoading ? (
          <View style={styles.itemsGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} style={styles.orderCard}>
                <Skeleton height={14} width="40%" style={{ marginBottom: spacing[3] }} />
                <Skeleton height={12} width="60%" style={{ marginBottom: spacing[2] }} />
                <Skeleton height={12} width="30%" />
              </Card>
            ))}
          </View>
        ) : paginated.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptySubtitle}>
              {statusFilter !== 'all' ? `No ${statusFilter} orders right now` : 'Orders will appear here'}
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.itemsGrid}>
              {paginated.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onPress={() => setSelectedOrder(order)}
                />
              ))}
            </View>

            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
                  onPress={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <Text style={[styles.pageBtnText, page === 1 && styles.pageBtnTextDisabled]}>← Prev</Text>
                </TouchableOpacity>

                <View style={styles.pageNumbers}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .reduce<(number | '...')[]>((acc, p, i, arr) => {
                      if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('...')
                      acc.push(p)
                      return acc
                    }, [])
                    .map((p, i) =>
                      p === '...' ? (
                        <Text key={`ellipsis-${i}`} style={styles.pageEllipsis}>…</Text>
                      ) : (
                        <TouchableOpacity
                          key={p}
                          style={[styles.pageNumber, page === p && styles.pageNumberActive]}
                          onPress={() => setPage(p as number)}
                        >
                          <Text style={[styles.pageNumberText, page === p && styles.pageNumberTextActive]}>
                            {p}
                          </Text>
                        </TouchableOpacity>
                      )
                    )
                  }
                </View>

                <TouchableOpacity
                  style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
                  onPress={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  <Text style={[styles.pageBtnText, page === totalPages && styles.pageBtnTextDisabled]}>Next →</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onAction={handleAction}
        isUpdating={isUpdating}
      />

      <CreateOrderModal
        visible={showCreateOrderModal} onClose={() => setShowCreateOrderModal(false)}
      />



    </View>
  )
}






const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.neutral[50] },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  pageTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.neutral[900] },
  pageSubtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  tabsBar: { backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], maxHeight: 52 },
  tabsContent: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], gap: spacing[2], flexDirection: 'row', alignItems: 'center' },
  tab: { paddingVertical: spacing[1], paddingHorizontal: spacing[4], borderRadius: radius.full, borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  tabActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
  tabText: { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  grid: { flex: 1 },
  gridContent: { padding: spacing[5] },
  itemsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[4] },
  orderCard: { width: 240, padding: 0, overflow: 'hidden' },
  orderId: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900] },
  empty: { paddingTop: 80, alignItems: 'center', gap: spacing[2] },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.neutral[600] },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.neutral[400] },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing[2], paddingTop: spacing[6] },
  pageBtn: { paddingVertical: spacing[2], paddingHorizontal: spacing[3], borderRadius: radius.md, borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  pageBtnDisabled: { opacity: 0.4 },
  pageBtnText: { fontSize: fontSize.sm, color: colors.neutral[700], fontWeight: '500' },
  pageBtnTextDisabled: { color: colors.neutral[400] },
  pageNumbers: { flexDirection: 'row', gap: spacing[1], alignItems: 'center' },
  pageNumber: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  pageNumberActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
  pageNumberText: { fontSize: fontSize.sm, color: colors.neutral[700], fontWeight: '500' },
  pageNumberTextActive: { color: '#fff' },
  pageEllipsis: { fontSize: fontSize.sm, color: colors.neutral[400], paddingHorizontal: spacing[1] },
})