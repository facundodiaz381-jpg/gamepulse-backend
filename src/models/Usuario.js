import mongoose from 'mongoose'

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8
    },

    avatar: {
      type: String,
      default: ''
    },

    biografia: {
      type: String,
      default: '',
      maxlength: 300
    },

    juegosFavoritos: {
      type: [String],
      default: []
    },

    rol: {
      type: String,
      enum: ['Usuario', 'Moderador', 'Admin'],
      default: 'Usuario'
    },

    emailVerificado: {
      type: Boolean,
      default: false
    },
        codigoVerificacion: {
      type: String,
      select: false
    },

    codigoVerificacionExpira: {
      type: Date,
      select: false
    }
  },
  {
    timestamps: true
  }
)

const Usuario = mongoose.model('Usuario', usuarioSchema)

export default Usuario
