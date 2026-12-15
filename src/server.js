
import express from 'express'
import conectarDB from './config/database.js'

const app = express()
const PORT = 3000

// Permite recibir y procesar datos en formato JSON
app.use(express.json())

// Ruta inicial para comprobar que el servidor funciona
app.get('/', (req, res) => {
  res.json({
    mensaje: 'GamePulse AI API funcionando correctamente'
  })
})

// Conectar a MongoDB antes de iniciar el servidor
const iniciarServidor = async () => {
  try {
    await conectarDB()

    app.listen(PORT, () => {
      console.log(`Servidor iniciado en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Error al iniciar el servidor:', error.message)
    process.exit(1)
  }
}

iniciarServidor()
