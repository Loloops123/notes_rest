import express from 'express'
import { loginUser, registerUser } from '../controllers/user.controller.js'

const userRouters = express.Router()

userRouters.route('/login')
  .post(loginUser)

userRouters.route('/register')
  .post(registerUser)


export default userRouters