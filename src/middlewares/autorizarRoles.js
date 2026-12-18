const autorizarRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensaje: 'Debés iniciar sesión para acceder a este recurso'
      })
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tenés permisos para realizar esta acción'
      })
    }

    next()
  }
}

export default autorizarRoles
