// TODO : if i have time i will divide this into different components 
// so it's easy to read 

import { useState } from 'react'
import {
  View, Text, Modal, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator,
} from 'react-native'
import { useQueryClient } from '@tanstack/react-query'
import {
  useGetMenuItems,
  useGetMenuCategories,
  usePostOrders,
  getGetOrdersQueryKey,
  useGetCustomers,
} from '@ody/api-client'
import type {
  GetMenuItems200Item,
  GetMenuCategories200Item,
  PostOrdersBody,
  GetCustomers200Item,
} from '@ody/api-client'
import { Button } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'

interface CartItem {
  menuItem: GetMenuItems200Item
  quantity: number
}
interface CreateOrderModalProps {
  visible: boolean
  onClose: () => void
}

export function CreateOrderModal({ visible, onClose }: CreateOrderModalProps) {
  const queryClient = useQueryClient()

  const { data: menuItemsResponse, isLoading: loadingItems } = useGetMenuItems()
  const { data: categoriesResponse, isLoading: loadingCats } = useGetMenuCategories()
  const { data: customersResponse, isLoading: loadingCustomers } = useGetCustomers()
  const customers = customersResponse as unknown as GetCustomers200Item[]
  const categories = categoriesResponse as unknown as GetMenuCategories200Item[]
  const menuItems = menuItemsResponse as unknown as GetMenuItems200Item[]
  const { mutate: createOrder, isPending, isError, error, reset } = usePostOrders({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() })
        handleClose()
      },
    },
  })

  const [step, setStep] = useState<'customer' | 'items' | 'review'>('customer')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [activeCategoryId, setActiveCategoryId] = useState<string | 'all'>('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [notes, setNotes] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')

  // ── Derived ──
  const selectedCustomer = customers?.find(c => c.id === selectedCustomerId) ?? null

  const filteredMenuItems = (menuItems ?? []).filter(item => {
    if (!item.available) return false
    return activeCategoryId === 'all' || item.categoryId === activeCategoryId
  })

  const filteredCustomers = customers?.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  )

  const cartTotal = cart.reduce((sum, ci) => sum + ci.menuItem.price * ci.quantity, 0)
  const cartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0)

  // ── Cart helpers ──
  const getQty = (itemId: string) =>
    cart.find(ci => ci.menuItem.id === itemId)?.quantity ?? 0

  const setQty = (menuItem: GetMenuItems200Item, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(ci => ci.menuItem.id !== menuItem.id))
    } else {
      setCart(prev => {
        const existing = prev.find(ci => ci.menuItem.id === menuItem.id)
        if (existing) return prev.map(ci => ci.menuItem.id === menuItem.id ? { ...ci, quantity: qty } : ci)
        return [...prev, { menuItem, quantity: qty }]
      })
    }
  }

  // ── Submit ──
  const handleSubmit = () => {
    if (!selectedCustomerId || cart.length === 0) return
    const body: PostOrdersBody = {
      customerId: selectedCustomerId,
      notes: notes.trim() || undefined,
      items: cart.map(ci => ({
        menuItemId: ci.menuItem.id,
        quantity: ci.quantity,
      })),
    }
    console.log("data", body)
    createOrder({ data: body })
  }

  const handleClose = () => {
    setStep('customer')
    setSelectedCustomerId(null)
    setCart([])
    setNotes('')
    setCustomerSearch('')
    reset()
    onClose()
  }


  const canGoToItems = !!selectedCustomerId
  const canGoToReview = cart.length > 0

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={handleClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet}>


          <View style={styles.header}>
            <View>
              <Text style={styles.title}>New order</Text>
              {selectedCustomer && (
                <Text style={styles.headerSub}>for {selectedCustomer.name}</Text>
              )}
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.steps}>
            {(['customer', 'items', 'review'] as const).map((s, i) => {
              const done = (step === 'items' && i === 0) || (step === 'review' && i <= 1)
              const active = step === s
              return (
                <View key={s} style={styles.stepRow}>
                  <TouchableOpacity
                    style={[styles.stepDot, active && styles.stepDotActive, done && styles.stepDotDone]}
                    onPress={() => {
                      if (s === 'customer') setStep('customer')
                      if (s === 'items' && canGoToItems) setStep('items')
                      if (s === 'review' && canGoToReview) setStep('review')
                    }}
                  >
                    <Text style={[styles.stepDotText, (active || done) && styles.stepDotTextActive]}>
                      {done ? '✓' : i + 1}
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>
                    {s === 'customer' ? 'Customer' : s === 'items' ? 'Items' : 'Review'}
                  </Text>
                  {i < 2 && <View style={[styles.stepLine, done && styles.stepLineDone]} />}
                </View>
              )
            })}
          </View>

          {step === 'customer' && (
            <View style={styles.stepBody}>
              <TextInput
                style={styles.searchInput}
                value={customerSearch}
                onChangeText={setCustomerSearch}
                placeholder="Search customers…"
                placeholderTextColor={colors.neutral[400]}
              />
              <ScrollView style={styles.list}>
                {filteredCustomers?.map(customer => {
                  const selected = customer.id === selectedCustomerId
                  return (
                    <TouchableOpacity
                      key={customer.id}
                      style={[styles.listRow, selected && styles.listRowSelected]}
                      onPress={() => setSelectedCustomerId(customer.id)}
                    >
                      <View style={[styles.avatar, selected && styles.avatarSelected]}>
                        <Text style={[styles.avatarText, selected && styles.avatarTextSelected]}>
                          {customer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </Text>
                      </View>
                      <Text style={[styles.listRowText, selected && styles.listRowTextSelected]}>
                        {customer.name}
                      </Text>
                      {selected && <Text style={styles.checkmark}>✓</Text>}
                    </TouchableOpacity>
                  )
                })}
              </ScrollView>
            </View>
          )}

          {step === 'items' && (
            <View style={styles.stepBody}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.catBar}
                contentContainerStyle={styles.catBarContent}
              >
                <TouchableOpacity
                  style={[styles.catChip, activeCategoryId === 'all' && styles.catChipActive]}
                  onPress={() => setActiveCategoryId('all')}
                >
                  <Text style={[styles.catChipText, activeCategoryId === 'all' && styles.catChipTextActive]}>
                    All
                  </Text>
                </TouchableOpacity>
                {(categories ?? []).map(cat => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.catChip, activeCategoryId === cat.id && styles.catChipActive]}
                    onPress={() => setActiveCategoryId(cat.id)}
                  >
                    <Text style={[styles.catChipText, activeCategoryId === cat.id && styles.catChipTextActive]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView style={styles.list}>
                {loadingItems ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color={colors.brand[500]} />
                  </View>
                ) : filteredMenuItems.length === 0 ? (
                  <View style={styles.emptyRow}>
                    <Text style={styles.emptyText}>No available items in this category</Text>
                  </View>
                ) : (
                  filteredMenuItems.map(item => {
                    const qty = getQty(item.id)
                    return (
                      <View key={item.id} style={styles.itemRow}>
                        <View style={styles.itemRowLeft}>
                          <Text style={styles.itemName}>{item.name}</Text>
                          {item.description ? (
                            <Text style={styles.itemDesc} numberOfLines={1}>{item.description}</Text>
                          ) : null}
                          <Text style={styles.itemPrice}>${(item.price / 100).toFixed(2)}</Text>
                        </View>
                        <QtyControl
                          qty={qty}
                          onDecrement={() => setQty(item, qty - 1)}
                          onIncrement={() => setQty(item, qty + 1)}
                        />
                      </View>
                    )
                  })
                )}
              </ScrollView>

              {cartCount > 0 && (
                <View style={styles.cartBar}>
                  <Text style={styles.cartBarText}>{cartCount} item{cartCount > 1 ? 's' : ''}</Text>
                  <Text style={styles.cartBarTotal}>${(cartTotal / 100).toFixed(2)}</Text>
                </View>
              )}
            </View>
          )}

          {step === 'review' && (
            <ScrollView style={styles.stepBody}>
              <View style={styles.reviewSection}>
                <Text style={styles.reviewSectionTitle}>Customer</Text>
                <View style={styles.reviewRow}>
                  <View style={[styles.avatar, styles.avatarSelected]}>
                    <Text style={styles.avatarTextSelected}>
                      {selectedCustomer?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </Text>
                  </View>
                  <Text style={styles.reviewCustomerName}>{selectedCustomer?.name}</Text>
                </View>
              </View>

              <View style={styles.reviewSection}>
                <Text style={styles.reviewSectionTitle}>Items</Text>
                {cart.map((ci, i) => (
                  <View
                    key={ci.menuItem.id}
                    style={[styles.reviewItemRow, i < cart.length - 1 && styles.reviewItemBorder]}
                  >
                    <View style={styles.reviewItemLeft}>
                      <Text style={styles.reviewItemName}>{ci.menuItem.name}</Text>
                      <Text style={styles.reviewItemQty}>× {ci.quantity}</Text>
                    </View>
                    <Text style={styles.reviewItemPrice}>
                      ${((ci.menuItem.price * ci.quantity) / 100).toFixed(2)}
                    </Text>
                  </View>
                ))}
                <View style={styles.reviewTotalRow}>
                  <Text style={styles.reviewTotalLabel}>Total</Text>
                  <Text style={styles.reviewTotalValue}>${(cartTotal / 100).toFixed(2)}</Text>
                </View>
              </View>

              <View style={styles.reviewSection}>
                <Text style={styles.reviewSectionTitle}>Notes (optional)</Text>
                <TextInput
                  style={styles.notesInput}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Allergies, special requests…"
                  placeholderTextColor={colors.neutral[400]}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {isError && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>
                    Failed to create order. Check item availability.
                  </Text>
                </View>
              )}
            </ScrollView>
          )}

          <View style={styles.footer}>
            {step !== 'customer' && (
              <Button
                label="Back"
                variant="ghost"
                onPress={() => setStep(step === 'review' ? 'items' : 'customer')}
              />
            )}
            <View style={{ flex: 1 }} />
            {step === 'customer' && (
              <Button
                label="Next — choose items"
                variant="primary"
                disabled={!canGoToItems}
                onPress={() => setStep('items')}
              />
            )}
            {step === 'items' && (
              <Button
                label={cartCount > 0 ? `Review order (${cartCount})` : 'Review order'}
                variant="primary"
                disabled={!canGoToReview}
                onPress={() => setStep('review')}
              />
            )}
            {step === 'review' && (
              <Button
                label={isPending ? 'Placing order…' : 'Place order'}
                variant="primary"
                disabled={isPending}
                onPress={handleSubmit}
              />
            )}
          </View>

        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  )
}


function QtyControl({
  qty, onDecrement, onIncrement,
}: { qty: number; onDecrement: () => void; onIncrement: () => void }) {
  return (
    <View style={styles.qtyControl}>
      <TouchableOpacity
        style={[styles.qtyBtn, qty === 0 && styles.qtyBtnDisabled]}
        onPress={onDecrement}
        disabled={qty === 0}
      >
        <Text style={styles.qtyBtnText}>−</Text>
      </TouchableOpacity>
      <Text style={[styles.qtyValue, qty > 0 && styles.qtyValueActive]}>
        {qty}
      </Text>
      <TouchableOpacity style={styles.qtyBtn} onPress={onIncrement}>
        <Text style={styles.qtyBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  )
}


const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
  sheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 520, maxHeight: '92%', overflow: 'hidden' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  title: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  headerSub: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  closeBtn: { padding: spacing[1] },
  closeText: { fontSize: fontSize.lg, color: colors.neutral[400] },

  steps: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[5], paddingVertical: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  stepRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.neutral[300], alignItems: 'center', justifyContent: 'center', backgroundColor: colors.neutral[0] },
  stepDotActive: { borderColor: colors.brand[500], backgroundColor: colors.brand[500] },
  stepDotDone: { borderColor: colors.success[500], backgroundColor: colors.success[500] },
  stepDotText: { fontSize: 11, fontWeight: '700', color: colors.neutral[400] },
  stepDotTextActive: { color: '#fff' },
  stepLabel: { fontSize: fontSize.xs, color: colors.neutral[400], fontWeight: '500', marginLeft: spacing[2] },
  stepLabelActive: { color: colors.neutral[800], fontWeight: '600' },
  stepLine: { flex: 1, height: 1.5, backgroundColor: colors.neutral[200], marginHorizontal: spacing[2] },
  stepLineDone: { backgroundColor: colors.success[500] },

  stepBody: { flex: 1, minHeight: 320, maxHeight: 420 },

  searchInput: { margin: spacing[4], marginBottom: spacing[2], borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.sm, color: colors.neutral[900] },
  list: { flex: 1 },
  listRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[4], gap: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  listRowSelected: { backgroundColor: colors.brand[50] },
  listRowText: { fontSize: fontSize.sm, color: colors.neutral[700], fontWeight: '500', flex: 1 },
  listRowTextSelected: { color: colors.brand[600], fontWeight: '600' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.neutral[100], alignItems: 'center', justifyContent: 'center' },
  avatarSelected: { backgroundColor: colors.brand[500] },
  avatarText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.neutral[500] },
  avatarTextSelected: { color: '#fff' },
  checkmark: { fontSize: fontSize.sm, color: colors.brand[500], fontWeight: '700' },

  catBar: { maxHeight: 48, borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  catBarContent: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[2], gap: spacing[2], alignItems: 'center' },
  catChip: { paddingVertical: spacing[1], paddingHorizontal: spacing[3], borderRadius: radius.full, borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  catChipActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
  catChipText: { fontSize: fontSize.xs, color: colors.neutral[600], fontWeight: '500' },
  catChipTextActive: { color: '#fff' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  itemRowLeft: { flex: 1, marginRight: spacing[3] },
  itemName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  itemDesc: { fontSize: fontSize.xs, color: colors.neutral[400], marginTop: 2 },
  itemPrice: { fontSize: fontSize.sm, fontWeight: '700', color: colors.brand[600], marginTop: spacing[1] },
  loadingRow: { paddingVertical: spacing[8], alignItems: 'center' },
  emptyRow: { paddingVertical: spacing[8], alignItems: 'center' },
  emptyText: { fontSize: fontSize.sm, color: colors.neutral[400] },
  cartBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[3], paddingHorizontal: spacing[4], backgroundColor: colors.brand[50], borderTopWidth: 1, borderTopColor: colors.brand[100] },
  cartBarText: { fontSize: fontSize.sm, color: colors.brand[600], fontWeight: '600' },
  cartBarTotal: { fontSize: fontSize.sm, color: colors.brand[600], fontWeight: '700' },

  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  qtyBtn: { width: 28, height: 28, borderRadius: radius.md, borderWidth: 1, borderColor: colors.neutral[300], alignItems: 'center', justifyContent: 'center', backgroundColor: colors.neutral[0] },
  qtyBtnDisabled: { opacity: 0.3 },
  qtyBtnText: { fontSize: fontSize.md, color: colors.neutral[700], fontWeight: '600', lineHeight: 20 },
  qtyValue: { width: 20, textAlign: 'center', fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[300] },
  qtyValueActive: { color: colors.neutral[900] },

  reviewSection: { paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[2] },
  reviewSectionTitle: { fontSize: fontSize.xs, fontWeight: '700', color: colors.neutral[400], textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: spacing[3] },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  reviewCustomerName: { fontSize: fontSize.md, fontWeight: '600', color: colors.neutral[800] },
  reviewItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[2] },
  reviewItemBorder: { borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  reviewItemLeft: { flex: 1 },
  reviewItemName: { fontSize: fontSize.sm, fontWeight: '500', color: colors.neutral[800] },
  reviewItemQty: { fontSize: fontSize.xs, color: colors.neutral[400], marginTop: 2 },
  reviewItemPrice: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[700] },
  reviewTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing[3], marginTop: spacing[1], borderTopWidth: 1.5, borderTopColor: colors.neutral[200] },
  reviewTotalLabel: { fontSize: fontSize.sm, fontWeight: '700', color: colors.neutral[700] },
  reviewTotalValue: { fontSize: fontSize.lg, fontWeight: '700', color: colors.brand[600] },
  notesInput: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.sm, color: colors.neutral[900], minHeight: 72, textAlignVertical: 'top' },

  errorBanner: { marginHorizontal: spacing[5], marginBottom: spacing[4], backgroundColor: colors.warning[50], borderRadius: radius.md, padding: spacing[3], borderWidth: 1, borderColor: colors.warning[700] },
  errorBannerText: { fontSize: fontSize.sm, color: colors.warning[700] },

  footer: { flexDirection: 'row', alignItems: 'center', padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
})