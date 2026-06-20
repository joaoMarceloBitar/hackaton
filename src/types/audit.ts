export type ProcessStatus = 'pendente' | 'aprovado' | 'reprovado';

export interface CustoDetalhado {
  item: string;
  valor: number;
}

/** Data extracted from the PDF by the AI */
export interface PdfData {
  beneficiario: string;
  prestador: string;
  medico: string;
  data_solicitacao: string;
  tuss: string;
  cid: string;
  custos_detalhados: CustoDetalhado[];
}

export interface Contestacao {
  item: string;
  justificativa: string;
}

/** AI audit result: risk score + list of contestations */
export interface AiAnalysis {
  score: number;
  contestacoes: Contestacao[];
}

/** Auditor's contestations after human review */
export interface AuditorAnalysis {
  contestacoes: Contestacao[];
}

/** Matches the backend ProcessResponse schema exactly */
export interface Process {
  id: number;
  created_at: string;
  status: ProcessStatus;
  pdf_data: PdfData;
  ai_analysis: AiAnalysis | null;
  auditor_analysis: AuditorAnalysis | null;
}

/** Total cost from a cost breakdown list */
export const sumCosts = (costs: CustoDetalhado[]): number =>
  costs.reduce((acc, c) => acc + c.valor, 0);

/** Format process id as '#0042' */
export const formatProcessId = (id: number): string =>
  `#${String(id).padStart(4, '0')}`;

/** Format ISO date string to 'DD/MM/YYYY' */
export const formatDate = (iso: string): string => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

/** Score risk classification */
export type RiskLevel = 'baixo' | 'moderado' | 'elevado' | 'critico';

export const scoreRisk = (score: number): RiskLevel => {
  if (score >= 85) return 'baixo';
  if (score >= 60) return 'moderado';
  if (score >= 40) return 'elevado';
  return 'critico';
};
