import mongoose from 'mongoose'

const publicacionSchema = new mongoose.Schema(
  {
  
    titulo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    contenido: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    videojuego: {
      type: String,
      required: true,
      trim: true
    },

    categoria: {
      type: String,
      enum: ['Reseña', 'Captura', 'Buscar compañeros'],
      required: true
    },

    imagenes: {
      type: [String],
      default: []
    },

    autor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    }
  
  },
  {
    timestamps: true
  }
)
const Publicacion = mongoose.model('Publicacion', publicacionSchema)

export default Publicacion