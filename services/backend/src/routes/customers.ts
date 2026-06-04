
import { createRoute, z } from '@hono/zod-openapi'
import { OpenAPIHono } from '@hono/zod-openapi'
import { createDb } from '../db'
import { customers, orders } from '../db/schema'
import { selectCustomerSchema, insertCustomerSchema } from '../lib/schemas'
import { eq } from 'drizzle-orm'

type Bindings = { DATABASE_URL: string }

export const customersRouter = new OpenAPIHono<{ Bindings: Bindings }>()

// GET /customers
customersRouter.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Customers'],
    responses: {
      200: {
        content: { 'application/json': { schema: z.array(selectCustomerSchema) } },
        description: 'List of customers',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const rows = await db.select().from(customers)
    return c.json(rows)
  }
)

// GET /customers/:id
customersRouter.openapi(
  createRoute({
    method: 'get',
    path: '/{id}',
    tags: ['Customers'],
    request: { params: z.object({ id: z.string().uuid() }) },
    responses: {
      200: {
        content: { 'application/json': { schema: selectCustomerSchema } },
        description: 'Customer detail',
      },
      404: {
        content: { 'application/json': { schema: z.object({ error: z.string() }) } },
        description: 'Not found',
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param')
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.select().from(customers).where(eq(customers.id, id))
    if (!row) return c.json({ error: 'Customer not found' }, 404)
    return c.json({ ...row, createdAt: row.createdAt.toISOString() }, 200)
  }
)

// POST /customers
customersRouter.openapi(
  createRoute({
    method: 'post',
    path: '/',
    tags: ['Customers'],
    request: { body: { content: { 'application/json': { schema: insertCustomerSchema } } } },
    responses: {
      201: {
        content: { 'application/json': { schema: selectCustomerSchema } },
        description: 'Created customer',
      },
      409: { content: { 'application/json': { schema: z.object({ error: z.string() }) } }, description: 'Email already exists' },
    },
  }),
  async (c) => {
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    try {
      const [row] = await db.insert(customers).values(body).returning()
      return c.json(row, 201)
    } catch (err: any) {
      console.log("err", err)
      if (err.code === '23505' || err.cause?.code === '23505') { // PostgreSQL unique violation
        return c.json({ error: 'A customer with this email already exists' }, 409)
      }
      throw err
    }
  }
)