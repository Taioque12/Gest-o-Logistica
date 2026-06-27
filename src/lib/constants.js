// Opções de enums e rótulos legíveis usados em formulários e tabelas.

export const ESTADOS_BR = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO',
]

export const DESTINO_TIPOS = [
  { value: 'cliente', label: 'Cliente' },
  { value: 'serraria', label: 'Serraria' },
  { value: 'deposito', label: 'Depósito' },
  { value: 'porto', label: 'Porto' },
  { value: 'outro', label: 'Outro' },
]

export const CAMINHAO_STATUS = [
  { value: 'disponivel', label: 'Disponível', tone: 'green' },
  { value: 'em_rota', label: 'Em rota', tone: 'blue' },
  { value: 'manutencao', label: 'Manutenção', tone: 'yellow' },
  { value: 'inativo', label: 'Inativo', tone: 'gray' },
]

export const MOTORISTA_STATUS = [
  { value: 'ativo', label: 'Ativo', tone: 'green' },
  { value: 'inativo', label: 'Inativo', tone: 'gray' },
  { value: 'ferias', label: 'Férias', tone: 'blue' },
  { value: 'afastado', label: 'Afastado', tone: 'yellow' },
]

export const TECNICO_STATUS = [
  { value: 'ativo', label: 'Ativo', tone: 'green' },
  { value: 'inativo', label: 'Inativo', tone: 'gray' },
]

export const VIAGEM_STATUS = [
  { value: 'agendada', label: 'Agendada', tone: 'gray' },
  { value: 'carregando', label: 'Carregando', tone: 'yellow' },
  { value: 'em_transito', label: 'Em trânsito', tone: 'blue' },
  { value: 'entregue', label: 'Entregue', tone: 'green' },
  { value: 'cancelada', label: 'Cancelada', tone: 'red' },
]

export const OCORRENCIA_TIPOS = [
  { value: 'atraso', label: 'Atraso' },
  { value: 'quebra_mecanica', label: 'Quebra mecânica' },
  { value: 'acidente', label: 'Acidente' },
  { value: 'clima', label: 'Clima' },
  { value: 'outro', label: 'Outro' },
]

export const CNH_CATEGORIAS = ['A', 'B', 'C', 'D', 'E', 'AB', 'AC', 'AD', 'AE']

// Resolve o rótulo legível a partir de uma lista de opções { value, label }.
export function labelFor(options, value) {
  return options.find((o) => o.value === value)?.label ?? value ?? '—'
}

export function toneFor(options, value) {
  return options.find((o) => o.value === value)?.tone ?? 'gray'
}
