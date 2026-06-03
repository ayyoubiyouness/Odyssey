import { Modal as RNModal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { colors, radius, spacing, fontSize, shadow } from '../tokens'

interface ModalProps {
  visible: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function Modal({ visible, onClose, title, children, footer }: ModalProps) {
  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet}>
          {title && (
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <TouchableOpacity onPress={onClose} style={styles.close}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          <ScrollView style={styles.body}>{children}</ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </TouchableOpacity>
      </TouchableOpacity>
    </RNModal>
  )
}

const styles = StyleSheet.create({
  overlay:   { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
  sheet:     { backgroundColor: colors.neutral[0], borderRadius: radius.xl, width: '100%', maxWidth: 520 },
  header:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[4], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  title:     { fontSize: fontSize.lg, fontWeight: '600', color: colors.neutral[900] },
  close:     { padding: spacing[1] },
  closeText: { fontSize: fontSize.lg, color: colors.neutral[500] },
  body:      { padding: spacing[4], maxHeight: 480 },
  footer:    { padding: spacing[4], borderTopWidth: 1, borderTopColor: colors.neutral[200], flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[2] },
})