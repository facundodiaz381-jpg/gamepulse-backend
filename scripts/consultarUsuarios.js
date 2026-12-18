import 'dotenv/config'
import mongoose from 'mongoose'
import Usuario from '../src/models/Usuario.js'

try {
  await mongoose.connect(process.env.MONGO_URI)

  const usuarios = await Usuario.find()
    .select('nombre email rol')
    .lean()

  console.log('\nUSUARIOS REGISTRADOS:')
  console.log(JSON.stringify(usuarios, null, 2))
} catch (error) {
  console.error('Error:', error.message)
} finally {
  await mongoose.disconnect()
}
