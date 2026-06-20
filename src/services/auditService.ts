import axios from 'axios';
import type { Process, ProcessStatus, AuditorAnalysis } from '../types/audit';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://ungeometrical-consuela-unrevocably.ngrok-free.dev',
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

/** List all surgical processes */
export async function fetchProcesses(): Promise<Process[]> {
  const { data } = await api.get<Process[]>('/api/processes');
  return data;
}

/** Upload a PDF for AI-powered audit analysis */
export async function uploadAuditPDF(file: File): Promise<Process> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Process>('/api/process/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** Update audit decision for a process */
export async function auditProcess(
  processId: number,
  updateData: { status: ProcessStatus; auditor_analysis: AuditorAnalysis },
): Promise<Process> {
  const { data } = await api.put<Process>(`/api/process/${processId}/audit`, updateData);
  return data;
}
