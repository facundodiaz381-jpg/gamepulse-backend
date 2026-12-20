
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { validationResult } from 'express-validator'
import Usuario from '../models/Usuario.js'
import { enviarCorreo } from '../services/correo.js'
import { generarCodigo, compararCodigo } from '../services/verificacion.js'

// Configuración de la cookie de autenticación
const COOKIE_NAME = 'gamepulse_token'

const obtenerOpcionesCookie = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 60 * 60 * 1000,
  path: '/'
})

// Registrar un nuevo usuario
export const registrarUsuario = async (req, res) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: 'Los datos ingresados no son válidos',
      errores: errores.array()
    })
  }

  try {
    const { nombre, email, password } = req.body
    const correo = email.trim().toLowerCase()

    const usuarioExistente = await Usuario.findOne({ email: correo })

    if (usuarioExistente) {
      return res.status(409).json({
        mensaje: 'Este correo electrónico ya está registrado'
      })
    }

    const passwordEncriptada = await bcrypt.hash(password, 12)
    const { codigo, codigoHash, expiracion } = generarCodigo()

    const nuevoUsuario = await Usuario.create({
      nombre,
      email: correo,
      password: passwordEncriptada,
      codigoVerificacion: codigoHash,
      codigoVerificacionExpira: expiracion
    })

    try {
      await enviarCorreo({
        destinatario: correo,
        asunto: 'Verificá tu correo - GamePulse AI',
        mensaje: `Tu código de verificación es: ${codigo}. Tiene una validez de 10 minutos.`
      })
    } catch (error) {
      await nuevoUsuario.deleteOne()
      throw error
    }

    return res.status(201).json({
      mensaje: 'Usuario registrado. Revisá tu correo para verificar tu cuenta.',
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        emailVerificado: nuevoUsuario.emailVerificado
      }
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Este correo electrónico ya está registrado'
      })
    }

    console.error('Error al registrar usuario:', error.message)

    return res.status(500).json({
      mensaje: 'No se pudo completar el registro. Verificá el servicio de correo e intentá nuevamente.'
    })
  }
}

// Verificar el correo electrónico mediante el código enviado al usuario
export const verificarEmail = async (req, res) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: 'Los datos ingresados no son válidos',
      errores: errores.array()
    })
  }

  try {
    const { email, codigo } = req.body
    const correo = email.trim().toLowerCase()

    const usuario = await Usuario.findOne({ email: correo })
      .select('+codigoVerificacion +codigoVerificacionExpira')

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      })
    }

    if (usuario.emailVerificado) {
      return res.status(400).json({
        mensaje: 'El correo ya está verificado'
      })
    }

    if (
      !usuario.codigoVerificacion ||
      !usuario.codigoVerificacionExpira ||
      usuario.codigoVerificacionExpira < new Date()
    ) {
      return res.status(400).json({
        mensaje: 'El código es inválido o ha vencido'
      })
    }

    if (!compararCodigo(codigo, usuario.codigoVerificacion)) {
      return res.status(400).json({
        mensaje: 'El código de verificación es incorrecto'
      })
    }

    usuario.emailVerificado = true
    usuario.codigoVerificacion = undefined
    usuario.codigoVerificacionExpira = undefined

    await usuario.save()

    return res.status(200).json({
      mensaje: 'Correo electrónico verificado correctamente'
    })
  } catch (error) {
    console.error('Error al verificar correo:', error.message)

    return res.status(500).json({
      mensaje: 'Error al verificar el correo electrónico'
    })
  }
}

// Iniciar sesión
export const iniciarSesion = async (req, res) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: 'Los datos ingresados no son válidos',
      errores: errores.array()
    })
  }

  try {
    const { email, password } = req.body

    const usuario = await Usuario.findOne({ email })

    // Mensaje genérico para no revelar si el correo existe
    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos'
      })
    }

    const passwordCorrecta = await bcrypt.compare(
      password,
      usuario.password
    )

    if (!passwordCorrecta) {
      return res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos'
      })
    }

    // Comprobar que el correo electrónico esté verificado
    if (!usuario.emailVerificado) {
      return res.status(403).json({
        mensaje: 'Debés verificar tu correo electrónico antes de iniciar sesión'
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET no está configurada')
    }

    const token = jwt.sign(
      {
        id: usuario._id.toString(),
        rol: usuario.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.cookie(COOKIE_NAME, token, obtenerOpcionesCookie())

    return res.status(200).json({
      mensaje: 'Inicio de sesión correcto',
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        avatar: usuario.avatar,
        rol: usuario.rol
      }
    })
  } catch (error) {
    console.error('Error al iniciar sesión:', error.message)

    return res.status(500).json({
      mensaje: 'Error interno al iniciar sesión'
    })
  }
}

// Obtener los datos de la sesión actual
export const obtenerSesion = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id)
      .select('-password')

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      })
    }

    return res.status(200).json({
      usuario
    })
  } catch (error) {
    console.error('Error al consultar la sesión:', error.message)

    return res.status(500).json({
      mensaje: 'Error al consultar la sesión'
    })
  }
}

// Cerrar la sesión actual
export const cerrarSesion = (req, res) => {
  res.clearCookie(COOKIE_NAME, obtenerOpcionesCookie())

  return res.status(200).json({
    mensaje: 'Sesión cerrada correctamente'
  })
}
// Actualizar el perfil del usuario autenticado
export const actualizarPerfil = async (req, res) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({
      mensaje: 'Los datos del perfil no son válidos',
      errores: errores.array()
    })
  }

  try {
    const campos = ['nombre', 'biografia', 'avatar', 'juegosFavoritos']
    const usuario = await Usuario.findById(req.usuario.id)

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' })
    }

    campos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        usuario[campo] = req.body[campo]
      }
    })

    await usuario.save()

    return res.status(200).json({
      mensaje: 'Perfil actualizado correctamente',
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        avatar: usuario.avatar,
        biografia: usuario.biografia,
        juegosFavoritos: usuario.juegosFavoritos,
        rol: usuario.rol
      }
    })
  } catch (error) {
    console.error('Error al actualizar perfil:', error.message)

    return res.status(500).json({
      mensaje: 'No se pudo actualizar el perfil'
    })
  }
}