export type UnidadeCategoria = 'OPERACIONAL' | 'ADMINISTRATIVA' | 'NAO_VEICULAR' | 'SAO';

export interface UnidadeRecord {
  id: string;
  nome: string;
  categoria: UnidadeCategoria;
  materiais: boolean;
  viatura: boolean;
  aguaBomba?: boolean;
  ativo: boolean;
  oculto: boolean;
  ordem: number;
  origem?: string;
  criado_em?: string;
  atualizado_em?: string;
}

export interface MilitarRecord {
  id: string;
  nome: string;
  ativo: 'SIM' | 'NAO' | 'OCULTO';
  posicao: number;
  atualizado_em?: string;
}

export interface AlaRecord {
  id: string;
  nome: string;
  ativo: 'SIM' | 'NAO' | 'OCULTO';
}

export interface MaterialItem {
  id: string;
  tipo?: string;
  grupo: string;
  nome: string;
  quantidade: number | null;
  marca?: string;
  modelo?: string;
  tamanho?: string;
  patrimonio?: string;
  tipoControle?: string;
  revisao?: string;
  nomeRevisto?: boolean;
  ativo?: string | boolean;
  oculto?: boolean;
  conjuntoId?: string;
  ehConjunto?: boolean;
  componentesConjunto?: string[];
  distribuicaoTamanhos?: string[];
  medidaPendente?: boolean;
  observacaoOficial?: string;
  condicao?: string;
  origem?: string;
  descricaoOriginal?: string;
  alertaImportacao?: string;
  fotoOficialId?: string;
  ordem?: number;
}

export interface ViaturaCheckItem {
  id: string;
  nome: string;
  observacaoOficial?: string;
}

export interface VersaoMapaRecord {
  id: string;
  unidade: string;
  numero: number;
  criado_em: string;
  autor: string;
  referencia_id?: string;
  itens: MaterialItem[] | ViaturaCheckItem[];
  extras_grupos?: string[];
}

export interface FotoRef {
  id: string;
  nome?: string;
  origem: 'LEGADO_NAO_MIGRADO' | 'NOVO_UPLOAD';
}

export interface RecebimentoRecord {
  id: string;
  chave_envio: string;
  unidade: string;
  versao_id?: string;
  militar_id: string;
  militar_nome: string;
  ala_id: string;
  ala_nome: string;
  criado_em: string;
  dia_brt: string;
  status: 'PROCESSANDO' | 'ENVIADO';
  hodometro?: number;
}

export type ManutencaoItemKey = 'OLEO' | 'ARREFECIMENTO' | 'BATERIA';

export interface ManutencaoItemConfig {
  ultima_data?: string;
  ultimo_km?: number | null;
  limite_km?: number | null;
  limite_dias?: number | null;
  aviso_antes_km?: number | null;
  aviso_antes_dias?: number | null;
  observacao?: string;
}

export interface ViaturaManutencaoRecord {
  unidade: string;
  ultimo_hodometro?: number | null;
  ultimo_hodometro_em?: string;
  ultimo_hodometro_por?: string;
  itens: Record<ManutencaoItemKey, ManutencaoItemConfig>;
  atualizado_em: string;
  atualizado_por?: string;
}

export interface AlteracaoMaterialRecord {
  id: string;
  recebimento_id: string;
  unidade: string;
  unidade_atual: string;
  item_id: string;
  tipo: 'QUANTIDADE' | 'CONDICAO';
  quantidade_encontrada: string;
  descricao_original: string;
  origem_ala: string;
  criado_em: string;
  status: 'PENDENTE' | 'APROVADA' | 'REJEITADA' | 'RESOLVIDA';
  descricao_aprovada?: string;
  analisado_em?: string;
  versao_aprovada?: string;
  ultima_verificacao_em?: string;
  ultimo_resultado?: 'IGUAL' | 'MUDOU' | 'RESOLVIDA';
  ultima_quantidade?: string;
  ultima_observacao?: string;
  verificacoes_count?: number;
  fotos?: FotoRef[];
}

export interface VerificacaoMaterialRecord {
  id: string;
  recebimento_id: string;
  alteracao_id: string;
  resultado: 'IGUAL' | 'MUDOU' | 'RESOLVIDA';
  quantidade_encontrada?: string;
  observacao?: string;
  criado_em: string;
  fotos?: FotoRef[];
}

export interface AnexoRecord {
  id: string;
  referencia_id: string;
  drive_file_id?: string;
  nome?: string;
  criado_em: string;
  origem: 'LEGADO_NAO_MIGRADO' | 'NOVO_UPLOAD';
  data_url?: string;
}

export interface ViaturaRespostaRecord {
  id: string;
  recebimento_id: string;
  unidade: string;
  item_id: string;
  resultado: 'ALTERACAO' | 'NAO_VERIFICADO';
  observacao?: string;
  criado_em: string;
}

export interface ViaturaOcorrenciaRecord {
  id: string;
  recebimento_id: string;
  unidade: string;
  item_id: string;
  descricao_original: string;
  criado_em: string;
  status: 'ABERTA' | 'APROVADA' | 'REJEITADA' | 'RESOLVIDA';
  fechado_em?: string;
  fechado_por?: string;
  justificativa_fechamento?: string;
  ultima_confirmacao_em?: string;
  ultima_confirmacao_resultado?: 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA';
  ultima_confirmacao_obs?: string;
  acompanhamentos_count?: number;
  fotos?: FotoRef[];
}

export interface ViaturaAcompRecord {
  id: string;
  recebimento_id: string;
  ocorrencia_id: string;
  resultado: 'PERMANECE' | 'MUDOU' | 'SOLUCAO_INFORMADA';
  observacao?: string;
  criado_em: string;
  fotos?: FotoRef[];
}

export interface GeralRecord {
  id: string;
  unidade: string;
  modalidade: 'MATERIAIS' | 'VIATURA';
  recebimento_id: string;
  criado_em: string;
  militar_id: string;
  militar_nome: string;
  ala_id: string;
  ala_nome: string;
  texto_atual: string;
  status: 'PENDENTE' | 'APROVADA' | 'REJEITADA' | 'RESOLVIDA' | 'ENCERRADA';
  atualizado_em: string;
  fechado_em?: string;
  decisao?: string;
  versao_aprovada?: string;
}

export interface GeralHistRecord {
  id: string;
  ocorrencia_id: string;
  recebimento_id: string;
  acao: string;
  texto_anterior?: string;
  texto_novo?: string;
  militar_id?: string;
  militar_nome?: string;
  ala_id?: string;
  ala_nome?: string;
  criado_em: string;
}

export interface AcautelamentoRecord {
  id: string;
  chave: string;
  unidade: string;
  item_id: string;
  descricao: string;
  militar_id: string;
  militar_nome: string;
  ala_id: string;
  ala_nome: string;
  criado_em: string;
  status: 'ATIVO' | 'DEVOLVIDO';
  devolvido_em?: string;
  devolvido_por?: string;
}

export interface LacreRecord {
  id: string;
  unidade: string;
  conjunto_id: string;
  numero: string;
  militar_id: string;
  militar_nome: string;
  criado_em: string;
  status: 'ATIVO' | 'SUBSTITUIDO' | 'REMOVIDO';
  substituido_em?: string;
}

export interface SituacaoUnidadeRecord {
  unidade: string;
  situacao: 'OPERACAO' | 'INDISPONIVEL';
  motivo?: string;
  atualizado_em: string;
}

export interface LoteMovRecord {
  id: string;
  chave: string;
  origem: string;
  destino: string;
  ids: string[];
  militar_id: string;
  militar_nome: string;
  ala_id: string;
  ala_nome: string;
  motivo: string;
  criado_em: string;
  status: 'CONCLUIDA';
}

export interface ItemMovRecord {
  id: string;
  lote_id: string;
  item_id: string;
  unidade_mapa: string;
  origem: string;
  destino: string;
  nome: string;
  grupo_original: string;
  quantidade: string;
  criado_em: string;
}

export interface HistSituacaoRecord {
  id: string;
  chave: string;
  unidade: string;
  situacao_anterior: string;
  situacao_nova: 'OPERACAO' | 'INDISPONIVEL';
  motivo?: string;
  militar_id: string;
  militar_nome: string;
  ala_id: string;
  ala_nome: string;
  criado_em: string;
  status: 'CONCLUIDA';
}

export interface DocumentoLinkRecord {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  tipo?: 'PDF_NUVEM' | 'PDF_LOCAL' | 'LINK_EXTERNO';
  url?: string;
  asset_path?: string;
  drive_file_id?: string;
  ativo: 'SIM' | 'NAO';
  criado_em: string;
  atualizado_em: string;
  temArquivo?: boolean;
  builtin?: boolean;
}

export interface FotoOficialRecord {
  id: string;
  unidade: string;
  item_id: string;
  drive_file_id?: string;
  data_url?: string;
  nome: string;
  criado_em: string;
  origem_anexo_id?: string;
}

export interface LimpezaRecord {
  id: string;
  tipo: string;
  anexo_id?: string;
  drive_file_id?: string;
  momento: string;
  status: string;
  observacao?: string;
}

export interface AuditoriaRecord {
  id: string;
  evento: string;
  entidade: string;
  entidade_id: string;
  responsavel: string;
  momento: string;
  detalhes: Record<string, unknown>;
}

export interface PublicOptionsCache {
  unidades: UnidadeRecord[];
  militares: { id: string; nome: string }[];
  alas: { id: string; nome: string }[];
  p058Enabled: boolean;
  p058Oculto?: boolean;
  p057Marco: string;
  updatedAt: string;
}

export interface AdminDirectoryEntry {
  email: string;
  nome: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  active: boolean;
  created_at: string;
  created_by: string;
}

export interface MigrationStatus {
  completed: boolean;
  source_sha256: string;
  total_records: number;
  total_sheets: number;
  imported_at: string;
  imported_by: string;
}

export interface TransferenciaRecord {
  id: string;
  chave: string;
  origem: string;
  destino: string;
  origem_antes: string;
  destino_antes: string;
  origem_depois: string;
  destino_depois: string;
  status: 'CONCLUIDA';
  itens: {
    ids: string[];
    pendencias: string[];
    gruposDestino: { id: string; grupoDestino: string }[];
  };
  criado_em: string;
  concluido_em: string;
}

