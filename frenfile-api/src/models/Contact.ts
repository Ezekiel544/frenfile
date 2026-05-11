import mongoose from 'mongoose'

const ContactSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  phoneNumber: { type: String },
  role: { type: String },
  memoryNote: { type: String },
  eventFolderId: { type: mongoose.Schema.Types.ObjectId, ref: 'EventFolder' },
  photo: { type: String },  // ← changed from photoUri to photo
}, { timestamps: true })

export default mongoose.model('Contact', ContactSchema)