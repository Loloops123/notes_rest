import Joi from 'joi'
import Note from '../models/note.model.js'

const createNoteSchema = Joi.object({
  text: Joi.string().min(3).required(),
  completed: Joi.boolean().required()
})

export const getAllNotes = async (req, res, next) => {
  try {
    const allNotes = await Note.find(
      {
        owner: req.user.id
      }
    )
    
    res.status(200).json(allNotes)
  } catch (err) {
    next(err)
  }
}

export const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      owner: req.user.id
    })
    
    if (!note) {
      return res.status(404).json({ message: 'Заметка не найдена' })
    }
    
    res.status(200).json(note)
  } catch (err) {
    next(err)
  }
}

export const createNote = async (req, res, next) => {
  try {
    const { error, value } = createNoteSchema.validate(req.body)
    
    if (error) {
      return res.status(400).json({
        message: error.details[0].message
      })
    }
    
    const newNoteData = {
      ...value,
      owner: req.user.id
    }
    
    const createNote = await Note.create(newNoteData)
    
    res.status(201).json(createNote)
  } catch (err) {
    next(err)
  }
}

export const updateNote = async (req, res, next) => {
  try {
    const updatedNote = await Note.findOneAndUpdate({
        _id: req.params.id,
        owner: req.user.id
      },
      req.body,
      {
        new: true
      }
    )
    
    if (!updatedNote) {
      return res.status(404).json({ message: 'Заметка не найдена' })
    }
    
    res.status(200).json(updatedNote)
  } catch (err) {
    next(err)
  }
}

export const deleteNote = async (req, res, next) => {
  try {
    const deletedNote = await Note.findOneAndDelete(
      {
        _id: req.params.id,
        owner: req.user.id
      }
    )
    
    if (!deletedNote) {
      return res.status(404).json({ message: 'Заметка не найдена' })
    }
    
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}