// I didn't use this component in the dashboard app 
// so it's possible to delete it 
// it was generated using AI i will keep it maybe it could be helpful in th future 
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native'
import { colors, spacing, fontSize } from '../tokens'

interface Column<T> { key: keyof T; label: string; width?: number; render?: (val: T[keyof T], row: T) => React.ReactNode }
interface TableProps<T> { columns: Column<T>[]; data: T[]; onRowPress?: (row: T) => void; keyExtractor: (row: T) => string }

export function Table<T>({ columns, data, onRowPress, keyExtractor }: TableProps<T>) {
  return (
    <ScrollView horizontal>
      <View>
        <View style={styles.header}>
          {columns.map(col => (
            <Text key={String(col.key)} style={[styles.headerCell, col.width ? { width: col.width } : styles.flex]}>
              {col.label}
            </Text>
          ))}
        </View>
        {data.map((row, i) => (
          <TouchableOpacity
            key={keyExtractor(row)}
            style={[styles.row, i % 2 === 0 && styles.rowEven]}
            onPress={() => onRowPress?.(row)}
            disabled={!onRowPress}
          >
            {columns.map(col => (
              <View key={String(col.key)} style={[styles.cell, col.width ? { width: col.width } : styles.flex]}>
                {col.render
                  ? col.render(row[col.key], row)
                  : <Text style={styles.cellText}>{String(row[col.key] ?? '')}</Text>
                }
              </View>
            ))}
          </TouchableOpacity>
        ))}
        {data.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No results</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header:     { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.neutral[200], paddingVertical: spacing[2] },
  headerCell: { fontSize: fontSize.xs, fontWeight: '600', color: colors.neutral[500], paddingHorizontal: spacing[3], textTransform: 'uppercase' },
  row:        { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.neutral[100], paddingVertical: spacing[3] },
  rowEven:    { backgroundColor: colors.neutral[50] },
  cell:       { paddingHorizontal: spacing[3], justifyContent: 'center' },
  cellText:   { fontSize: fontSize.sm, color: colors.neutral[800] },
  flex:       { flex: 1, minWidth: 120 },
  empty:      { padding: spacing[8], alignItems: 'center' },
  emptyText:  { color: colors.neutral[400], fontSize: fontSize.sm },
})