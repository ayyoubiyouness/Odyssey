console.log('Starting seed...')
import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import 'dotenv/config'
import * as schema from './schema'


console.log('Starting seed...')
console.log('DB URL:', process.env.DATABASE_URL ? '✅ found' : '❌ missing')
const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql, { schema })

async function seed() {
  console.log('🌱 Seeding...')

  // Clear existing data (order matters due to foreign keys)
  await db.delete(schema.orderItems)
  await db.delete(schema.orders)
  await db.delete(schema.customers)
  await db.delete(schema.menuItems)
  await db.delete(schema.menuCategories)
  await db.delete(schema.settings)

  // Categories
  const categories = await db.insert(schema.menuCategories).values([
    { name: 'Starters', description: 'Light bites to begin', position: 0 },
    { name: 'Mains', description: 'Hearty main courses', position: 1 },
    { name: 'Desserts', description: 'Sweet endings', position: 2 },
  ]).returning()

  // Menu items
  const items = await db.insert(schema.menuItems).values([
    { categoryId: categories[0].id, name: 'Bruschetta', price: 850, position: 0 },
    { categoryId: categories[0].id, name: 'Soup of the Day', price: 700, position: 1 },
    { categoryId: categories[0].id, name: 'Calamari', price: 1100, position: 2 },
    { categoryId: categories[0].id, name: 'Caesar Salad', price: 950, position: 3 },
    { categoryId: categories[1].id, name: 'Grilled Salmon', price: 2400, position: 0 },
    { categoryId: categories[1].id, name: 'Ribeye Steak', price: 3200, position: 1 },
    { categoryId: categories[1].id, name: 'Pasta Carbonara', price: 1800, position: 2 },
    { categoryId: categories[1].id, name: 'Veggie Burger', price: 1500, position: 3 },
    { categoryId: categories[1].id, name: 'Chicken Tikka', price: 1900, position: 4 },
    { categoryId: categories[2].id, name: 'Tiramisu', price: 800, position: 0 },
    { categoryId: categories[2].id, name: 'Crème Brûlée', price: 750, position: 1 },
    { categoryId: categories[2].id, name: 'Chocolate Lava Cake', price: 900, position: 2 },
  ]).returning()

  // Settings
  await db.insert(schema.settings).values({
    prepTime: 20,
    autoAccept: false,
    serviceAvailable: true,
    openingHours: '09:00-22:00',
  })

  // Customers
  const customers = await db.insert(schema.customers).values([
    { name: 'Alice Martin', email: 'alice@example.com', phone: '+1234567890' },
    { name: 'Bob Dupont', email: 'bob@example.com', phone: '+1234567891' },
    { name: 'Clara Smith', email: 'clara@example.com', phone: '+1234567892' },
    { name: 'David Lee', email: 'david@example.com', phone: '+1234567893' },
    { name: 'Emma Wilson', email: 'emma@example.com', phone: '+1234567894' },
    { name: 'Franck Leblanc', email: 'franck@example.com', phone: '+1234567895' },
    { name: 'Grace Chen', email: 'grace@example.com', phone: '+1234567896' },
    { name: 'Hugo Bernard', email: 'hugo@example.com', phone: '+1234567897' },
    { name: 'Iris Moreau', email: 'iris@example.com', phone: '+1234567898' },
    { name: 'Jack Taylor', email: 'jack@example.com', phone: '+1234567899' },
    { name: 'Kara Johnson', email: 'kara@example.com', phone: '+1234567800' },
    { name: 'Luca Ferrari', email: 'luca@example.com', phone: '+1234567801' },
    { name: 'Mia Brown', email: 'mia@example.com', phone: '+1234567802' },
    { name: 'Noah Davis', email: 'noah@example.com', phone: '+1234567803' },
    { name: 'Olivia Garcia', email: 'olivia@example.com', phone: '+1234567804' },
    { name: 'Paul Martinez', email: 'paul@example.com', phone: '+1234567805' },
    { name: 'Quinn Anderson', email: 'quinn@example.com', phone: '+1234567806' },
    { name: 'Rosa Thomas', email: 'rosa@example.com', phone: '+1234567807' },
    { name: 'Sam Jackson', email: 'sam@example.com', phone: '+1234567808' },
    { name: 'Tina White', email: 'tina@example.com', phone: '+1234567809' },
  ]).returning()

  // Orders
  const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'] as const

  for (let i = 0; i < 50; i++) {
    const customer = customers[i % customers.length]
    const status = statuses[Math.floor(Math.random() * statuses.length)]

    const picked = [...items]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 4) + 1)

    const total = picked.reduce((sum, item) => sum + item.price, 0)

    const [order] = await db.insert(schema.orders).values({
      customerId: customer.id,
      status,
      total,
    }).returning()

    await db.insert(schema.orderItems).values(
      picked.map(item => ({
        orderId: order.id,
        menuItemId: item.id,
        quantity: Math.floor(Math.random() * 3) + 1,
        unitPrice: item.price,
      }))
    )
  }

  console.log('✅ Seeding complete')
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})