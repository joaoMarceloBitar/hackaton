import { useState, useRef, useCallback } from 'react';
import { FileText, Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadAuditPDF } from '../services/auditService';
import type { Process } from '../types/audit';

interface PDFUploadZoneProps {
  onProcessAdded: (process: Process) => void;
}

type ZoneState = 'idle' | 'dragging' | 'uploading' | 'success' | 'error';

export default function PDFUploadZone({ onProcessAdded }: PDFUploadZoneProps) {
  const [zoneState, setZoneState] = useState<ZoneState>('idle');
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const processFile = useCallback(
    async (file: File) => {
      if (file.type !== 'application/pdf') {
        setErrorMsg('Formato inválido. Envie apenas arquivos PDF.');
        setZoneState('error');
        return;
      }

      setFileName(file.name);
      setZoneState('uploading');
      setErrorMsg(null);

      try {
        const result = await uploadAuditPDF(file);
        onProcessAdded(result);
        setZoneState('success');
        toast.success(`Processo #${String(result.id).padStart(4, '0')} adicionado!`, { duration: 4000 });
        setTimeout(() => {
          setZoneState('idle');
          setFileName(null);
        }, 3000);
      } catch {
        setErrorMsg('Falha ao enviar o PDF para análise. Verifique se o backend está rodando.');
        setZoneState('error');
        toast.error('Erro ao processar o arquivo.');
      }
    },
    [onProcessAdded],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0;
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
      else setZoneState('idle');
    },
    [processFile],
  );

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (dragCounter.current === 1) setZoneState('dragging');
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) setZoneState('idle');
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      e.target.value = '';
    },
    [processFile],
  );

  const handleZoneClick = () => {
    if (zoneState === 'idle' || zoneState === 'error') {
      setZoneState('idle');
      setErrorMsg(null);
      inputRef.current?.click();
    }
  };

  const containerStyles: Record<ZoneState, string> = {
    idle: 'border-gray-200 bg-white hover:border-primary hover:bg-primary-light/40 cursor-pointer',
    dragging: 'border-primary bg-primary-light/60 scale-[1.005]',
    uploading: 'border-primary/30 bg-primary-light/20 cursor-not-allowed',
    success: 'border-green-400 bg-green-50',
    error: 'border-red-300 bg-red-50 cursor-pointer',
  };

  return (
    <div
      onDrop={onDrop}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onClick={handleZoneClick}
      className={`relative border-2 border-dashed rounded-2xl px-8 py-7 transition-all duration-200 select-none ${containerStyles[zoneState]}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={onInputChange}
        className="hidden"
      />

      <div className="flex items-center gap-6">
        <div className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
          zoneState === 'idle'      ? 'bg-primary-light text-primary'  :
          zoneState === 'dragging'  ? 'bg-primary/20 text-primary'     :
          zoneState === 'uploading' ? 'bg-primary/10 text-primary'     :
          zoneState === 'success'   ? 'bg-green-100 text-green-600'    :
                                      'bg-red-100 text-red-500'
        }`}>
          {zoneState === 'idle'      && <FileText  className="w-7 h-7" />}
          {zoneState === 'dragging'  && <Upload    className="w-7 h-7" />}
          {zoneState === 'uploading' && <Loader2   className="w-7 h-7 animate-spin" />}
          {zoneState === 'success'   && <CheckCircle2 className="w-7 h-7" />}
          {zoneState === 'error'     && <AlertCircle  className="w-7 h-7" />}
        </div>

        <div className="flex-1 min-w-0">
          {zoneState === 'idle' && (
            <>
              <p className="font-semibold text-navy text-sm">
                Enviar guia cirúrgica para auditoria por IA
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Arraste o PDF aqui ou{' '}
                <span className="text-primary underline">clique para selecionar</span>
                {' '}· Somente PDF
              </p>
            </>
          )}

          {zoneState === 'dragging' && (
            <>
              <p className="font-semibold text-primary text-sm">Solte aqui para analisar</p>
              <p className="text-primary/60 text-xs mt-1">O arquivo será processado pelo agente de IA</p>
            </>
          )}

          {zoneState === 'uploading' && (
            <>
              <p className="font-semibold text-navy text-sm">Analisando processo com IA...</p>
              {fileName && <p className="text-gray-400 text-xs mt-0.5 truncate">{fileName}</p>}
              <div className="flex items-center gap-2 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-gray-400">Extraindo dados do PDF</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse [animation-delay:0.3s]" />
                <span className="text-xs text-gray-400">Estimando custos com IA</span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse [animation-delay:0.6s]" />
              </div>
            </>
          )}

          {zoneState === 'success' && (
            <>
              <p className="font-semibold text-green-700 text-sm">Processo adicionado com sucesso!</p>
              <p className="text-gray-400 text-xs mt-1">
                O resultado aparece na tabela abaixo. Clique aqui para enviar outro PDF.
              </p>
            </>
          )}

          {zoneState === 'error' && (
            <>
              <p className="font-semibold text-red-600 text-sm">{errorMsg}</p>
              <p className="text-gray-400 text-xs mt-1">Clique aqui para tentar novamente</p>
            </>
          )}
        </div>

        {zoneState === 'idle' && (
          <div className="hidden sm:flex shrink-0">
            <span className="px-2 py-1 border border-gray-200 rounded-lg text-[10px] tracking-wide uppercase text-gray-300 font-medium">
              PDF
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
