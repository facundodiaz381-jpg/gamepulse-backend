
import Comentario from '../models/Comentario.js'
import Publicacion from '../models/Publicacion.js'
import { enviarCorreo } from '../services/correo.js'

// Crear comentario y notificar al autor de la publicación
export const crearComentario = async (req, res) => {
  try {
    const { contenido } = req.body
    const { publicacionId } = req.params

    const publicacion = await Publicacion.findById(publicacionId)
      .populate('autor', 'nombre email emailVerificado')

    if (!publicacion) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' })
    }

    const comentario = await Comentario.create({
      contenido,
      autor: req.usuario.id,
      publicacion: publicacionId
    })

    // Notificar al autor si otra persona comentó su publicación
    if (
      publicacion.autor._id.toString() !== req.usuario.id &&
      publicacion.autor.emailVerificado
    ) {
      try {
        await enviarCorreo({
          destinatario: publicacion.autor.email,
          asunto: 'Nuevo comentario en tu publicación - GamePulse AI',
          mensaje: `${publicacion.autor.nombre}, alguien comentó tu publicación "${publicacion.titulo}". Ingresá a GamePulse AI para ver el comentario.`
        })
      } catch (error) {
        console.error('Error al enviar notificación de comentario:', error.message)
      }
    }

    return res.status(201).json({
      mensaje: 'Comentario creado',
      comentario
    })
  } catch (error) {
    console.error('Error al crear comentario:', error.message)
    return res.status(500).json({
      mensaje: 'Error al crear comentario'
    })
  }
}

// Listar comentarios de una publicación
export const obtenerComentarios = async (req, res) => {
  try {
    const pagina = Math.max(1, Number(req.query.pagina) || 1)
    const limite = 10
    const saltar = (pagina - 1) * limite

    const { publicacionId } = req.params

    const [comentarios, total] = await Promise.all([
      Comentario.find({ publicacion: publicacionId })
        .populate('autor', 'nombre avatar')
        .sort({ createdAt: -1 })
        .skip(saltar)
        .limit(limite),
      Comentario.countDocuments({ publicacion: publicacionId })
    ])

    return res.json({
      comentarios,
      pagina,
      totalPaginas: Math.ceil(total / limite),
      total
    })
  } catch (error) {
    console.error('Error al obtener comentarios:', error.message)
    return res.status(500).json({
      mensaje: 'Error al obtener comentarios'
    })
  }
}

// Editar comentario propio
export const actualizarComentario = async (req, res) => {
  try {
    const comentario = await Comentario.findById(req.params.id)

    if (!comentario) {
      return res.status(404).json({ mensaje: 'Comentario no encontrado' })
    }

    if (comentario.autor.toString() !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tenés permiso' })
    }

    comentario.contenido = req.body.contenido
    await comentario.save()

    return res.json({
      mensaje: 'Comentario actualizado',
      comentario
    })
  } catch (error) {
    console.error('Error al actualizar comentario:', error.message)
    return res.status(400).json({
      mensaje: 'Error al actualizar comentario'
    })
  }
}

// Eliminar comentario propio o por moderación
export const eliminarComentario = async (req, res) => {
  try {
    const comentario = await Comentario.findById(req.params.id)

    if (!comentario) {
      return res.status(404).json({ mensaje: 'Comentario no encontrado' })
    }

    const autorizado =
      comentario.autor.toString() === req.usuario.id ||
      ['Admin', 'Moderador'].includes(req.usuario.rol)

    if (!autorizado) {
      return res.status(403).json({ mensaje: 'No tenés permiso' })
    }

    await comentario.deleteOne()

    return res.json({ mensaje: 'Comentario eliminado' })
  } catch (error) {
    console.error('Error al eliminar comentario:', error.message)
    return res.status(400).json({
      mensaje: 'Error al eliminar comentario'
    })
  }
}
