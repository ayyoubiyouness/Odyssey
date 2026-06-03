import { createSelectSchema, createInsertSchema } from 'drizzle-zod'
import { z } from 'zod'
import { menuCategories, menuItems, customers, orders, orderItems, settings } from '../db/schema.ts'

// Menu
export const selectMenuCategorySchema = createSelectSchema(menuCategories)
export const insertMenuCategorySchema = createInsertSchema(menuCategories).omit({ id: true, createdAt: true, updatedAt: true })

export const selectMenuItemSchema = createSelectSchema(menuItems)
export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true, createdAt: true, updatedAt: true })

// Customers
export const selectCustomerSchema = createSelectSchema(customers)
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true })

// Orders
export const selectOrderSchema = createSelectSchema(orders)
export const insertOrderSchema = z.object({
  customerId: z.string().uuid(),
  notes: z.string().optional(),
  items: z.array(z.object({
    menuItemId: z.string().uuid(),
    quantity: z.number().int().min(1),
  })).min(1),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']),
})

// Settings
export const selectSettingsSchema = createSelectSchema(settings)
export const updateSettingsSchema = createInsertSchema(settings).omit({ id: true, updatedAt: true }).partial()

// Types
export type MenuCategory = z.infer<typeof selectMenuCategorySchema>
export type MenuItem = z.infer<typeof selectMenuItemSchema>
export type Customer = z.infer<typeof selectCustomerSchema>
export type Order = z.infer<typeof selectOrderSchema>
export type Settings = z.infer<typeof selectSettingsSchema>