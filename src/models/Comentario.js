import mongoose from 'mongoose'

const comentarioSchema = new mongoose.Schema(
  {
    contenido: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    autor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },

    publicacion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Publicacion',
      required: true
    }
  },
  {
    timestamps: true
  }
)

const Comentario = mongoose.model('Comentario', comentarioSchema)

export default Comentario