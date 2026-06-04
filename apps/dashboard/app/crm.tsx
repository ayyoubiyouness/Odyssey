// TODO : here if i have time i will divide the components into different component 
// also for the styles i will see how to reduce the object that define styles in the bottom
import { useState, useMemo } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Modal, TextInput
} from 'react-native'
import {
  useGetCustomers,
  useGetOrders,
  usePostCustomers,
  getGetCustomersQueryKey,
} from '@ody/api-client'
import type { GetCustomers200Item, GetOrders200Item } from '@ody/api-client'
import { useQueryClient } from '@tanstack/react-query'
import { Card, Badge, Button, Skeleton, FormField } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'
import { CreateCustomerModal } from './components/modals/CreateCustomerModal'
import { StatCustomerCard } from './components/StatCustomerCard'
import { useToast } from '@ody/shared'

export default function CRMPage() {
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<GetCustomers200Item | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const { data: customersResponse, isLoading: loadingCustomers } = useGetCustomers()
  const { data: ordersResponse, isLoading: loadingOrders } = useGetOrders()
  const orders = ordersResponse as unknown as GetOrders200Item[]
  const customers = customersResponse as unknown as GetCustomers200Item[]

  const { mutate: createCustomer, isPending: creating } = usePostCustomers({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getGetCustomersQueryKey() })
        setShowCreateModal(false)
        showToast(`Customer  created`, 'success')
      },
      onError: (err) => {
        showToast('Failed to create customer', 'error')
      },
    },
  })

  // Derive per-customer stats from orders
  const customerStats = useMemo(() => {
    const map: Record<string, { orderCount: number; totalSpend: number; lastOrder: GetOrders200Item | null }> = {}
    orders?.forEach(order => {
      if (!order.customerId) return
      if (!map[order.customerId]) {
        map[order.customerId] = { orderCount: 0, totalSpend: 0, lastOrder: null }
      }
      map[order.customerId].orderCount++
      map[order.customerId].totalSpend += order.total
      const curr = map[order.customerId].lastOrder
      if (!curr || new Date(order.createdAt) > new Date(curr.createdAt)) {
        map[order.customerId].lastOrder = order
      }
    })
    return map
  }, [orders])

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return []
    return (orders ?? [])
      .filter(o => o.customerId === selectedCustomer.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [orders, selectedCustomer])

  const filtered = useMemo(() => {
    if (!search.trim()) return customers ?? []
    const q = search.toLowerCase()
    return (customers ?? []).filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone?.includes(q)
    )
  }, [customers, search])

  const isLoading = loadingCustomers || loadingOrders

  return (
    <View style={styles.page}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.pageTitle}>CRM</Text>
          <Text style={styles.pageSubtitle}>
            {customers?.length ?? 0} customers
          </Text>
        </View>
        <Button
          label="+ New customer"
          variant="primary"
          size="sm"
          onPress={() => setShowCreateModal(true)}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.listPanel}>
          <View style={styles.searchWrapper}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search by name, email or phone"
              placeholderTextColor={colors.neutral[400]}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Text style={styles.searchClear}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Customer</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>Orders</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Spend</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.5, textAlign: 'right' }]}>Last order</Text>
          </View>

          <ScrollView>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <View key={i} style={styles.skeletonRow}>
                  <View style={styles.skeletonAvatar} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Skeleton height={14} width="50%" />
                    <Skeleton height={11} width="70%" />
                  </View>
                </View>
              ))
            ) : filtered.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>No customers found</Text>
                <Text style={styles.emptySubtitle}>
                  {search ? 'Try a different search' : 'Add your first customer'}
                </Text>
              </View>
            ) : (
              filtered.map((customer, i) => {
                const stats = customerStats[customer.id]
                const isSelected = selectedCustomer?.id === customer.id
                return (
                  <TouchableOpacity
                    key={customer.id}
                    style={[
                      styles.tableRow,
                      i % 2 === 0 && styles.tableRowEven,
                      isSelected && styles.tableRowSelected,
                    ]}
                    onPress={() => setSelectedCustomer(customer)}
                    activeOpacity={0.7}
                  >
                    {/* Customer */}
                    <View style={[styles.tableCell, { flex: 2 }]}>
                      <View style={styles.avatarSmall}>
                        <Text style={styles.avatarSmallText}>
                          {customer.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.customerName} numberOfLines={1}>{customer.name}</Text>
                        <Text style={styles.customerEmail} numberOfLines={1}>{customer.email}</Text>
                      </View>
                    </View>
                    <View style={[styles.tableCell, { flex: 1, justifyContent: 'center' }]}>
                      <Text style={styles.statValue}>{stats?.orderCount ?? 0}</Text>
                    </View>
                    <View style={[styles.tableCell, { flex: 1, justifyContent: 'flex-end' }]}>
                      <Text style={styles.statValue}>
                        ${((stats?.totalSpend ?? 0) / 100).toFixed(0)}
                      </Text>
                    </View>
                    <View style={[styles.tableCell, { flex: 1.5, justifyContent: 'flex-end' }]}>
                      <Text style={styles.dateText}>
                        {stats?.lastOrder
                          ? new Date(stats.lastOrder.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : '—'
                        }
                      </Text>
                    </View>
                  </TouchableOpacity>
                )
              })
            )}
          </ScrollView>
        </View>

        {selectedCustomer ? (
          <View style={styles.detailPanel}>
            <ScrollView contentContainerStyle={styles.detailContent}>
              <View style={styles.profileHeader}>
                <View style={styles.avatarLarge}>
                  <Text style={styles.avatarLargeText}>
                    {selectedCustomer.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileName}>{selectedCustomer.name}</Text>
                  <Text style={styles.profileEmail}>{selectedCustomer.email}</Text>
                  {selectedCustomer.phone && (
                    <Text style={styles.profilePhone}>{selectedCustomer.phone}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => setSelectedCustomer(null)} style={styles.closeBtn}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.statsRow}>
                <StatCustomerCard
                  label="Total orders"
                  value={String(customerStats[selectedCustomer.id]?.orderCount ?? 0)}
                />
                <StatCustomerCard
                  label="Total spend"
                  value={`$${((customerStats[selectedCustomer.id]?.totalSpend ?? 0) / 100).toFixed(2)}`}
                />
                <StatCustomerCard
                  label="Member since"
                  value={new Date(selectedCustomer.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                />
              </View>

              <View style={styles.historySection}>
                <Text style={styles.sectionTitle}>Order history</Text>
                {customerOrders.length === 0 ? (
                  <View style={styles.historyEmpty}>
                    <Text style={styles.historyEmptyText}>No orders yet</Text>
                  </View>
                ) : (
                  customerOrders.map((order, i) => (
                    <View
                      key={order.id}
                      style={[styles.historyRow, i < customerOrders.length - 1 && styles.historyRowBorder]}
                    >
                      <View>
                        <Text style={styles.historyOrderId}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Text>
                        <Text style={styles.historyDate}>
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </Text>
                      </View>
                      <View style={styles.historyRight}>
                        <Text style={styles.historyTotal}>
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
              </View>
            </ScrollView>
          </View>
        ) : (
          <View style={styles.detailEmpty}>
            <Text style={styles.detailEmptyIcon}>👤</Text>
            <Text style={styles.detailEmptyTitle}>Select a customer</Text>
            <Text style={styles.detailEmptySubtitle}>
              Click any row to view profile and order history
            </Text>
          </View>
        )}
      </View>

      <CreateCustomerModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={(data) => createCustomer({ data })}
        isSaving={creating}
      />
    </View>
  )
}

const STATUS_INTENT = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'info',
  ready: 'success',
  completed: 'success',
  cancelled: 'danger',
} as const

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.neutral[50] },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  pageTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.neutral[900] },
  pageSubtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  body: { flex: 1, flexDirection: 'row' },

  listPanel: { flex: 1, borderRightWidth: 1, borderRightColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', margin: spacing[4], borderWidth: 1, borderColor: colors.neutral[200], borderRadius: radius.md, paddingHorizontal: spacing[3], backgroundColor: colors.neutral[0] },
  searchIcon: { fontSize: 18, color: colors.neutral[400], marginRight: spacing[2] },
  searchInput: { flex: 1, paddingVertical: spacing[2], fontSize: fontSize.sm, color: colors.neutral[900] },
  searchClear: { fontSize: 14, color: colors.neutral[400], padding: spacing[1] },
  tableHeader: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], backgroundColor: colors.neutral[50] },
  tableHeaderCell: { fontSize: 11, fontWeight: '600', color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.6 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[4], paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  tableRowEven: { backgroundColor: colors.neutral[50] },
  tableRowSelected: { backgroundColor: colors.brand[50], borderLeftWidth: 3, borderLeftColor: colors.brand[500] },
  tableCell: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  avatarSmall: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.brand[100], alignItems: 'center', justifyContent: 'center' },
  avatarSmallText: { fontSize: 11, fontWeight: '700', color: colors.brand[600] },
  customerName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  customerEmail: { fontSize: fontSize.xs, color: colors.neutral[400] },
  statValue: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[700] },
  dateText: { fontSize: fontSize.xs, color: colors.neutral[500] },
  skeletonRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], padding: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  skeletonAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.neutral[200] },
  empty: { padding: spacing[12], alignItems: 'center', gap: spacing[2] },
  emptyTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.neutral[600] },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.neutral[400] },

  detailPanel: { width: 380, backgroundColor: colors.neutral[0], borderLeftWidth: 1, borderLeftColor: colors.neutral[200] },
  detailContent: { padding: spacing[5] },
  profileHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3], marginBottom: spacing[5], paddingBottom: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  avatarLarge: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.brand[100], alignItems: 'center', justifyContent: 'center' },
  avatarLargeText: { fontSize: fontSize.lg, fontWeight: '700', color: colors.brand[600] },
  profileName: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  profileEmail: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  profilePhone: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  closeBtn: { padding: spacing[1] },
  closeBtnText: { fontSize: fontSize.md, color: colors.neutral[400] },
  statsRow: { flexDirection: 'row', gap: spacing[3], marginBottom: spacing[5] },
  statCard: { flex: 1, backgroundColor: colors.neutral[50], borderRadius: radius.md, padding: spacing[3], borderWidth: 1, borderColor: colors.neutral[200] },
  statCardLabel: { fontSize: 10, fontWeight: '600', color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 4 },
  statCardValue: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900] },
  historySection: { gap: spacing[2] },
  sectionTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[900], marginBottom: spacing[3] },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3] },
  historyRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  historyOrderId: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  historyDate: { fontSize: fontSize.xs, color: colors.neutral[400], marginTop: 2 },
  historyRight: { alignItems: 'flex-end', gap: spacing[1] },
  historyTotal: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  historyEmpty: { paddingVertical: spacing[8], alignItems: 'center' },
  historyEmptyText: { fontSize: fontSize.sm, color: colors.neutral[400] },
  detailEmpty: { width: 380, alignItems: 'center', justifyContent: 'center', gap: spacing[2], backgroundColor: colors.neutral[0] },
  detailEmptyIcon: { fontSize: 40, marginBottom: spacing[2] },
  detailEmptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.neutral[600] },
  detailEmptySubtitle: { fontSize: fontSize.sm, color: colors.neutral[400], textAlign: 'center', paddingHorizontal: spacing[6] },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
  modalSheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 440 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  modalClose: { fontSize: fontSize.lg, color: colors.neutral[400], padding: spacing[1] },
  modalBody: { padding: spacing[5] },
  formField: { marginBottom: spacing[4] },
  formLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[700], marginBottom: spacing[1] },
  input: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.sm, color: colors.neutral[900], backgroundColor: colors.neutral[0] },
})