import bcrypt from 'bcrypt'
import Joi from 'joi'
import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'

const createUserSchema = Joi.object({
  username: Joi.string().min(3).required(),
  password: Joi.string().min(6).required()
})

export const registerUser = async (req, res, next) => {
  try {
    const { error, value } = createUserSchema.validate(req.body)
    
    if (error) {
      return res.status(400).json({
        message: error.details[0].message
      })
    }
    
    const existingUser = await User.findOne(
      {
        username: value.username
      }
    )
    
    if (existingUser) {
      return res.status(409).json({ message: 'Такой пользователь уже существует' })
    }
    
    const hashedPassword = await bcrypt.hash(value.password, 10)
    
    const newUser = await User.create({
      username: value.username,
      password: hashedPassword
    })
    
    res.status(201).json({
      message: 'Пользователь успешно создан',
      userId: newUser._id
    })
  } catch (err) {
    next(err)
  }
}

export const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Имя пользователя и пароль обязательны' })
    }
    
    const user = await User.findOne({ username: username })
    
    if (!user) {
      return res.status(401).json({ message: 'Неверные учетные данные' }) // 401 Unauthorized
    }
    
    // 3. Сравниваем присланный пароль с хешем в базе
    const isMatch = await bcrypt.compare(password, user.password)
    
    if (!isMatch) {
      return res.status(401).json({ message: 'Неверные учетные данные' })
    }
    
    const payload = {
      id: user._id,
      username: user.username
    }
    const secret = process.env.JWT_SECRET
    const options = { expiresIn: '1h' } // Токен будет "жить" 1 час
    
    const token = jwt.sign(payload, secret, options)
    
    // 5. Отправляем токен клиенту
    res.status(200).json({ message: 'Вход выполнен успешно', token: token })
    
  } catch (err) {
    next(err)
  }
}