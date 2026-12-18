import jwt from 'jsonwebtoken'
import Usuario from '../models/Usuario.js'

const COOKIE_NAME = 'gamepulse_token'

// Verificar que la solicitud tenga una sesión válida
const autenticarUsuario = async (req, res, next) => {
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

    // Buscar al usuario y consultar su rol actualizado
    const usuario = await Usuario.findById(datosUsuario.id)
      .select('_id rol')

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'La cuenta asociada a esta sesión no existe'
      })
    }

    // Guardar los datos actuales del usuario en la solicitud
    req.usuario = {
      id: usuario._id.toString(),
      rol: usuario.rol
    }

    next()
  } catch (error) {
    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError' ||
      error.name === 'CastError'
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
