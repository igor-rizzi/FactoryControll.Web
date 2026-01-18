import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { funcaoService } from '../services/funcaoService'
import type { Funcao } from '../types'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'

const Funcoes = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingFuncao, setEditingFuncao] = useState<Funcao | null>(null)
  const [formData, setFormData] = useState<Partial<Funcao>>({
    nome: '',
    descricao: '',
  })

  const { data, isLoading } = useQuery({
    queryKey: ['funcoes', page],
    queryFn: () => funcaoService.listar(page, 10),
  })

  const createMutation = useMutation({
    mutationFn: funcaoService.inserir,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const updateMutation = useMutation({
    mutationFn: funcaoService.editar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: funcaoService.deletar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['funcoes'] })
    },
  })

  const resetForm = () => {
    setFormData({
      nome: '',
      descricao: '',
    })
    setEditingFuncao(null)
  }

  const handleOpenModal = () => {
    resetForm()
    setIsModalOpen(true)
  }

  const handleEdit = (funcao: Funcao) => {
    setEditingFuncao(funcao)
    setFormData(funcao)
    setIsModalOpen(true)
  }

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta função?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingFuncao) {
      updateMutation.mutate({ ...formData, id: editingFuncao.id } as Funcao)
    } else {
      createMutation.mutate(formData as Omit<Funcao, 'id'>)
    }
  }

  const columns = [
    { key: 'nome', label: 'Nome' },
    { key: 'descricao', label: 'Descrição' },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Funções</h1>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Nova Função
        </button>
      </div>

      <DataTable
        data={data?.items || []}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />

      {data && data.totalCount > 10 && (
        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-700">
            Página {page} de {Math.ceil(data.totalCount / 10)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= Math.ceil(data.totalCount / 10)}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50"
          >
            Próxima
          </button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          resetForm()
        }}
        title={editingFuncao ? 'Editar Função' : 'Nova Função'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nome</label>
            <input
              type="text"
              required
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Descrição</label>
            <textarea
              required
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false)
                resetForm()
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Funcoes