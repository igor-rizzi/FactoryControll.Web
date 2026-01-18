import { createCrudService } from './crudService'
import type { Funcao } from '../types'

export const funcaoService = createCrudService<Funcao>('Funcao')