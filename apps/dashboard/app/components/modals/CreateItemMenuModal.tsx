import { GetMenuCategories200Item, GetMenuItems200Item, PostMenuItemsBody } from "@ody/api-client"
import { Button, colors, fontSize, FormField, radius, spacing } from "@ody/shared"
import { useState } from "react"
import { Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native"

export function CreateItemMenuModal({
    visible, categories, onClose, onSave, isSaving
}: {
    visible: boolean
    categories: GetMenuCategories200Item[]
    onClose: () => void
    onSave: (data: PostMenuItemsBody) => void
    isSaving: boolean
}) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [available, setAvailable] = useState(true)

    // Sync fields when item changes
    useState(() => {
        setName('')
        setDescription('')
        setPrice('')
        setCategoryId('')
        setAvailable(true)
    })

    const handleSave = () => {
        const priceInCents = Math.round(parseFloat(price) * 100)
        if (!name.trim() || !categoryId || isNaN(priceInCents)) return
        onSave({ name: name.trim(), description: description.trim(), price: priceInCents, categoryId, available })
        setName('')
        setDescription('')
        setPrice('')
        setCategoryId('')
        setAvailable(true)
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{'New item'}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.modalClose}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        <FormField label="Name">
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g. Margherita Pizza"
                                placeholderTextColor={colors.neutral[400]}
                            />
                        </FormField>

                        <FormField label="Description">
                            <TextInput
                                style={[styles.input, styles.textarea]}
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Optional description"
                                placeholderTextColor={colors.neutral[400]}
                                multiline
                                numberOfLines={3}
                                textAlignVertical="top"
                            />
                        </FormField>

                        <FormField label="Price (USD)">
                            {/* TODO : allow just numbers by adding a method to control the value once it changes
                                or use a dedicated library react-native-numeric-input
                            */}
                            <TextInput
                                style={styles.input}
                                value={price}
                                onChangeText={setPrice}
                                placeholder="0.00"
                                placeholderTextColor={colors.neutral[400]}
                                keyboardType="decimal-pad"
                            />
                        </FormField>

                        <FormField label="Category">
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={styles.catRow}>
                                    {categories.map(cat => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[styles.catChip, categoryId === cat.id && styles.catChipActive]}
                                            onPress={() => setCategoryId(cat.id)}
                                        >
                                            <Text style={[styles.catChipText, categoryId === cat.id && styles.catChipTextActive]}>
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </ScrollView>
                        </FormField>

                        <View style={styles.switchRow}>
                            <Text style={styles.switchLabel}>Available</Text>
                            <Switch
                                value={available}
                                onValueChange={setAvailable}
                                trackColor={{ false: colors.neutral[200], true: colors.success[500] }}
                                thumbColor={colors.neutral[0]}
                            />
                        </View>
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <Button label="Cancel" variant="ghost" onPress={onClose} />
                        <Button
                            label={isSaving ? 'Saving…' : 'Create item'}
                            variant="primary"
                            disabled={isSaving || !name.trim() || !price}
                            onPress={handleSave}
                        />
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}

const styles = StyleSheet.create({
    modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[2], padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    switchLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[700] },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    catChipText: { fontSize: fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
    catChip: { paddingVertical: spacing[1], paddingHorizontal: spacing[3], borderRadius: radius.full, borderWidth: 1, borderColor: colors.neutral[200], backgroundColor: colors.neutral[0] },
    catRow: { flexDirection: 'row', gap: spacing[2] },
    input: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.md, color: colors.neutral[900], backgroundColor: colors.neutral[0] },
    textarea: { minHeight: 80, textAlignVertical: 'top' },
    modalBody: { padding: spacing[5] },
    modalClose: { fontSize: fontSize.lg, color: colors.neutral[400], padding: spacing[1] },
    modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
    modalSheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 480, maxHeight: '90%' },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
    catChipActive: { backgroundColor: colors.brand[500], borderColor: colors.brand[600] },
    catChipTextActive: { color: '#fff' },


})
