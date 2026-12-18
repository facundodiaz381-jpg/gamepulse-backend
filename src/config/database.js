
import mongoose from 'mongoose'

// Conecta el backend con la base de datos configurada en .env
const conectarDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI

    if (!MONGO_URI) {
      throw new Error('La variable MONGO_URI no está configurada')
    }

    await mongoose.connect(MONGO_URI)

    console.log('MongoDB conectado correctamente')
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message)
    throw error
  }
}

export default conectarDB
