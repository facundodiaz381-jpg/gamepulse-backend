
import express from 'express'

const app = express()
const PORT = 3000

// Permite recibir y procesar datos
app.use(express.json())

// Ruta inicial para comprobar que el servidor funciona
app.get('/', (req, res) => {
  res.json({
    mensaje: 'GamePulse AI API funcionando correctamente'
  })
})

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`)
})
