import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'
import authRoutes from './routes/auth'
import contactRoutes from './routes/contacts'
import eventRoutes from './routes/events'

dotenv.config()

const app = express()

// CORS must be first before anything else
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
}))

// Handle preflight for all routes
app.options('*', cors())

// Body parsing
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/contacts', contactRoutes)
app.use('/api/events', eventRoutes)

// Test route to confirm server is reachable
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

mongoose.connect(process.env.MONGO_URI!)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(3000, '0.0.0.0', () => console.log('Server running on port 3000'))
  })
  .catch(err => console.error(err))