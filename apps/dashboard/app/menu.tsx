// TODO : here i display a static error 
// it will be good if i get the error from the backend. for " example name should be string not number " and then display it to the user 
// also in the form, i will define validation. Before sending a request check that the fields have a specefied format
import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet
} from 'react-native'
import {
  useGetMenuCategories,
  useGetMenuItems,
  usePostMenuItems,
  usePatchMenuItemsId,
  usePostMenuCategories,
  getGetMenuItemsQueryKey,
  getGetMenuCategoriesQueryKey,
} from '@ody/api-client'
import type {
  GetMenuCategories200Item,
  GetMenuItems200Item,
  PostMenuItemsBody,
} from '@ody/api-client'
import { useQueryClient } from '@tanstack/react-query'
import { Card, Badge, Button, Skeleton, useToast } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'
import { CreateCategoryFormModal } from './components/modals/CategoryModal'
import { MenuCard } from './components/MenuCard'
import { CreateItemMenuModal } from './components/modals/CreateItemMenuModal'

export default function MenuPage() {
  const queryClient = useQueryClient()
  const [activeCategoryId, setActiveCategoryId] = useState<string | 'all'>('all')
  const [showItemModal, setShowItemModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const { showToast } = useToast()

  const { data: categoriesResponse, isLoading: loadingCats } = useGetMenuCategories()
  const { data : itemsResponse, isLoading: loadingItems } = useGetMenuItems()
  const items = itemsResponse as unknown as GetMenuItems200Item[]
  const categories = categoriesResponse as unknown as GetMenuCategories200Item[]
  const { mutate: createItem, isPending: creating } = usePostMenuItems({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() })
        setShowItemModal(false)
        showToast(`Menu  created`, 'success')
      },
      onError: () => {
        showToast('Failed to create menu', 'error')
      },
    },
  })

  const { mutate: patchItem, isPending: patching } = usePatchMenuItemsId({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() })
        setShowItemModal(false)
        showToast(`Menu  updates`, 'success')
      },
      onError: () => {
        showToast('Error to update menu', 'error')
      },
    },
  })

  const { mutate: createCategory, isPending: creatingCat } = usePostMenuCategories({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMenuCategoriesQueryKey() })
        setShowCategoryModal(false)
        showToast(`Category  created`, 'success')
      },
      onError: () => {
        showToast('Error to create category', 'error')
      },
    },
  })

  const filtered = items?.filter(item =>
    activeCategoryId === 'all' ? true : item.categoryId === activeCategoryId
  ) ?? []

  const handleToggleAvailability = (item: GetMenuItems200Item) => {
    patchItem({ id: item.id, data: { available: !item.available } })
  }

  const handleSaveItem = (data: PostMenuItemsBody) => {
    createItem({ data })
  }

  return (
    <View style={styles.page}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.pageTitle}>Menu</Text>
          <Text style={styles.pageSubtitle}>
            {items?.length ?? 0} items across {categories?.length ?? 0} categories
          </Text>
        </View>
        <View style={styles.topbarActions}>
          <Button
            label="+ Category"
            variant="secondary"
            size="sm"
            onPress={() => setShowCategoryModal(true)}
          />
          <Button
            label="+ Add item"
            variant="primary"
            size="sm"
            onPress={() => setShowItemModal(true)}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsBar}
        contentContainerStyle={styles.tabsContent}
      >
        {loadingCats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} width={80} height={32} style={{ borderRadius: radius.full }} />
          ))
        ) : (
          <>
            <TouchableOpacity
              style={[styles.tab, activeCategoryId === 'all' && styles.tabActive]}
              onPress={() => setActiveCategoryId('all')}
            >
              <Text style={[styles.tabText, activeCategoryId === 'all' && styles.tabTextActive]}>
                All ({items?.length ?? 0})
              </Text>
            </TouchableOpacity>
            {categories?.map(cat => {
              const count = items?.filter(i => i.categoryId === cat.id).length ?? 0
              const active = activeCategoryId === cat.id
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.tab, active && styles.tabActive]}
                  onPress={() => setActiveCategoryId(cat.id)}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {cat.name} ({count})
                  </Text>
                </TouchableOpacity>
              )
            })}
          </>
        )}
      </ScrollView>

      <ScrollView style={styles.grid} contentContainerStyle={styles.gridContent}>
        {loadingItems ? (
          <View style={styles.itemsGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} style={styles.itemCard}>
                <Skeleton height={120} style={{ borderRadius: radius.md, marginBottom: spacing[3] }} />
                <Skeleton height={16} width="60%" style={{ marginBottom: spacing[2] }} />
                <Skeleton height={12} width="40%" />
              </Card>
            ))}
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No items here</Text>
            <Text style={styles.emptySubtitle}>Add your first item to this category</Text>
            <Button
              label="+ Add item"
              variant="primary"
              onPress={() => setShowItemModal(true)}
            />
          </View>
        ) : (
          <View style={styles.itemsGrid}>
            {filtered.map(item => (
              <MenuCard
                key={item.id}
                item={item}
                categoryName={categories?.find(c => c.id === item.categoryId)?.name}
                onToggle={() => handleToggleAvailability(item)}
                isToggling={patching}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <CreateItemMenuModal
        visible={showItemModal}
        categories={categories ?? []}
        onClose={() => { setShowItemModal(false) }}
        onSave={handleSaveItem}
        isSaving={creating || patching}
      />

      <CreateCategoryFormModal
        visible={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        onCreate={(name) => createCategory({ data: { name } })}
        isSaving={creatingCat}
      />
    </View>
  )
}



const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.neutral[50] },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  pageTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.neutral[900] },
  pageSubtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  topbarActions: { flexDirection: 'row', gap: spacing[2] },
  tabsBar: { backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], maxHeight: 52 },
  tabsContent: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], gap: spacing[2], flexDirection: 'row', alignItems: 'center' },
  tab: { paddingVertical: spacing[1], paddingHorizontal: spacing[4], borderRadius: radius.full, borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
  tabActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
  tabText: { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  grid: { flex: 1 },
  gridContent: { padding: spacing[5] },
  itemsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[4] },

  itemCard: { width: 220, padding: 0, overflow: 'hidden' },


  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: spacing[3] },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.neutral[700] },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.neutral[400] },

})