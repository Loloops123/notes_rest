import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    const mongoURI = process.env.NODE_ENV === 'test'
      ? process.env.MONGO_URI_TEST
      : process.env.MONGO_URI
    
    await mongoose.connect(mongoURI)
    
    if (process.env.NODE_ENV !== 'test') {
      console.log('База данных успешно подключена!')
    }
  } catch (err) {
    console.error('Ошибка подключения к базе данных:', err)
    // Выход из процесса с ошибкой
    process.exit(1)
  }
}

export default connectDB