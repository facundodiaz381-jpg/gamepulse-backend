import { randomInt, createHash } from 'node:crypto'

export const generarCodigo = () => {
  const codigo = randomInt(100000, 1000000).toString()

  const codigoHash = createHash('sha256')
    .update(codigo)
    .digest('hex')

  const expiracion = new Date(Date.now() + 10 * 60 * 1000)

  return {
    codigo,
    codigoHash,
    expiracion
  }
}

export const compararCodigo = (codigo, codigoHash) => {
  const hashIngresado = createHash('sha256')
    .update(codigo)
    .digest('hex')

  return hashIngresado === codigoHash
}
