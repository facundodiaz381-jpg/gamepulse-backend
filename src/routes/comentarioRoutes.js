import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import autenticarUsuario from '../middlewares/autenticarUsuario.js'

import {
  crearComentario,
  obtenerComentarios,
  actualizarComentario,
  eliminarComentario
} from '../controllers/comentarioController.js'

const router = Router()

const validarContenido = [
  body('contenido')
    .trim()
    .notEmpty()
    .withMessage('El comentario no puede estar vacío')
    .isLength({ max: 1000 })
    .withMessage('El comentario no puede superar los 1000 caracteres')
]

const comprobarErrores = (req, res, next) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() })
  }

  next()
}

// Listar comentarios
router.get('/:publicacionId', obtenerComentarios)

// Crear comentario
router.post(
  '/:publicacionId',
  autenticarUsuario,
  validarContenido,
  comprobarErrores,
  crearComentario
)

// Editar comentario
router.put(
  '/:id',
  autenticarUsuario,
  validarContenido,
  comprobarErrores,
  actualizarComentario
)

// Eliminar comentario
router.delete('/:id', autenticarUsuario, eliminarComentario)

export default router
