import { createCrudService } from './crudService'
import type { Cargo } from '../types'

export const cargoService = createCrudService<Cargo>('Cargo')