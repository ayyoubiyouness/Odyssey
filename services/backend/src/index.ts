import { OpenAPIHono } from '@hono/zod-openapi'
import { swaggerUI } from '@hono/swagger-ui'
import { cors } from 'hono/cors'
import { menuRouter } from './routes/menu'
import { ordersRouter } from './routes/orders'
import { customersRouter } from './routes/customers'
import { settingsRouter } from './routes/settings'
import { statsRouter } from './routes/stats'


type Bindings = {
  DATABASE_URL: string
}
const app = new OpenAPIHono<{ Bindings: Bindings }>()
app.use('*', cors({
  origin: ['http://localhost:8081', 'http://localhost:3000'],
  allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

app.route('/menu', menuRouter)
app.route('/orders', ordersRouter)
app.route('/customers', customersRouter)
app.route('/settings', settingsRouter)
app.route('/stats', statsRouter)

// OpenAPI spec
app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: { title: 'Odyssey API', version: '1.0.0' },
})

// Swagger UI
app.get('/docs', swaggerUI({ url: '/openapi.json' }))

export default app