import { createRoute, z } from '@hono/zod-openapi'
import { OpenAPIHono } from '@hono/zod-openapi'
import { createDb } from '../db'
import { menuCategories, menuItems } from '../db/schema.js'
import { insertMenuCategorySchema, insertMenuItemSchema, selectMenuCategorySchema, selectMenuItemSchema } from '../lib/schemas'
import { eq } from 'drizzle-orm'
type Bindings = { DATABASE_URL: string }

export const menuRouter = new OpenAPIHono<{ Bindings: Bindings }>()

// GET /menu/categories
menuRouter.openapi(
  createRoute({
    method: 'get',
    path: '/categories',
    tags: ['Menu'],
    responses: {
      200: {
        content: { 'application/json': { schema: z.array(selectMenuCategorySchema) } },
        description: 'List of menu categories',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const rows = await db.select().from(menuCategories).orderBy(menuCategories.position)
    return c.json(rows)
  }
)

// POST /menu/categories
menuRouter.openapi(
  createRoute({
    method: 'post',
    path: '/categories',
    tags: ['Menu'],
    request: { body: { content: { 'application/json': { schema: insertMenuCategorySchema } } } },
    responses: {
      201: {
        content: { 'application/json': { schema: selectMenuCategorySchema } },
        description: 'Created category',
      },
    },
  }),
  async (c) => {
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.insert(menuCategories).values(body).returning()
    return c.json(row, 201)
  }
)

// GET /menu/items
menuRouter.openapi(
  createRoute({
    method: 'get',
    path: '/items',
    tags: ['Menu'],
    responses: {
      200: {
        content: { 'application/json': { schema: z.array(selectMenuItemSchema) } },
        description: 'List of menu items',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const rows = await db.select().from(menuItems).orderBy(menuItems.position)
    return c.json(rows)
  }
)

// POST /menu/items
menuRouter.openapi(
  createRoute({
    method: 'post',
    path: '/items',
    tags: ['Menu'],
    request: { body: { content: { 'application/json': { schema: insertMenuItemSchema } } } },
    responses: {
      201: {
        content: { 'application/json': { schema: selectMenuItemSchema } },
        description: 'Created item',
      },
    },
  }),
  async (c) => {
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.insert(menuItems).values(body).returning()
    return c.json(row, 201)
  }
)

// PATCH /menu/items/:id
menuRouter.openapi(
  createRoute({
    method: 'patch',
    path: '/items/{id}',
    tags: ['Menu'],
    request: {
      params: z.object({ id: z.string().uuid() }),
      body: { content: { 'application/json': { schema: insertMenuItemSchema.partial() } } },
    },
    responses: {
      200: {
        content: { 'application/json': { schema: selectMenuItemSchema } },
        description: 'Updated item',
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param')
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.update(menuItems).set({ ...body, updatedAt: new Date() }).where(eq(menuItems.id, id)).returning()
    return c.json(row)
  }
)