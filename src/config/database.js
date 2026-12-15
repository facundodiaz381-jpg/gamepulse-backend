
import mongoose from 'mongoose'

// Dirección de nuestra base de datos local
const MONGO_URI = 'mongodb://127.0.0.1:27017/gamepulse'

// Función para conectar el backend con MongoDB
const conectarDB = async () => {
  try {
    await mongoose.connect(MONGO_URI)

    console.log('MongoDB conectado correctamente')
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message)
    process.exit(1)
  }
}

export default conectarDB
