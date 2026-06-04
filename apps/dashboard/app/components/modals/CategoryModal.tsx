import { Button, colors, fontSize, FormField, radius, spacing } from "@ody/shared"
import { useState } from "react"
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"

export function CreateCategoryFormModal({
    visible, onClose, onCreate, isSaving
}: {
    visible: boolean
    onClose: () => void
    onCreate: (name: string) => void
    isSaving: boolean
}) {
    const [name, setName] = useState('')

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { maxHeight: 280 }]}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>New category</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.modalClose}>✕</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.modalBody}>
                        <FormField label="Category name">
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g. Starters, Mains, Desserts"
                                placeholderTextColor={colors.neutral[400]}
                                autoFocus
                            />
                        </FormField>
                    </View>
                    <View style={styles.modalFooter}>
                        <Button label="Cancel" variant="ghost" onPress={onClose} />
                        <Button
                            label={isSaving ? 'Creating…' : 'Create'}
                            variant="primary"
                            disabled={isSaving || !name.trim()}
                            onPress={() => { onCreate(name.trim()); setName('') }}
                        />
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}


const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
    modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[2], padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    input: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.md, color: colors.neutral[900], backgroundColor: colors.neutral[0] },
    modalBody: { padding: spacing[5] },
    modalClose: { fontSize: fontSize.lg, color: colors.neutral[400], padding: spacing[1] },
    modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
    modalSheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 480, maxHeight: '90%' },
})