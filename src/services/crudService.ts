import api from '../config/api'
import type { PaginatedResponse, ApiResponse } from '../types'

export const createCrudService = <T extends { id: number }>(endpoint: string) => {
  return {
    listar: async (page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<T>> => {
      const response = await api.get<PaginatedResponse<T>>(`/api/${endpoint}/listar`, {
        params: { page, pageSize },
      })
      return response.data
    },

    obterPorId: async (id: number): Promise<T> => {
      const response = await api.get<T>(`/api/${endpoint}/editar/${id}`)
      return response.data
    },

    inserir: async (model: Omit<T, 'id'>): Promise<ApiResponse<T>> => {
      const response = await api.post<ApiResponse<T>>(`/api/${endpoint}/inserir`, model)
      return response.data
    },

    editar: async (model: T): Promise<T> => {
      const response = await api.post<T>(`/api/${endpoint}/editar`, model)
      return response.data
    },

    deletar: async (id: number): Promise<{ success: boolean; message?: string }> => {
      const response = await api.post<{ success: boolean; message?: string }>(
        `/api/${endpoint}/deletar`,
        null,
        {
          params: { key: id },
        }
      )
      return response.data
    },
  }
}