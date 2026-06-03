import { pgTable, uuid, text, integer, boolean, timestamp, pgEnum, decimal } from 'drizzle-orm/pg-core'

export const orderStatusEnum = pgEnum('order_status', [
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'completed',
    'cancelled',
])

export const menuCategories = pgTable('menu_categories', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    description: text('description'),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const menuItems = pgTable('menu_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    categoryId: uuid('category_id').notNull().references(() => menuCategories.id),
    name: text('name').notNull(),
    description: text('description'),
    price: integer('price').notNull(), // cents
    available: boolean('available').notNull().default(true),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const customers = pgTable('customers', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    phone: text('phone'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const orders = pgTable('orders', {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id').notNull().references(() => customers.id),
    status: orderStatusEnum('status').notNull().default('pending'),
    total: integer('total').notNull(), // cents
    notes: text('notes'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const orderItems = pgTable('order_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').notNull().references(() => orders.id),
    menuItemId: uuid('menu_item_id').notNull().references(() => menuItems.id),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(), // cents, snapshot at order time
    createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const settings = pgTable('settings', {
    id: uuid('id').primaryKey().defaultRandom(),
    prepTime: integer('prep_time').notNull().default(20), // minutes
    autoAccept: boolean('auto_accept').notNull().default(false),
    serviceAvailable: boolean('service_available').notNull().default(true),
    openingHours: text('opening_hours').notNull().default('09:00-22:00'),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
})