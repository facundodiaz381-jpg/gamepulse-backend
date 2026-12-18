import { Router } from 'express'
import { body, param, validationResult } from 'express-validator'
import autenticarUsuario from '../middlewares/autenticarUsuario.js'
import autorizarRoles from '../middlewares/autorizarRoles.js'
import { actualizarRolUsuario } from '../controllers/adminController.js'

const router = Router()

const validarSolicitud = (req, res, next) => {
  const errores = validationResult(req)

  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() })
  }

  next()
}

router.patch(
  '/usuarios/:id/rol',
  autenticarUsuario,
  autorizarRoles('Admin'),
  param('id').isMongoId().withMessage('ID de usuario inválido'),
  body('rol')
    .isIn(['Usuario', 'Moderador', 'Admin'])
    .withMessage('Rol no válido'),
  validarSolicitud,
  actualizarRolUsuario
)

export default router
