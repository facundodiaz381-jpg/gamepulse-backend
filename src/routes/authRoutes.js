import { Router } from 'express'
import { body } from 'express-validator'
import {
  registrarUsuario,
  verificarEmail,
  iniciarSesion,
  obtenerSesion,
  cerrarSesion
} from '../controllers/authController.js'
import autenticarUsuario from '../middlewares/autenticarUsuario.js'

const router = Router()

// Validaciones del registro
const validarRegistro = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ max: 60 })
    .withMessage('El nombre no puede superar los 60 caracteres'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un correo electrónico válido')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
]

// Validaciones del inicio de sesión
const validarInicioSesion = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un correo electrónico válido')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
]
// Validaciones de la verificación de correo
const validarVerificacion = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un correo electrónico válido')
    .normalizeEmail(),

  body('codigo')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('El código debe tener 6 dígitos')
]
// Rutas públicas
router.post('/register', validarRegistro, registrarUsuario)
router.post('/login', validarInicioSesion, iniciarSesion)
// Verificar el correo electrónico
router.post('/verificar-email', validarVerificacion, verificarEmail)
// Rutas privadas
router.get('/me', autenticarUsuario, obtenerSesion)
router.post('/logout', cerrarSesion)

export default router

