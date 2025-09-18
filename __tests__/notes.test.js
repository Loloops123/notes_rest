import mongoose from 'mongoose'
import request from 'supertest'
import connectDB from '../config/database.js'
import { app } from '../index.js'
import Note from '../models/note.model.js'
import User from '../models/user.model.js'

const noteData = {
  text: 'Test note',
  completed: false
}

let token
let userId

beforeAll(async () => {
  await connectDB()
  await User.deleteMany({})
  
  const testUser = {
    username: 'test',
    password: 'password'
  }
  const registerRes = await request(app)
    .post('/auth/register')
    .send(testUser)
  const loginRes = await request(app)
    .post('/auth/login')
    .send(testUser)
  
  userId = registerRes.body.userId
  token = loginRes.body.token
})

beforeEach(async () => {
  await Note.deleteMany({})
  await request(app)
    .post('/notes')
    .set('Authorization', `Bearer ${token}`)
    .send(noteData)
})

describe('POST /notes', () => {
  it('Add note', async () => {
    const response = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send(noteData)
    
    expect(response.statusCode).toBe(201)
    expect(response.body.text).toBe(noteData.text)
    expect(response.body.completed).toBe(noteData.completed)
    expect(response.body.owner).toBe(userId)
    
    const noteInDb = await Note.findById(response.body._id)
    
    expect(noteInDb).not.toBeNull()
    expect(noteInDb.owner.toString()).toBe(userId)
  })
})

describe('GET /notes', () => {
  it('Get all notes', async () => {
    const response = await request(app)
      .get('/notes')
      .set('Authorization', `Bearer ${token}`)
    
    expect(response.statusCode).toBe(200)
    expect(response.body).toBeInstanceOf(Array)
    expect(response.body.length).toBe(1)
    expect(response.body[0].owner).toBe(userId)
  })
})

describe('GET/PATCH/DELETE /notes/:id', () => {
  let noteId
  
  beforeEach(async () => {
    const response = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send(noteData)
    
    noteId = response.body._id
  })
  
  it('GET current note', async () => {
    const response = await request(app)
      .get(`/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`)
    
    expect(response.statusCode).toBe(200)
    expect(response.body.text).toBe(noteData.text)
    expect(response.body.completed).toBe(noteData.completed)
    expect(response.body.owner).toBe(userId)
  })
  
  it('PATH current note', async () => {
    const response = await request(app)
      .patch(`/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        text: 'Updated note'
      })
    
    expect(response.statusCode).toBe(200)
    expect(response.body.text).toBe('Updated note')
    expect(response.body.completed).toBe(noteData.completed)
    expect(response.body.owner).toBe(userId)
  })
  
  it('DELETE current note', async () => {
    const response = await request(app)
      .delete(`/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`)
    
    expect(response.statusCode).toBe(204)
    
    const noteInDb = await Note.findById(noteId)
    
    expect(noteInDb).toBeNull()
  })
})

afterAll(async () => {
  await mongoose.connection.close()
})