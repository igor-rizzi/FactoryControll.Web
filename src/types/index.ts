// Authentication
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  expiration: string
}

// Base Model
export interface IModel {
  id: number
}

// Colaborador
export interface Colaborador extends IModel {
  nome: string
  email: string
  telefone: string
  cpf: string
  cargoId: number
  funcaoId: number
  dataNascimento: string
  dataAdmissao: string
  dataDemissao?: string
}

// Reembolso
export enum Status {
  PendenteAprovacaoFinanceira = 0,
  Aprovado = 1,
  Rejeitado = 2,
  Cancelado = 3,
}

export interface Reembolso extends IModel {
  titulo: string
  descricao: string
  valor: number
  dataDespesa: string
  comprovanteNomeArquivo: string
  comprovanteConteudo: number[]
  comprovanteContentType: string
  status: Status
  dataCriacao: string
  colaboradorId: number
  tipoDespesaId: number
}

// Usuario
export enum TipoUsuario {
  Colaborador = 0,
  Administrador = 1,
}

export interface Usuario extends IModel {
  nome: string
  email: string
  senha: string
  tipoUsuario: TipoUsuario
}

// Cargo
export interface Cargo extends IModel {
  nome: string
  descricao: string
}

// Funcao
export interface Funcao extends IModel {
  nome: string
  descricao: string
}

// TipoDespesa
export interface TipoDespesa extends IModel {
  nome: string
  descricao: string
}

// API Responses
export interface PaginatedResponse<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface ApiResponse<T> {
  sucesso?: boolean
  dados?: T
  success?: boolean
  message?: string
}