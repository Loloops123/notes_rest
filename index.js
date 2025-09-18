import express from 'express'
import 'dotenv/config'
import connectDB from './config/database.js'
import noteRoutes from './routes/note.routes.js'
import userRoutes from './routes/user.routes.js'

const app = express()
const port = process.env.PORT || 3000

// Middleware
app.use(express.json())

// Routes
app.use('/auth', userRoutes)
app.use('/notes', noteRoutes)

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' })
})

// Error Handler
app.use((error, req, res) => {
  console.error('ПРОИЗОШЛА ОШИБКА:', error.stack)
  res.status(500).json({ message: 'Что-то пошло не так на сервере' })
})

// Запускаем сервер, только если файл не импортирован
if (process.env.NODE_ENV !== 'test') {
  const startServer = async () => {
    await connectDB()
    app.listen(port, () => {
      console.log(`Сервер Express запущен на http://localhost:${port}`)
    })
  }
  
  startServer()
}

export { app } // Экспортируем app для тестов

