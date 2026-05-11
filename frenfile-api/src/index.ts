import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import contactRoutes from './routes/contacts'
import eventRoutes from './routes/events'

dotenv.config()

const app = express()

const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
  credentials: false,
}

app.use(cors(corsOptions))

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, ngrok-skip-browser-warning')
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }
  next()
})

app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/contacts', contactRoutes)
app.use('/api/events', eventRoutes)

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

mongoose.connect(process.env.MONGO_URI!)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(3000, '0.0.0.0', () => console.log('Server running on port 3000'))
  })
  .catch(err => console.error(err))
