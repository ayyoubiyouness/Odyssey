// TODO : i didn't have time to test the other routes. This is an example of how to use tests
// in real apps i will use a dedicated database for testing
// to lauch the tests, just tupe pnpm test in the backend folder. See package.json
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { menuRouter } from '../routes/menu'

// ─── Mock DB ─────────────────────────────────────────────────────────────────

const mockCategory = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',  
  name: 'Starters',
  description: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const mockItem = {
  id: 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',  
  categoryId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  name: 'Bruschetta',
  description: 'Toasted bread with tomato',
  price: 850,
  available: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

vi.mock('../db', () => ({
    createDb: () => {
        let isItems = false

        return {
            select: () => ({
                from: (table: any) => {
           
                    const tableName = table[Symbol.for('drizzle:BaseName')] ?? ''
                    return Promise.resolve(
                        tableName === 'menu_items' ? [mockItem] : [mockCategory]
                    )
                },
            }),
            insert: (table: any) => ({
                values: () => ({
                    returning: () => {
                        const tableName = table[Symbol.for('drizzle:BaseName')] ?? ''
                        return Promise.resolve(
                            tableName === 'menu_items' ? [mockItem] : [mockCategory]
                        )
                    },
                }),
            }),
            update: () => ({
                set: () => ({
                    where: () => ({
                        returning: () => Promise.resolve([{ ...mockItem, available: false }]),
                    }),
                }),
            }),
        }
    },
}))

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeRequest(method: string, path: string, body?: object) {
    return new Request(`http://localhost${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    })
}

const env = { DATABASE_URL: 'postgres://mock' }

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('GET /menu/categories', () => {
    it('returns 200 with list of categories', async () => {
        const res = await menuRouter.fetch(makeRequest('GET', '/categories'), env)
        expect(res.status).toBe(200)
        const json = await res.json()
        expect(Array.isArray(json)).toBe(true)
        expect(json[0]).toMatchObject({ name: 'Starters' })
    })
})

describe('POST /menu/categories', () => {
    it('returns 201 with created category', async () => {
        const res = await menuRouter.fetch(
            makeRequest('POST', '/categories', { name: 'Starters' }),
            env
        )
        expect(res.status).toBe(201)
        const json = await res.json()
        expect(json).toMatchObject({ name: 'Starters' })
    })

    it('returns 400 when name is missing', async () => {
        const res = await menuRouter.fetch(
            makeRequest('POST', '/categories', {}),
            env
        )
        expect(res.status).toBe(400)
    })
})

describe('GET /menu/items', () => {
    it('returns 200 with list of items', async () => {
        const res = await menuRouter.fetch(makeRequest('GET', '/items'), env)
        expect(res.status).toBe(200)
        const json = await res.json()
        expect(Array.isArray(json)).toBe(true)
        expect(json[0]).toMatchObject({ name: 'Bruschetta', price: 850 })
    })
})

describe('POST /menu/items', () => {
    it('returns 201 with created item', async () => {
        const res = await menuRouter.fetch(
            makeRequest('POST', '/items', {
                name: 'Bruschetta',
                categoryId: mockCategory.id,
                price: 850,
                available: true,

            }),
            env
        )
        if (res.status !== 201) console.log(await res.json()) // debug
        expect(res.status).toBe(201)
    })

    it('returns 400 when price is missing', async () => {
        const res = await menuRouter.fetch(
            makeRequest('POST', '/items', {
                name: 'Bruschetta',
                categoryId: mockCategory.id,
            }),
            env
        )
        expect(res.status).toBe(400)
    })

    it('returns 400 when price is negative', async () => {
        const res = await menuRouter.fetch(
            makeRequest('POST', '/items', {
                name: 'Bruschetta',
                categoryId: mockCategory.id,
                price: -100,
            }),
            env
        )
        expect(res.status).toBe(400)
    })
})

describe('PATCH /menu/items/:id', () => {
    it('returns 200 with updated item', async () => {
        const res = await menuRouter.fetch(
            makeRequest('PATCH', `/items/${mockItem.id}`, { available: false }),
            env
        )
        expect(res.status).toBe(200)
        const json = await res.json()
        expect(json).toMatchObject({ available: false })
    })

    it('returns 400 when id is not a valid uuid', async () => {
        const res = await menuRouter.fetch(
            makeRequest('PATCH', '/items/not-a-uuid', { available: false }),
            env
        )
        expect(res.status).toBe(400)
    })
})