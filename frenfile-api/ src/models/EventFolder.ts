import mongoose, { Schema, Document } from 'mongoose'

export interface IEventFolder extends Document {
  name: string
  date: string
  location?: string
  description?: string
  photo?: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
}

const EventFolderSchema = new Schema({
  name: { type: String, required: true },
  date: { type: String, required: true },
  location: { type: String },
  description: { type: String },
  photo: { type: String },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.model<IEventFolder>('EventFolder', EventFolderSchema)