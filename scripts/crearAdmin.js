import 'dotenv/config'
import mongoose from 'mongoose'
import Usuario from '../src/models/Usuario.js'

const usuarioId = '6b252f758488748c91889c47'

try {
  await mongoose.connect(process.env.MONGO_URI)

  const administradores = await Usuario.countDocuments({ rol: 'Admin' })

  if (administradores > 0) {
    console.log('Ya existe un administrador. Operación cancelada.')
  } else {
    const usuario = await Usuario.findById(usuarioId)

    if (!usuario) {
      console.log('Usuario no encontrado.')
    } else {
      usuario.rol = 'Admin'
      await usuario.save()

      console.log('Administrador creado correctamente:')
      console.log({
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      })
    }
  }
} catch (error) {
  console.error('Error:', error.message)
} finally {
  await mongoose.disconnect()
}
