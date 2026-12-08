import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(cors({ origin: process.env.FRONTEND_ORIGIN?.split(',') || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))

const { SUPABASE_URL, SUPABASE_SECRET_KEY, ADMIN_PIN } = process.env
const db = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY)
  : null

app.get('/api/health', (_req, res) => res.json({ ok: true, databaseConfigured: Boolean(db) }))

app.get('/api/menu', async (_req, res) => {
  if (!db) return res.status(503).json({ error: 'Database is not configured.' })
  const { data, error } = await db.from('menu_items').select('*').eq('available', true).order('category').order('name')
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

app.post('/api/orders', async (req, res) => {
  if (!db) return res.status(503).json({ error: 'Database is not configured.' })
  const { tableNumber, customerName, items, notes } = req.body || {}
  if (!Number.isInteger(Number(tableNumber)) || Number(tableNumber) < 1) return res.status(400).json({ error: 'Choose a valid table.' })
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Your order is empty.' })
  if (items.length > 30) return res.status(400).json({ error: 'Too many different items.' })

  const ids = items.map(x => String(x.id))
  const { data: menu, error: menuError } = await db.from('menu_items').select('id,name,price,available').in('id', ids).eq('available', true)
  if (menuError || !menu || menu.length !== ids.length) return res.status(400).json({ error: 'One or more menu items are unavailable.' })
  const normalized = items.map(x => {
    const item = menu.find(m => m.id === String(x.id))
    const quantity = Number(x.quantity)
    if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null
    return { menu_item_id: item.id, item_name: item.name, quantity, unit_price: Number(item.price) }
  })
  if (normalized.some(x => !x)) return res.status(400).json({ error: 'Invalid item quantity.' })
  const total = normalized.reduce((sum, x) => sum + x.quantity * x.unit_price, 0)
  const orderNumber = `T${tableNumber}-${Date.now().toString().slice(-7)}`
  const { data: order, error } = await db.from('orders').insert({
    order_number: orderNumber, table_number: Number(tableNumber),
    customer_name: String(customerName || 'Guest').slice(0, 80),
    notes: String(notes || '').slice(0, 500), total_amount: total, status: 'new'
  }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  const rows = normalized.map(x => ({ ...x, order_id: order.id }))
  const { error: itemsError } = await db.from('order_items').insert(rows)
  if (itemsError) {
    await db.from('orders').delete().eq('id', order.id)
    return res.status(500).json({ error: itemsError.message })
  }
  res.status(201).json({ orderNumber, order })
})

function staffOnly(req, res, next) {
  if (!ADMIN_PIN || req.headers['x-staff-pin'] !== ADMIN_PIN) return res.status(401).json({ error: 'Staff PIN is incorrect.' })
  next()
}

app.get('/api/staff/orders', staffOnly, async (_req, res) => {
  if (!db) return res.status(503).json({ error: 'Database is not configured.' })
  const { data, error } = await db.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(100)
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

app.patch('/api/staff/orders/:id', staffOnly, async (req, res) => {
  if (!db) return res.status(503).json({ error: 'Database is not configured.' })
  const allowed = ['accepted', 'preparing', 'ready', 'served', 'bill_requested', 'billed', 'paid', 'rejected']
  const { status, prepMinutes, paymentMethod } = req.body || {}
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status.' })
  const update = { status }
  if (prepMinutes !== undefined) update.prep_minutes = Math.max(1, Math.min(240, Number(prepMinutes) || 1))
  if (paymentMethod) update.payment_method = ['cash', 'upi'].includes(paymentMethod) ? paymentMethod : null
  const { data, error } = await db.from('orders').update(update).eq('id', req.params.id).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

const port = Number(process.env.PORT || 4000)
app.listen(port, () => console.log(`Restaurant API running on http://localhost:${port}`))
