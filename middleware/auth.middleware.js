import jwt from 'jsonwebtoken'

const authMiddleware = (req, res, next) => {
  // 1. Получаем заголовок Authorization
  const authHeader = req.headers.authorization
  
  // 2. Проверяем, есть ли он и начинается ли он с "Bearer "
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Нет токена или он в неверном формате' })
  }
  
  // 3. Отделяем токен от "Bearer "
  const token = authHeader.split(' ')[1]
  
  try {
    // 4. Проверяем токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // 5. Сохраняем данные из токена в запрос для последующего использования
    req.user = decoded
    next() // -> Пропускаем запрос дальше
  } catch (error) {
    res.status(403).json({ message: 'Невалидный токен' }) // 403 Forbidden
  }
}

export default authMiddleware