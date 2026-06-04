// TODO : i didn't have time to work on the setting page. I just guided AI to write this page 
// i will refactor this page by dividing it into different component 
// and also in the backend routes define validation to validate data. Especially openning hours 
import { useState, useEffect } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, Switch, ActivityIndicator
} from 'react-native'
import {
  useGetSettings,
  usePatchSettings,
} from '@ody/api-client'
import type {
  GetSettings200,
  PatchSettingsBody,
} from '@ody/api-client'
import { Card, Button } from '@ody/shared'
import { colors, spacing, fontSize, radius } from '@ody/shared/tokens'


const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
type Day = typeof DAYS[number]

interface DayHours {
  open: boolean
  from: string
  to: string
}

type WeekHours = Record<Day, DayHours>

const DEFAULT_HOURS: WeekHours = DAYS.reduce((acc, d) => {
  acc[d] = { open: !['Sat', 'Sun'].includes(d), from: '09:00', to: '22:00' }
  return acc
}, {} as WeekHours)

function serializeHours(hours: WeekHours): string {
  return JSON.stringify(hours)
}

function parseHours(raw: string): WeekHours {
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && DAYS.every(d => d in parsed)) {
      return parsed as WeekHours
    }
  } catch { }
  return DEFAULT_HOURS
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { data: settingsResponse, isLoading } = useGetSettings()
  const settings = settingsResponse as unknown as GetSettings200

  const { mutate: patchSettings, isPending: saving, isSuccess, isError } = usePatchSettings({
    mutation: {
      onSuccess: () => {
        setDirty(false)
      },
    },
  })

  const [prepTime, setPrepTime] = useState('')
  const [autoAccept, setAutoAccept] = useState(false)
  const [serviceAvailable, setServiceAvailable] = useState(false)
  const [weekHours, setWeekHours] = useState<WeekHours>(DEFAULT_HOURS)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (!settings) return
    setPrepTime(String(settings.prepTime))
    setAutoAccept(settings.autoAccept)
    setServiceAvailable(settings.serviceAvailable)
    setWeekHours(parseHours(settings.openingHours))
    setDirty(false)
  }, [settings])

  const markDirty = () => setDirty(true)

  const handleSave = () => {
    const prepTimeNum = parseInt(prepTime, 10)
    if (isNaN(prepTimeNum) || prepTimeNum < 0) return

    const body: PatchSettingsBody = {
      prepTime: prepTimeNum,
      autoAccept,
      serviceAvailable,
      openingHours: serializeHours(weekHours),
    }
    patchSettings({ data: body })
  }

  const handleDayToggle = (day: Day, value: boolean) => {
    setWeekHours(prev => ({ ...prev, [day]: { ...prev[day], open: value } }))
    markDirty()
  }

  const handleTimeChange = (day: Day, field: 'from' | 'to', value: string) => {
    setWeekHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }))
    markDirty()
  }

  if (isLoading) return <SettingsSkeleton />

  return (
    <View style={styles.page}>
      {/* Topbar */}
      <View style={styles.topbar}>
        <View>
          <Text style={styles.pageTitle}>Settings</Text>
          <Text style={styles.pageSubtitle}>
            {settings?.updatedAt
              ? `Last updated ${new Date(settings.updatedAt).toLocaleDateString()}`
              : 'Configure your restaurant operations'}
          </Text>
        </View>
        <View style={styles.topbarActions}>
          {isError && (
            <Text style={styles.errorBadge}>Save failed</Text>
          )}
          {isSuccess && !dirty && (
            <Text style={styles.successBadge}>Saved ✓</Text>
          )}
          <Button
            label={saving ? 'Saving…' : 'Save changes'}
            variant="primary"
            size="sm"
            disabled={saving || !dirty}
            onPress={handleSave}
          />
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>

        <SectionHeader title="Operations" subtitle="Core settings that affect order handling" />

        <Card style={styles.card}>
          <SettingRow
            label="Prep time"
            description="Default preparation time shown to customers (minutes)"
          >
            <View style={styles.prepTimeRow}>
              <TextInput
                style={styles.prepTimeInput}
                value={prepTime}
                onChangeText={v => { setPrepTime(v); markDirty() }}
                keyboardType="number-pad"
                maxLength={3}
                placeholderTextColor={colors.neutral[400]}
              />
              <Text style={styles.prepTimeUnit}>min</Text>
            </View>
          </SettingRow>

          <Divider />

          <SettingRow
            label="Auto-accept orders"
            description="Automatically confirm incoming orders without manual review"
          >
            <Switch
              value={autoAccept}
              onValueChange={v => { setAutoAccept(v); markDirty() }}
              trackColor={{ false: colors.neutral[200], true: colors.success[500] }}
              thumbColor={colors.neutral[0]}
            />
          </SettingRow>

          <Divider />

          <SettingRow
            label="Service available"
            description="Toggle to pause all ordering (e.g. during holidays or downtime)"
          >
            <View style={styles.serviceRow}>
              {!serviceAvailable && (
                <Text style={styles.serviceOffLabel}>Paused</Text>
              )}
              <Switch
                value={serviceAvailable}
                onValueChange={v => { setServiceAvailable(v); markDirty() }}
                trackColor={{ false: colors.danger[700], true: colors.success[500] }}
                thumbColor={colors.neutral[0]}
              />
            </View>
          </SettingRow>

          {!serviceAvailable && (
            <View style={styles.serviceWarning}>
              <Text style={styles.serviceWarningText}>
                ⚠️ Ordering is currently paused. Customers cannot place new orders.
              </Text>
            </View>
          )}
        </Card>

        <SectionHeader
          title="Opening hours"
          subtitle="Set which days and times you accept orders"
          style={{ marginTop: spacing[6] }}
        />

        <Card style={styles.card}>
          {DAYS.map((day, i) => (
            <View key={day}>
              <DayRow
                day={day}
                hours={weekHours[day]}
                onToggle={v => handleDayToggle(day, v)}
                onFromChange={v => handleTimeChange(day, 'from', v)}
                onToChange={v => handleTimeChange(day, 'to', v)}
              />
              {i < DAYS.length - 1 && <Divider />}
            </View>
          ))}
        </Card>

        {dirty && (
          <View style={styles.saveBar}>
            <Text style={styles.saveBarText}>You have unsaved changes</Text>
            <Button
              label={saving ? 'Saving…' : 'Save changes'}
              variant="primary"
              size="sm"
              disabled={saving}
              onPress={handleSave}
            />
          </View>
        )}

        <View style={{ height: spacing[10] }} />
      </ScrollView>
    </View>
  )
}


function SectionHeader({
  title, subtitle, style
}: {
  title: string
  subtitle?: string
  style?: object
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  )
}

function SettingRow({
  label, description, children
}: {
  label: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingRowLeft}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description && <Text style={styles.settingDesc}>{description}</Text>}
      </View>
      <View style={styles.settingRowRight}>
        {children}
      </View>
    </View>
  )
}

function DayRow({
  day, hours, onToggle, onFromChange, onToChange
}: {
  day: Day
  hours: DayHours
  onToggle: (v: boolean) => void
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
}) {
  return (
    <View style={styles.dayRow}>
      <View style={styles.dayLeft}>
        <Switch
          value={hours.open}
          onValueChange={onToggle}
          trackColor={{ false: colors.neutral[200], true: colors.success[500] }}
          thumbColor={colors.neutral[0]}
        />
        <Text style={[styles.dayLabel, !hours.open && styles.dayLabelOff]}>{day}</Text>
      </View>

      {hours.open ? (
        <View style={styles.dayTimes}>
          <TextInput
            style={styles.timeInput}
            value={hours.from}
            onChangeText={onFromChange}
            placeholder="09:00"
            placeholderTextColor={colors.neutral[400]}
            maxLength={5}
          />
          <Text style={styles.timeSep}>→</Text>
          <TextInput
            style={styles.timeInput}
            value={hours.to}
            onChangeText={onToChange}
            placeholder="22:00"
            placeholderTextColor={colors.neutral[400]}
            maxLength={5}
          />
        </View>
      ) : (
        <Text style={styles.dayClosed}>Closed</Text>
      )}
    </View>
  )
}

function Divider() {
  return <View style={styles.divider} />
}

function SettingsSkeleton() {
  return (
    <View style={styles.page}>
      <View style={styles.topbar}>
        <View>
          <View style={[styles.skeletonBlock, { width: 100, height: 22, marginBottom: 6 }]} />
          <View style={[styles.skeletonBlock, { width: 180, height: 14 }]} />
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.skeletonBlock, { height: 200, borderRadius: radius.lg }]} />
        <View style={[styles.skeletonBlock, { height: 320, borderRadius: radius.lg, marginTop: spacing[4] }]} />
      </ScrollView>
    </View>
  )
}


const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.neutral[50] },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing[5], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  pageTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.neutral[900] },
  pageSubtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },
  topbarActions: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  errorBadge: { fontSize: fontSize.xs, color: colors.danger[700], fontWeight: '600' },
  successBadge: { fontSize: fontSize.xs, color: colors.info[50], fontWeight: '600' },

  scroll: { flex: 1 },
  scrollContent: { padding: spacing[5] },

  sectionHeader: { marginBottom: spacing[3] },
  sectionTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.neutral[800] },
  sectionSubtitle: { fontSize: fontSize.sm, color: colors.neutral[500], marginTop: 2 },

  card: { padding: 0, overflow: 'hidden' },

  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[4], paddingHorizontal: spacing[5] },
  settingRowLeft: { flex: 1, marginRight: spacing[4] },
  settingRowRight: { alignItems: 'flex-end' },
  settingLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.neutral[900] },
  settingDesc: { fontSize: fontSize.xs, color: colors.neutral[500], marginTop: 2, lineHeight: 16 },

  prepTimeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  prepTimeInput: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: fontSize.md, color: colors.neutral[900], backgroundColor: colors.neutral[0], width: 72, textAlign: 'center' },
  prepTimeUnit: { fontSize: fontSize.sm, color: colors.neutral[500], fontWeight: '500' },

  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  serviceOffLabel: { fontSize: fontSize.xs, color: colors.danger[700], fontWeight: '600' },
  serviceWarning: { marginHorizontal: spacing[5], marginBottom: spacing[4], backgroundColor: colors.danger[50], borderRadius: radius.md, padding: spacing[3], borderWidth: 1, borderColor: colors.danger[700] },
  serviceWarningText: { fontSize: fontSize.xs, color: colors.danger[700], lineHeight: 18 },

  divider: { height: 1, backgroundColor: colors.neutral[100], marginHorizontal: spacing[5] },

  dayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing[3], paddingHorizontal: spacing[5] },
  dayLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], width: 90 },
  dayLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.neutral[800] },
  dayLabelOff: { color: colors.neutral[400] },
  dayTimes: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  timeInput: { borderWidth: 1, borderColor: colors.neutral[300], borderRadius: radius.md, paddingVertical: spacing[1], paddingHorizontal: spacing[2], fontSize: fontSize.sm, color: colors.neutral[900], backgroundColor: colors.neutral[0], width: 68, textAlign: 'center' },
  timeSep: { fontSize: fontSize.sm, color: colors.neutral[400] },
  dayClosed: { fontSize: fontSize.sm, color: colors.neutral[400], fontStyle: 'italic' },

  saveBar: { marginTop: spacing[6], flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.neutral[900], borderRadius: radius.lg, paddingVertical: spacing[3], paddingHorizontal: spacing[5] },
  saveBarText: { fontSize: fontSize.sm, color: colors.neutral[300] },

  skeletonBlock: { backgroundColor: colors.neutral[200] },
})