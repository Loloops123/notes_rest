import express from 'express'
import 'dotenv/config'
import connectDB from './config/database.js'
import noteRoutes from './routes/note.routes.js'
import userRoutes from './routes/user.routes.js'

const startServer = async () => {
  const app = express()
  const port = process.env.PORT || 3000
  
  await connectDB()
  
  app.use(express.json())
  
  app.use('/auth', userRoutes)
  app.use('/notes', noteRoutes)
  
  app.use((req, res) => {
    res.status(404).json({ message: 'Page not found' })
  })
  
  app.use((error, req, res, next) => {
    console.error('ПРОИЗОШЛА ОШИБКА:', error.stack)
    res.status(500).json({ message: 'Что-то пошло не так на сервере' })
  })
  
  app.listen(port, () => {
    console.log(`Сервер Express запущен на http://localhost:${port}`)
  })
}

startServer()

