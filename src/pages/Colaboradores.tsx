import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { colaboradorService } from '../services/colaboradorService'
import { cargoService } from '../services/cargoService'
import { funcaoService } from '../services/funcaoService'
import type { Colaborador, Cargo, Funcao } from '../types'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'

const Colaboradores = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingColaborador, setEditingColaborador] = useState<Colaborador | null>(null)
  const [formData, setFormData] = useState<Partial<Colaborador>>({
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    cargoId: 0,
    funcaoId: 0,
    dataNascimento: '',
    dataAdmissao: '',
    dataDemissao: undefined,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['colaboradores', page],
    queryFn: () => colaboradorService.listar(page, 10),
  })

  const { data: cargos } = useQuery({
    queryKey: ['cargos'],
    queryFn: () => cargoService.listar(1, 1000),
  })

  const { data: funcoes } = useQuery({
    queryKey: ['funcoes'],
    queryFn: () => funcaoService.listar(1, 1000),
  })

  const createMutation = useMutation({
    mutationFn: colaboradorService.inserir,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const updateMutation = useMutation({
    mutationFn: colaboradorService.editar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: colaboradorService.deletar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
    },
  })

  const resetForm = () => {
    setFormData({
      nome: '',
      email: '',
      telefone: '',
      cpf: '',
      cargoId: 0,
      funcaoId: 0,
      dataNascimento: '',
      dataAdmissao: '',
      dataDemissao: undefined,
    })
    setEditingColaborador(null)
  }

  const handleOpenModal = () => {
    resetForm()
    setIsModalOpen(true)
  }

  const handleEdit = (colaborador: Colaborador) => {
    setEditingColaborador(colaborador)
    setFormData({
      ...colaborador,
      dataNascimento: colaborador.dataNascimento.split('T')[0],
      dataAdmissao: colaborador.dataAdmissao.split('T')[0],
      dataDemissao: colaborador.dataDemissao?.split('T')[0],
    })
    setIsModalOpen(true)
  }

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja excluir este colaborador?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingColaborador) {
      updateMutation.mutate({ ...formData, id: editingColaborador.id } as Colaborador)
    } else {
      createMutation.mutate(formData as Omit<Colaborador, 'id'>)
    }
  }

  const columns = [
    { key: 'nome', label: 'Nome' },
    { key: 'email', label: 'Email' },
    { key: 'telefone', label: 'Telefone' },
    { key: 'cpf', label: 'CPF' },
    {
      key: 'dataAdmissao',
      label: 'Data Admissão',
      render: (value: string) => new Date(value).toLocaleDateString('pt-BR'),
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Colaboradores</h1>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Novo Colaborador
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
        title={editingColaborador ? 'Editar Colaborador' : 'Novo Colaborador'}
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
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Telefone</label>
            <input
              type="text"
              required
              value={formData.telefone}
              onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">CPF</label>
            <input
              type="text"
              required
              value={formData.cpf}
              onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Cargo</label>
            <select
              required
              value={formData.cargoId}
              onChange={(e) => setFormData({ ...formData, cargoId: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value={0}>Selecione um cargo</option>
              {cargos?.items.map((cargo) => (
                <option key={cargo.id} value={cargo.id}>
                  {cargo.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Função</label>
            <select
              required
              value={formData.funcaoId}
              onChange={(e) => setFormData({ ...formData, funcaoId: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value={0}>Selecione uma função</option>
              {funcoes?.items.map((funcao) => (
                <option key={funcao.id} value={funcao.id}>
                  {funcao.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Data de Nascimento</label>
            <input
              type="date"
              required
              value={formData.dataNascimento}
              onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Data de Admissão</label>
            <input
              type="date"
              required
              value={formData.dataAdmissao}
              onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Data de Demissão</label>
            <input
              type="date"
              value={formData.dataDemissao || ''}
              onChange={(e) =>
                setFormData({ ...formData, dataDemissao: e.target.value || undefined })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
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
              {createMutation.isPending || updateMutation.isPending
                ? 'Salvando...'
                : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Colaboradores