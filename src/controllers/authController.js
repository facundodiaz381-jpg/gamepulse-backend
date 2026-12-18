
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { validationResult } from 'express-validator'
import Usuario from '../models/Usuario.js'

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

    const usuarioExistente = await Usuario.findOne({ email })

    if (usuarioExistente) {
      return res.status(409).json({
        mensaje: 'Este correo electrónico ya está registrado'
      })
    }

    const passwordEncriptada = await bcrypt.hash(password, 12)

    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password: passwordEncriptada
    })

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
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
      mensaje: 'Error interno al registrar el usuario'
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

// Cerrar sesión
export const cerrarSesion = (req, res) => {
  res.clearCookie(COOKIE_NAME, obtenerOpcionesCookie())

  return res.status(200).json({
    mensaje: 'Sesión cerrada correctamente'
  })
}
