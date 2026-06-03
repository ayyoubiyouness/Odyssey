import { createRoute, z } from '@hono/zod-openapi'
import { OpenAPIHono } from '@hono/zod-openapi'
import { createDb } from '../db'
import { settings } from '../db/schema'
import { selectSettingsSchema, updateSettingsSchema } from '../lib/schemas'

export const settingsRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>()


// GET /settings
settingsRouter.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Settings'],
    responses: {
      200: {
        content: { 'application/json': { schema: selectSettingsSchema } },
        description: 'Current settings',
      },
    },
  }),
  async (c) => {
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.select().from(settings)
    return c.json(row)
  }
)

// PATCH /settings
settingsRouter.openapi(
  createRoute({
    method: 'patch',
    path: '/',
    tags: ['Settings'],
    request: { body: { content: { 'application/json': { schema: updateSettingsSchema } } } },
    responses: {
      200: {
        content: { 'application/json': { schema: selectSettingsSchema } },
        description: 'Updated settings',
      },
    },
  }),
  async (c) => {
    const body = c.req.valid('json')
    const db = createDb(c.env.DATABASE_URL)
    const [row] = await db.update(settings).set({ ...body, updatedAt: new Date() }).returning()
    return c.json(row)
  }
)