import { createCrudService } from './crudService'
import type { TipoDespesa } from '../types'

export const tipoDespesaService = createCrudService<TipoDespesa>('TipoDespesa')