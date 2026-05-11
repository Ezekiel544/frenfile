import express from 'express'
import Contact from '../models/Contact'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = express.Router()
router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res) => {
  const contacts = await Contact.find({ userId: req.userId })
  res.json(contacts)
})

router.post('/', async (req: AuthRequest, res) => {
  try {
    const contact = await Contact.create({ ...req.body, userId: req.userId })
    res.json(contact)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    )
    res.json(contact)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.delete('/:id', async (req: AuthRequest, res) => {
  await Contact.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  res.json({ success: true })
})

export default router
