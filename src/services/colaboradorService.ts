import { createCrudService } from './crudService'
import type { Colaborador } from '../types'

export const colaboradorService = createCrudService<Colaborador>('Colaborador')