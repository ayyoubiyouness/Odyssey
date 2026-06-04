// TODO : in the app there are a lot of cmodal creation.
// I think the better approach is to define a modal component in the shared package and use it 
// to create modals 
import { Button, colors, fontSize, FormField, radius, spacing } from "@ody/shared";
import { useState } from "react";
import { TouchableOpacity, Modal, View, Text, TextInput, StyleSheet } from "react-native";

export function CreateCustomerModal({
    visible, onClose, onCreate, isSaving
}: {
    visible: boolean
    onClose: () => void
    onCreate: (data: { name: string; email: string; phone?: string }) => void
    isSaving: boolean
}) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')

    const handleCreate = () => {
        if (!name.trim() || !email.trim()) return
        onCreate({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined })
        setName(''); setEmail(''); setPhone('')
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>New customer</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.modalClose}>✕</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.modalBody}>
                        <FormField label="Full name">
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Jane Doe"
                                placeholderTextColor={colors.neutral[400]}
                                autoFocus
                            />
                        </FormField>
                        <FormField label="Email">
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="jane@example.com"
                                placeholderTextColor={colors.neutral[400]}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </FormField>
                        <FormField label="Phone (optional)">
                            <TextInput
                                style={styles.input}
                                value={phone}
                                onChangeText={setPhone}
                                placeholder="+1 555 000 0000"
                                placeholderTextColor={colors.neutral[400]}
                                keyboardType="phone-pad"
                            />
                        </FormField>
                    </View>
                    <View style={styles.modalFooter}>
                        <Button label="Cancel" variant="ghost" onPress={onClose} />
                        <Button
                            label={isSaving ? 'Creating…' : 'Create customer'}
                            variant="primary"
                            disabled={isSaving || !name.trim() || !email.trim()}
                            onPress={handleCreate}
                        />
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}

const styles = StyleSheet.create({
    modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[2], padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
    input: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.sm, color: colors.neutral[900], backgroundColor: colors.neutral[0] },
    modalBody: { padding: spacing[5] },
    modalClose: { fontSize: fontSize.lg, color: colors.neutral[400], padding: spacing[1] },
    modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
    modalSheet: { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 440 },

})