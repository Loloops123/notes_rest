import mongoose from 'mongoose'

const noteSchema = new mongoose.Schema({
  text: String,
  completed: Boolean,
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
})

const Note = mongoose.model('Note', noteSchema)

export default Note