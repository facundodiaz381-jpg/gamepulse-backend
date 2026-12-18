import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import autenticarUsuario from '../middlewares/autenticarUsuario.js'

import {
  crearPublicacion,
  obtenerPublicaciones,
  obtenerPublicacion,
  actualizarPublicacion,
  eliminarPublicacion
} from '../controllers/publicacionController.js'

const router = Router()

// Comprobar errores de validación
const validarDatos = (req, res, next) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() })
  }

  next()
}

// Validar datos de una publicación
const validarPublicacion = [
  body('titulo').trim().notEmpty().isLength({ max: 120 }),
  body('contenido').trim().notEmpty().isLength({ max: 3000 }),
  body('videojuego').trim().notEmpty(),
  body('categoria').isIn(['Reseña', 'Captura', 'Buscar compañeros'])
]

// Consultas públicas
router.get('/', obtenerPublicaciones)
router.get('/:id', obtenerPublicacion)

// Crear publicación
router.post(
  '/',
  autenticarUsuario,
  validarPublicacion,
  validarDatos,
  crearPublicacion
)

// Editar publicación
router.put(
  '/:id',
  autenticarUsuario,
  validarPublicacion,
  validarDatos,
  actualizarPublicacion
)

// Eliminar publicación
router.delete('/:id', autenticarUsuario, eliminarPublicacion)

export default router
