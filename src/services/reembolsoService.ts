import { createCrudService } from './crudService'
import type { Reembolso } from '../types'

export const reembolsoService = createCrudService<Reembolso>('Reembolso')