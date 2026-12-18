
import jwt from 'jsonwebtoken'

const COOKIE_NAME = 'gamepulse_token'

// Verificar que la solicitud tenga una sesión válida
const autenticarUsuario = (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME]

    if (!token) {
      return res.status(401).json({
        mensaje: 'Debés iniciar sesión para acceder a este recurso'
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET no está configurada')
    }

    const datosUsuario = jwt.verify(token, process.env.JWT_SECRET)

    req.usuario = datosUsuario

    next()
  } catch (error) {
    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError'
    ) {
      return res.status(401).json({
        mensaje: 'La sesión no es válida o ha expirado'
      })
    }

    console.error('Error al autenticar usuario:', error.message)

    return res.status(500).json({
      mensaje: 'Error interno de autenticación'
    })
  }
}

export default autenticarUsuario
