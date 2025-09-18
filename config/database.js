import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('База данных успешно подключена!')
  } catch (err) {
    console.error('Ошибка подключения к базе данных:', err)
    // Выход из процесса с ошибкой
    process.exit(1)
  }
}

export default connectDB