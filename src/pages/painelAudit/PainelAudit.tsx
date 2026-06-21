import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShieldCheck,
    LogOut,
    CheckCircle2,
    XCircle,
    Clock,
    RefreshCw,
} from 'lucide-react';
import type { Process, ProcessStatus, AuditorAnalysis } from '../../types/audit';
import { sumCosts, formatProcessId, formatDate } from '../../types/audit';
import { fetchProcesses, auditProcess } from '../../services/auditService';
import PDFUploadZone from '../../components/PDFUploadZone';

const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

function StatusBadge({ status }: { status: ProcessStatus }) {
    if (status === 'aprovado') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Aprovado
            </span>
        );
    }
    if (status === 'reprovado') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                <XCircle className="w-3.5 h-3.5" />
                Reprovado
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
            <Clock className="w-3.5 h-3.5" />
            Pendente
        </span>
    );
}

const getScoreColor = (score?: number) => {
    if (score == null) return "text-gray-400";

    if (score >= 80) return "text-green-600";
    if (score >= 40) return "text-yellow-500";
    return "text-red-500";
};

function CostComparisonCell({ process }: { process: Process }) {
    const pdfData = process.pdf_data;
    const ai = process.ai_analysis;
    const auditor = process.auditor_analysis;

    const total = sumCosts(pdfData.custos_detalhados);
    const score = ai?.score ?? 0;
    const contestacoes = ai?.contestacoes.length ?? 0;
    const auditorContestacoes = auditor?.contestacoes.length ?? 0;
    const scoreColor = score >= 85 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-orange-600';

    return (
        <div className="text-right space-y-1">
            <div className="font-medium text-navy">{formatCurrency(total)}</div>
            <div className="text-[11px] text-gray-500">
                Score IA: <span className={`font-semibold ${scoreColor}`}>{ai ? score : '—'}</span>
            </div>
            <div className="flex items-center justify-end gap-2 text-[11px]">
                <span className="text-gray-400">IA contestações: {ai ? contestacoes : '—'}</span>
                <span className={auditorContestacoes > 0 ? 'text-red-500' : 'text-green-600'}>
                    Aud: {auditor ? auditorContestacoes : '—'}
                </span>
            </div>
        </div>
    );
}

export default function PainelAudit() {
    const navigate = useNavigate();
    const [processes, setProcesses] = useState<Process[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [newIds, setNewIds] = useState<Set<number>>(new Set());
    const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditError, setAuditError] = useState<string | null>(null);

    const loadProcesses = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchProcesses();
            setProcesses(data);
        } catch {
            setError('Não foi possível carregar os processos. Verifique se o backend está rodando em http://localhost:8000.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProcesses();
    }, [loadProcesses]);

    const handleProcessAdded = useCallback((process: Process) => {
        setProcesses(prev => [process, ...prev]);
        setNewIds(prev => new Set([...prev, process.id]));
        setTimeout(() => {
            setNewIds(prev => {
                const next = new Set(prev);
                next.delete(process.id);
                return next;
            });
        }, 6000);
    }, []);

    const openAuditModal = (process: Process) => {
        setAuditError(null);
        setSelectedProcess(process);
    };

    const closeAuditModal = () => {
        setAuditError(null);
        setSelectedProcess(null);
        setAuditLoading(false);
    };

    const handleAuditDecision = async (status: ProcessStatus) => {
        if (!selectedProcess) return;
        setAuditLoading(true);
        setAuditError(null);

        const auditorPayload: AuditorAnalysis = selectedProcess.auditor_analysis ?? { contestacoes: [] };

        try {
            const updated = await auditProcess(selectedProcess.id, {
                status,
                auditor_analysis: auditorPayload,
            });
            setProcesses(prev => prev.map(p => (p.id === updated.id ? updated : p)));
            closeAuditModal();
        } catch {
            setAuditError('Falha ao atualizar o status do processo. Tente novamente.');
        } finally {
            setAuditLoading(false);
        }
    };

    const total = processes.length;
    const pendingProcesses = processes.filter(p => p.status === 'pendente');
    const approvedProcesses = processes.filter(p => p.status === 'aprovado');
    const pendente = pendingProcesses.length;
    const aprovado = approvedProcesses.length;
    const reprovado = processes.filter(p => p.status === 'reprovado').length;

    const economizado = processes
        .filter(p => p.status === 'reprovado')
        .reduce((acc, p) => acc + sumCosts(p.pdf_data.custos_detalhados), 0);

    const renderAuditModal = () => {
        if (!selectedProcess) return null;
        return (
            <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/40 px-4 py-6">
                <div className="w-full max-w-2xl max-h-[calc(100vh-3rem)] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
                    <div className="max-h-[calc(100vh-3.5rem)] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-semibold text-navy">Auditar processo {formatProcessId(selectedProcess.id)}</h3>
                                <p className="text-xs text-gray-500">Verifique o score e as contestações geradas pela IA</p>
                            </div>
                            <button
                                onClick={closeAuditModal}
                                className="text-gray-400 hover:text-gray-700 transition-colors text-sm"
                            >
                                Fechar
                            </button>
                        </div>

                        <div className="px-6 py-5 space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="rounded-2xl bg-gray-50 p-4">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Score AI</div>
                                    <div className="text-3xl font-semibold text-navy">{selectedProcess.ai_analysis?.score ?? '—'}</div>
                                </div>
                                <div className="rounded-2xl bg-gray-50 p-4">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Status atual</div>
                                    <StatusBadge status={selectedProcess.status} />
                                </div>
                            </div>

                            <div className="rounded-2xl bg-white border border-gray-100 p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-navy">Dados extraídos do PDF</h4>
                                        <p className="text-xs text-gray-400">Informações que foram identificadas pelo agente no documento</p>
                                    </div>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Beneficiário</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.beneficiario}</div>
                                    </div>
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Prestador</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.prestador}</div>
                                    </div>
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Médico</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.medico}</div>
                                    </div>
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">Solicitação</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.data_solicitacao}</div>
                                    </div>
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">TUSS</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.tuss}</div>
                                    </div>
                                    <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                        <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-2">CID</div>
                                        <div className="text-sm font-semibold text-navy">{selectedProcess.pdf_data.cid}</div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Custos detalhados</div>
                                    <div className="space-y-2">
                                        {selectedProcess.pdf_data.custos_detalhados.map((item, index) => (
                                            <div key={index} className="rounded-2xl bg-gray-50 p-3 border border-gray-100">
                                                <div className="text-sm font-semibold text-navy">{item.item}</div>
                                                <div className="text-xs text-gray-500">{formatCurrency(item.valor)}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-white border border-gray-100 p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-navy">Contestações da IA</h4>
                                        <p className="text-xs text-gray-400">Itens extraídos pelo modelo que merecem revisão</p>
                                    </div>
                                </div>
                                {!selectedProcess.ai_analysis?.contestacoes.length ? (
                                    <div className="text-sm text-gray-500">Nenhuma contestação registrada.</div>
                                ) : (
                                    <ul className="space-y-3">
                                        {selectedProcess.ai_analysis.contestacoes.map((item, index) => (
                                            <li key={index} className="rounded-2xl bg-gray-50 p-4 border border-gray-100">
                                                <div className="text-sm font-semibold text-navy">{item.item}</div>
                                                <div className="text-xs text-gray-500 mt-1">{item.justificativa}</div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {auditError && (
                                <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                                    {auditError}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-3 border-t border-gray-100 bg-slate-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
                            <button
                                onClick={closeAuditModal}
                                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() => handleAuditDecision('reprovado')}
                                disabled={auditLoading}
                                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 transition-colors disabled:opacity-50"
                            >
                                Negar
                            </button>
                            <button
                                onClick={() => handleAuditDecision('aprovado')}
                                disabled={auditLoading}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50"
                            >
                                Aceitar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-surface">

            {/* Header */}
            <header className="bg-white border-b border-gray-100 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-white" strokeWidth={1.5} />
                        </div>
                        <div>
                            <span className="font-bold text-primary text-xl tracking-tight">AURA</span>
                            <span className="text-gray-300 mx-2">·</span>
                            <span className="text-navy text-sm font-medium">Painel do Auditor</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={loadProcesses}
                            disabled={loading}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-navy hover:bg-gray-50 transition-colors text-sm cursor-pointer disabled:opacity-40"
                            title="Atualizar lista"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-semibold text-navy">Ana Souza</div>
                            <div className="text-xs text-gray-400">Auditora Unimed</div>
                        </div>
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-navy hover:bg-gray-50 transition-colors text-sm cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Sair</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

                {/* Title */}
                <div>
                    <h1 className="text-2xl font-bold text-navy">Processos Cirúrgicos</h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Envie uma guia cirúrgica em PDF para análise automática por IA. O resultado aparece imediatamente na tabela.
                    </p>
                </div>

                {/* Upload zone */}
                <PDFUploadZone onProcessAdded={handleProcessAdded} />

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Total</div>
                        <div className="text-3xl font-bold text-navy">{total}</div>
                        <div className="text-xs text-gray-400 mt-1">processos cadastrados</div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Pendentes</div>
                        <div className="text-3xl font-bold text-yellow-500">{pendente}</div>
                        <div className="text-xs text-gray-400 mt-1">aguardando auditoria</div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Aprovados</div>
                        <div className="text-3xl font-bold text-green-600">{aprovado}</div>
                        <div className="text-xs text-gray-400 mt-1">
                            {total > 0 ? Math.round((aprovado / total) * 100) : 0}% do total
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                        <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Reprovados</div>
                        <div className="text-3xl font-bold text-red-500">{reprovado}</div>
                        <div className="text-xs text-gray-400 mt-1">requerem revisão</div>
                    </div>
                </div>

                {/* Pending processes top table */}
                <div className="bg-white rounded-2xl border border-yellow-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-yellow-100 flex items-center justify-between bg-yellow-50">
                        <h2 className="text-sm font-semibold text-yellow-700">Pendentes</h2>
                        <span className="text-xs text-yellow-600">{pendente} processos</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Processo</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Beneficiário</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Procedimento</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Score IA</th>
                                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {pendingProcesses.map(process => (
                                    <tr key={process.id} className="hover:bg-gray-50/80">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-semibold text-navy">{formatProcessId(process.id)}</div>
                                            <div className="text-xs text-gray-400 mt-0.5">{formatDate(process.created_at)}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-navy">{process.pdf_data.beneficiario}</div>
                                            <div className="text-xs text-gray-400 mt-0.5">{process.pdf_data.prestador}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-xs text-gray-500">TUSS {process.pdf_data.tuss}</div>
                                            <div className="text-xs text-gray-500">CID {process.pdf_data.cid}</div>
                                        </td>
                                        <td
                                            className={`px-4 py-4 text-left text-sm font-semibold ${getScoreColor(
                                                process.ai_analysis?.score
                                            )}`}
                                        >
                                            {process.ai_analysis?.score ?? "—"}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <button
                                                onClick={() => openAuditModal(process)}
                                                className="px-3 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors"
                                            >
                                                Auditar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Bottom filtered tables */}
                <div className="">
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-navy">Aprovados</h2>
                            <span className="text-xs text-gray-400">{aprovado} registros</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Processo</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Beneficiário</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Procedimento</th>
                                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {approvedProcesses.map(process => (
                                        <tr key={process.id} className="hover:bg-gray-50/80">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-semibold text-navy">{formatProcessId(process.id)}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">{formatDate(process.created_at)}</div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="font-medium text-navy">{process.pdf_data.beneficiario}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">{process.pdf_data.prestador}</div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="text-xs text-gray-500">TUSS {process.pdf_data.tuss}</div>
                                                <div className="text-xs text-gray-500">CID {process.pdf_data.cid}</div>
                                            </td>
                                            <td className="px-4 py-4 text-center">
                                                <StatusBadge status={process.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Economia com reprovados</div>
                    <div className="text-3xl font-bold text-navy">{formatCurrency(economizado)}</div>
                    <div className="text-xs text-gray-400 mt-1">Total não faturado em procedimentos reprovados</div>
                </div>


                {renderAuditModal()}
            </main>
        </div>
    );
}
