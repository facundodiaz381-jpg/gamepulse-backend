import Usuario from '../models/Usuario.js'

// Cambiar el rol de un usuario
export const actualizarRolUsuario = async (req, res) => {
  try {
    const { id } = req.params
    const { rol } = req.body

    if (id === req.usuario.id && rol !== 'Admin') {
      return res.status(400).json({
        mensaje: 'No podés quitarte tu propio rol de administrador'
      })
    }

    const usuario = await Usuario.findById(id)

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      })
    }

    // Evitar quedarse sin administradores
    if (usuario.rol === 'Admin' && rol !== 'Admin') {
      const administradores = await Usuario.countDocuments({ rol: 'Admin' })

      if (administradores <= 1) {
        return res.status(409).json({
          mensaje: 'Debe existir al menos un administrador'
        })
      }
    }

    usuario.rol = rol
    await usuario.save()

    return res.json({
      mensaje: 'Rol actualizado correctamente',
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    })
  } catch (error) {
    console.error('Error al actualizar rol:', error.message)

    return res.status(500).json({
      mensaje: 'Error al actualizar el rol'
    })
  }
}
