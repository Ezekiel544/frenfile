import mongoose from 'mongoose'

const EventFolderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  date: { type: String },
  location: { type: String },
  description: { type: String },
  photo: { type: String },  // ← ADD THIS
}, { timestamps: true })

export default mongoose.model('EventFolder', EventFolderSchema)