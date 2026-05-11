import express from 'express'
import EventFolder from '../models/EventFolder'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = express.Router()
router.use(authMiddleware)

// Get all events
router.get('/', async (req: AuthRequest, res) => {
  const events = await EventFolder.find({ userId: req.userId })
  res.json(events)
})

// Create event
router.post('/', async (req: AuthRequest, res) => {
  try {
    const event = await EventFolder.create({ ...req.body, userId: req.userId })
    res.json(event)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update event
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const event = await EventFolder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    )
    res.json(event)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete event
router.delete('/:id', async (req: AuthRequest, res) => {
  await EventFolder.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  res.json({ success: true })
})

export default router