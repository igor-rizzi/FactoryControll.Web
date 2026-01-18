import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reembolsoService } from '../services/reembolsoService'
import { colaboradorService } from '../services/colaboradorService'
import { tipoDespesaService } from '../services/tipoDespesaService'
import { type Reembolso, Status, type Colaborador, type TipoDespesa } from '../types'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'

const statusLabels: Record<Status, string> = {
  [Status.PendenteAprovacaoFinanceira]: 'Pendente Aprovação',
  [Status.Aprovado]: 'Aprovado',
  [Status.Rejeitado]: 'Rejeitado',
  [Status.Cancelado]: 'Cancelado',
}

const Reembolsos = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingReembolso, setEditingReembolso] = useState<Reembolso | null>(null)
  const [formData, setFormData] = useState<Partial<Reembolso>>({
    titulo: '',
    descricao: '',
    valor: 0,
    dataDespesa: '',
    comprovanteNomeArquivo: '',
    comprovanteConteudo: [],
    comprovanteContentType: '',
    status: Status.PendenteAprovacaoFinanceira,
    colaboradorId: 0,
    tipoDespesaId: 0,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['reembolsos', page],
    queryFn: () => reembolsoService.listar(page, 10),
  })

  const { data: colaboradores } = useQuery({
    queryKey: ['colaboradores'],
    queryFn: () => colaboradorService.listar(1, 1000),
  })

  const { data: tipoDespesas } = useQuery({
    queryKey: ['tipoDespesas'],
    queryFn: () => tipoDespesaService.listar(1, 1000),
  })

  const createMutation = useMutation({
    mutationFn: reembolsoService.inserir,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reembolsos'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const updateMutation = useMutation({
    mutationFn: reembolsoService.editar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reembolsos'] })
      setIsModalOpen(false)
      resetForm()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: reembolsoService.deletar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reembolsos'] })
    },
  })

  const resetForm = () => {
    setFormData({
      titulo: '',
      descricao: '',
      valor: 0,
      dataDespesa: '',
      comprovanteNomeArquivo: '',
      comprovanteConteudo: [],
      comprovanteContentType: '',
      status: Status.PendenteAprovacaoFinanceira,
      colaboradorId: 0,
      tipoDespesaId: 0,
    })
    setEditingReembolso(null)
  }

  const handleOpenModal = () => {
    resetForm()
    setIsModalOpen(true)
  }

  const handleEdit = (reembolso: Reembolso) => {
    setEditingReembolso(reembolso)
    setFormData({
      ...reembolso,
      dataDespesa: reembolso.dataDespesa.split('T')[0],
    })
    setIsModalOpen(true)
  }

  const handleDelete = (id: number) => {
    if (confirm('Tem certeza que deseja excluir este reembolso?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const arrayBuffer = reader.result as ArrayBuffer
        const bytes = Array.from(new Uint8Array(arrayBuffer))
        setFormData({
          ...formData,
          comprovanteNomeArquivo: file.name,
          comprovanteConteudo: bytes,
          comprovanteContentType: file.type,
        })
      }
      reader.readAsArrayBuffer(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingReembolso) {
      updateMutation.mutate({ ...formData, id: editingReembolso.id } as Reembolso)
    } else {
      createMutation.mutate(formData as Omit<Reembolso, 'id' | 'dataCriacao'>)
    }
  }

  const columns = [
    { key: 'titulo', label: 'Título' },
    { key: 'descricao', label: 'Descrição' },
    {
      key: 'valor',
      label: 'Valor',
      render: (value: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value),
    },
    {
      key: 'dataDespesa',
      label: 'Data Despesa',
      render: (value: string) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: Status) => statusLabels[value],
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Reembolsos</h1>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Novo Reembolso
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
        title={editingReembolso ? 'Editar Reembolso' : 'Novo Reembolso'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Título</label>
            <input
              type="text"
              required
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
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

          <div>
            <label className="block text-sm font-medium text-gray-700">Valor</label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.valor}
              onChange={(e) => setFormData({ ...formData, valor: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Data da Despesa</label>
            <input
              type="date"
              required
              value={formData.dataDespesa}
              onChange={(e) => setFormData({ ...formData, dataDespesa: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Colaborador</label>
            <select
              required
              value={formData.colaboradorId}
              onChange={(e) => setFormData({ ...formData, colaboradorId: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value={0}>Selecione um colaborador</option>
              {colaboradores?.items.map((colaborador) => (
                <option key={colaborador.id} value={colaborador.id}>
                  {colaborador.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tipo de Despesa</label>
            <select
              required
              value={formData.tipoDespesaId}
              onChange={(e) => setFormData({ ...formData, tipoDespesaId: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value={0}>Selecione um tipo de despesa</option>
              {tipoDespesas?.items.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              required
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: Number(e.target.value) as Status })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Comprovante</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {formData.comprovanteNomeArquivo && (
              <p className="mt-1 text-sm text-gray-600">Arquivo: {formData.comprovanteNomeArquivo}</p>
            )}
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

export default Reembolsos