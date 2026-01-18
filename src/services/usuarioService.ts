import { createCrudService } from './crudService'
import type { Usuario } from '../types'

export const usuarioService = createCrudService<Usuario>('Usuario')