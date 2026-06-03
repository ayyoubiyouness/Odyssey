import { View, Text, StyleSheet, Platform } from 'react-native'
import { colors, radius, spacing, fontSize } from '../tokens'

interface SelectOption { label: string; value: string }
interface SelectProps {
  label?: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  error?: string
}

export function Select({ label, options, value, onChange, error }: SelectProps) {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.wrapper}>
        {label && <Text style={styles.label}>{label}</Text>}
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            borderWidth: 1, borderColor: error ? colors.danger[500] : colors.neutral[300],
            borderRadius: radius.md, padding: `${spacing[2]}px ${spacing[3]}px`,
            fontSize: fontSize.md, color: colors.neutral[900],
            backgroundColor: colors.neutral[0], width: '100%',
          } as any}
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    )
  }

  const { Picker } = require('@react-native-picker/picker')
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.pickerWrap, error && styles.pickerError]}>
        <Picker selectedValue={value} onValueChange={onChange}>
          {options.map(o => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
        </Picker>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper:     { gap: spacing[1] },
  label:       { fontSize: fontSize.sm, color: colors.neutral[700], fontWeight: '500' },
  pickerWrap:  { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md },
  pickerError: { borderColor: colors.danger[500] },
  error:       { fontSize: fontSize.xs, color: colors.danger[600] },
})