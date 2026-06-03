import { createRoute, z } from '@hono/zod-openapi'
import { OpenAPIHono } from '@hono/zod-openapi'
import { createDb } from '../db'
import { orders, orderItems, menuItems } from '../db/schema'
import { eq, count, sum, desc } from 'drizzle-orm'

export const statsRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>()


const statsSchema = z.object({
  totalOrders: z.number(),
  totalRevenue: z.number(),
  pendingOrders: z.number(),
  popularItems: z.array(z.object({
    name: z.string(),
    count: z.number(),
  })),
})

// GET /stats
statsRouter.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Stats'],
    responses: {
      200: {
        content: { 'application/json': { schema: statsSchema } },
        description: 'Dashboard KPIs',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const [{ total }] = await db.select({ total: count() }).from(orders)
    const [{ revenue }] = await db.select({ revenue: sum(orders.total) }).from(orders)
    const [{ pending }] = await db.select({ pending: count() }).from(orders).where(eq(orders.status, 'pending'))

    const popular = await db
      .select({ name: menuItems.name, count: count() })
      .from(orderItems)
      .innerJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
      .groupBy(menuItems.name)
      .orderBy(desc(count()))
      .limit(5)

    return c.json({
      totalOrders: total,
      totalRevenue: Number(revenue ?? 0),
      pendingOrders: pending,
      popularItems: popular,
    })
  }
)