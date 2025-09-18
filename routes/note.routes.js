import express from 'express'
import {
  createNote,
  deleteNote,
  getAllNotes,
  getNoteById,
  updateNote
} from '../controllers/note.controller.js'
import authMiddleware from '../middleware/auth.middleware.js'

const noteRoutes = express.Router()

noteRoutes.use(authMiddleware)

noteRoutes.route('/')
  .get(getAllNotes)
  .post(createNote)

noteRoutes.route('/:id')
  .get(getNoteById)
  .patch(updateNote)
  .delete(deleteNote)

export default noteRoutes
