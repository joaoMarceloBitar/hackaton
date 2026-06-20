import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Stethoscope } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-5 shadow-lg shadow-primary/30">
            <ShieldCheck className="w-9 h-9 text-white" strokeWidth={1.5} />
          </div>
          <h1 className="text-5xl font-bold text-primary tracking-tight leading-none">AURA</h1>
          <p className="text-navy text-sm font-medium mt-3 opacity-70 uppercase tracking-widest">
            Auditoria Unificada de Risco Assistencial
          </p>
          <p className="text-gray-400 text-xs mt-1">Unimed · Sistema de Auditoria Médica com IA</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-navy text-lg font-semibold text-center mb-1">
            Selecione seu perfil de acesso
          </h2>
          <p className="text-gray-400 text-xs text-center mb-8">
            Ambiente de demonstração — MVP Hackathon Unimed
          </p>

          <div className="flex flex-col gap-3">
            {/* Auditor button */}
            <button
              onClick={() => navigate('/painelAudit')}
              className="group flex items-center gap-4 w-full px-5 py-4 rounded-xl bg-primary hover:bg-primary-dark text-white transition-colors duration-150 text-left cursor-pointer"
            >
              <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold text-sm">Auditor Unimed</div>
                <div className="text-xs text-green-100 mt-0.5">
                  Painel de auditoria e análise de custos cirúrgicos
                </div>
              </div>
            </button>

          </div>
        </div>

        <p className="text-center text-gray-300 text-xs mt-6">© 2026 Unimed · AURA v1.0</p>
      </div>
    </div>
  );
}
