import { PatchOrdersIdStatusBodyStatus } from "@ody/api-client";
import { colors } from "@ody/shared";

export const VALID_ACTIONS: Record<string, { label: string; next: PatchOrdersIdStatusBodyStatus; variant: 'primary' | 'danger' | 'secondary' }[]> = {
    pending: [{ label: 'Confirm order', next: 'confirmed', variant: 'primary' }, { label: 'Cancel', next: 'cancelled', variant: 'danger' }],
    confirmed: [{ label: 'Start preparing', next: 'preparing', variant: 'primary' }, { label: 'Cancel', next: 'cancelled', variant: 'danger' }],
    preparing: [{ label: 'Mark as ready', next: 'ready', variant: 'primary' }],
    ready: [{ label: 'Complete order', next: 'completed', variant: 'primary' }],
    completed: [],
    cancelled: [],
}


export const ACCENT_COLOR = {
  pending: colors.warning[500],
  confirmed: colors.info[500],
  preparing: colors.info[500],
  ready: colors.success[500],
  completed: colors.neutral[300],
  cancelled: colors.danger[500],
}
