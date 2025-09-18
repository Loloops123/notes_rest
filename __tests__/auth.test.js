import mongoose from 'mongoose'
import request from 'supertest'
import connectDB from '../config/database.js'
import { app } from '../index.js'
import User from '../models/user.model.js'

beforeAll(async () => {
  await connectDB()
})

describe('POST /auth/register', () => {
  const userData = {
    username: 'username',
    password: 'password'
  }
  
  afterEach(async () => {
    await User.deleteMany({})
  })
  
  it('должен успешно зарегистрировать нового пользователя', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send(userData)
    
    expect(response.statusCode).toBe(201)
    expect(response.body).toHaveProperty('message', 'Пользователь успешно создан')
    expect(response.body).toHaveProperty('userId')
    
    const userInDb = await User.findOne({ username: userData.username })
    
    expect(userInDb).not.toBeNull()
  })
  
  it('Валидация username length', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({
        ...userData,
        username: 'us'
      })
    
    expect(response.statusCode).toBe(400)
    expect(response.body).toHaveProperty('message', '"username" length must be at least 3 characters long')
    
    const userInDb = await User.findOne({ username: 'us' })
    
    expect(userInDb).toBeNull()
  })
  
  it('Валидация password length', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({
        ...userData,
        password: 'pa'
      })
    
    expect(response.statusCode).toBe(400)
    expect(response.body).toHaveProperty('message', '"password" length must be at least 6 characters long')
    
    const userInDb = await User.findOne({ username: userData.username })
    
    expect(userInDb).toBeNull()
  })
  
  it('должен возвращать ошибку 409, если пользователь уже существует', async () => {
    await User.create(userData)
    
    const response = await request(app)
      .post('/auth/register')
      .send(userData)
    
    expect(response.statusCode).toBe(409)
    expect(response.body).toHaveProperty(
      'message', 'Такой пользователь уже существует'
    )
  })
})

describe('POST /auth/login', () => {
  const userData = {
    username: 'username',
    password: 'password'
  }
  
  beforeEach(async () => {
    await request(app)
      .post('/auth/register')
      .send(userData)
  })
  
  afterEach(async () => {
    await User.deleteMany({})
  })
  
  it('login ok', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send(userData)
    
    expect(response.statusCode).toBe(200)
    expect(response.body).toHaveProperty('message', 'Вход выполнен успешно')
    expect(response.body).toHaveProperty('token')
  })
  
  it('foggoten password', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        username: userData.username
      })
    
    expect(response.statusCode).toBe(400)
    expect(response.body).toHaveProperty('message', 'Имя пользователя и пароль обязательны')
  })
  
  it('foggoten username', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        password: userData.password
      })
    
    expect(response.statusCode).toBe(400)
    expect(response.body).toHaveProperty('message', 'Имя пользователя и пароль обязательны')
  })
  
  it('404 user', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        username: 'test-test',
        password: 'test-test'
      })
    
    expect(response.statusCode).toBe(401)
    expect(response.body).toHaveProperty('message', 'Неверные учетные данные')
  })
})

afterAll(async () => {
  await mongoose.connection.close()
})