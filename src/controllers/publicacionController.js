import Publicacion from '../models/Publicacion.js'

// Crear publicación
export const crearPublicacion = async (req, res) => {
  try {
    const publicacion = await Publicacion.create({
      ...req.body,
      autor: req.usuario.id
    })

    res.status(201).json({ mensaje: 'Publicación creada', publicacion })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear publicación' })
  }
}

// Listar publicaciones
export const obtenerPublicaciones = async (req, res) => {
  try {
    const publicaciones = await Publicacion.find()
      .populate('autor', 'nombre avatar')
      .sort({ createdAt: -1 })

    res.json({ publicaciones })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener publicaciones' })
  }
}

// Obtener una publicación
export const obtenerPublicacion = async (req, res) => {
  try {
    const publicacion = await Publicacion.findById(req.params.id)
      .populate('autor', 'nombre avatar')

    if (!publicacion) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' })
    }

    res.json({ publicacion })
  } catch (error) {
    res.status(400).json({ mensaje: 'ID de publicación inválido' })
  }
}

// Editar publicación
export const actualizarPublicacion = async (req, res) => {
  try {
    const publicacion = await Publicacion.findById(req.params.id)

    if (!publicacion) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' })
    }

    const autorizado =
      publicacion.autor.toString() === req.usuario.id ||
      ['Admin', 'Moderador'].includes(req.usuario.rol)

    if (!autorizado) {
      return res.status(403).json({ mensaje: 'No tenés permiso' })
    }

    const { titulo, contenido, videojuego, categoria, imagenes } = req.body

    Object.assign(publicacion, {
      titulo, contenido, videojuego, categoria, imagenes
    })

    await publicacion.save()

    res.json({ mensaje: 'Publicación actualizada', publicacion })
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al actualizar publicación' })
  }
}

// Eliminar publicación
export const eliminarPublicacion = async (req, res) => {
  try {
    const publicacion = await Publicacion.findById(req.params.id)

    if (!publicacion) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' })
    }

    const autorizado =
      publicacion.autor.toString() === req.usuario.id ||
      ['Admin', 'Moderador'].includes(req.usuario.rol)

    if (!autorizado) {
      return res.status(403).json({ mensaje: 'No tenés permiso' })
    }

    await publicacion.deleteOne()

    res.json({ mensaje: 'Publicación eliminada' })
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al eliminar publicación' })
  }
}
