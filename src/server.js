import 'dotenv/config'
import authRoutes from './routes/authRoutes.js'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import conectarDB from './config/database.js'
import publicacionRoutes from './routes/publicacionRoutes.js'
import comentarioRoutes from './routes/comentarioRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
const app = express()

const PORT = process.env.PORT || 3000
const FRONTEND_URL = process.env.FRONTEND_URL

// Permite solicitudes desde nuestro frontend
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true
  })
)

// Procesa los datos JSON recibidos
app.use(express.json())

// Permite leer las cookies de las solicitudes
app.use(cookieParser())

// Rutas
app.use('/api/auth', authRoutes)
app.use('/api/publicaciones', publicacionRoutes)
app.use('/api/comentarios', comentarioRoutes)
app.use('/api/admin', adminRoutes)

// Ruta inicial para comprobar el funcionamiento de la API
app.get('/', (req, res) => {
  res.json({
    mensaje: 'GamePulse AI API funcionando correctamente'
  })
})

// Conecta MongoDB antes de iniciar el servidor
const iniciarServidor = async () => {
  try {
    await conectarDB()

    app.listen(PORT, () => {
      console.log(`Servidor iniciado en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message)
    process.exit(1)
  }
}

iniciarServidor()
