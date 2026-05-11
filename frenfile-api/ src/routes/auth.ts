import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User'

const router = express.Router()

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already in use' })

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed })

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '30d' })
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar } })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(400).json({ message: 'Invalid credentials' })

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '30d' })
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar } })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update Profile
router.put('/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: 'Unauthorized' })

    const token = authHeader.replace('Bearer ', '')
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }

    const { name, email, avatar } = req.body
    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { name, email, avatar },
      { new: true }
    )

    if (!user) return res.status(404).json({ message: 'User not found' })

    res.json({ user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar } })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router