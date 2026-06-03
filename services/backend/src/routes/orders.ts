import { createRoute, z } from '@hono/zod-openapi'
import { OpenAPIHono } from '@hono/zod-openapi'
import { createDb } from '../db'
import { orders, orderItems, menuItems } from '../db/schema.js'
import { insertOrderSchema, selectOrderSchema, updateOrderStatusSchema } from '../lib/schemas'
import { eq, inArray } from 'drizzle-orm'

export const ordersRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>()


const VALID_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
}

// GET /orders
ordersRouter.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Orders'],
    responses: {
      200: {
        content: { 'application/json': { schema: z.array(selectOrderSchema) } },
        description: 'List of orders',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const rows = await db.select().from(orders).orderBy(orders.createdAt)
    return c.json(rows)
  }
)

// POST /orders
ordersRouter.openapi(
  createRoute({
    method: 'post',
    path: '/',
    tags: ['Orders'],
    request: { body: { content: { 'application/json': { schema: insertOrderSchema } } } },
    responses: {
      201: {
        content: { 'application/json': { schema: selectOrderSchema } },
        description: 'Created order',
      },
      422: {
        content: { 'application/json': { schema: z.object({ error: z.string() }) } },
        description: 'Unavailable items or bad payload',
      },
    },
  }),
  async (c) => {
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    // Validate all items exist and are available
    const ids = body.items.map(i => i.menuItemId)
    const dbItems = await db.select().from(menuItems).where(inArray(menuItems.id, ids))

    const unavailable = dbItems.filter(i => !i.available)
    if (unavailable.length > 0) {
      return c.json({ error: `Unavailable items: ${unavailable.map(i => i.name).join(', ')}` }, 422)
    }

    // Calculate total server-side
    const total = body.items.reduce((sum, item) => {
      const dbItem = dbItems.find(i => i.id === item.menuItemId)!
      return sum + dbItem.price * item.quantity
    }, 0)

    const [order] = await db.insert(orders).values({
      customerId: body.customerId,
      notes: body.notes,
      total,
      status: 'pending',
    }).returning()

    await db.insert(orderItems).values(
      body.items.map(item => ({
        orderId: order.id,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice: dbItems.find(i => i.id === item.menuItemId)!.price,
      }))
    )

    return c.json(order, 201)
  }
)

// PATCH /orders/:id/status
ordersRouter.openapi(
  createRoute({
    method: 'patch',
    path: '/{id}/status',
    tags: ['Orders'],
    request: {
      params: z.object({ id: z.string().uuid() }),
      body: { content: { 'application/json': { schema: updateOrderStatusSchema } } },
    },
    responses: {
      200: {
        content: { 'application/json': { schema: selectOrderSchema } },
        description: 'Updated order',
      },
      400: {
        content: { 'application/json': { schema: z.object({ error: z.string() }) } },
        description: 'Invalid transition',
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param')
    const { status } = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    const [existing] = await db.select().from(orders).where(eq(orders.id, id))
    const allowed = VALID_TRANSITIONS[existing.status]

    if (!allowed.includes(status)) {
      return c.json({ error: `Cannot transition from ${existing.status} to ${status}` }, 400)
    }

    const [updated] = await db.update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning()

    return c.json(updated)
  }
)