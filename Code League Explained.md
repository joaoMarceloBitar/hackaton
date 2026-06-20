# AURA — Auditoria Unificada de Risco Assistencial
## Especificação Técnica — MVP Hackathon Unimed

> Versão 1.0 — Documento de referência para implementação do protótipo

---

## 1. Visão Geral

O AURA é uma plataforma web de auditoria médica inteligente desenvolvida para auxiliar a Unimed na análise de autorizações e contas cirúrgicas. A solução utiliza Inteligência Artificial para realizar uma pré-auditoria automatizada de 100% das guias recebidas, identificando inconsistências, divergências contratuais e padrões fora do esperado — gerando scores, justificativas automáticas e um histórico completo das decisões dos auditores.

A plataforma não substitui o auditor humano. Ela potencializa sua capacidade de análise, direcionando esforço humano apenas para os casos de maior risco.

### Problema resolvido

O processo de auditoria cirúrgica na Unimed hoje envolve três momentos críticos:

- **Pré-cirúrgico:** análise manual de guias de autorização, verificação de cobertura, compatibilidade de códigos TUSS e CID, e estimativa de custo
- **Durante (fase futura):** acompanhamento dos materiais e procedimentos realizados em tempo real
- **Pós-cirúrgico:** conferência da conta hospitalar com o que foi autorizado, detecção de divergências e aprovação do pagamento

Cada etapa hoje é feita manualmente, consome dias e depende inteiramente do julgamento individual do auditor sem rastreabilidade estruturada.

### Diferencial

- Análise de 100% das guias com IA antes do auditor humano tocar no processo
- Score gerado automaticamente com justificativas por item
- Rastreabilidade completa: quem autorizou, quando, com qual score e qual decisão
- Dashboard de gestão que permite análise processual das decisões dos auditores
- Comparação estruturada entre o que foi autorizado, o que foi realizado e o que foi cobrado

---

## 2. Escopo do MVP

### Implementado no hackathon

| Módulo | Status |
|---|---|
| Autenticação e roteamento por perfil | ✅ Implementado |
| Cadastro de processo via upload de PDF | ✅ Implementado |
| Cadastro de processo via formulário manual | ✅ Implementado |
| Análise pré-cirúrgica com IA (TUSS, CID, cobertura, custo) | ✅ Implementado |
| Score de aprovação com justificativas | ✅ Implementado |
| Decisão do auditor com registro de responsável | ✅ Implementado |
| Análise pós-cirúrgica com comparação de conta | ✅ Implementado |
| Histórico de processos por operador | ✅ Implementado |
| Dashboard do gestor com métricas e histórico geral | ✅ Implementado (dados mockados + novos processos em tempo real) |

### Fora do escopo do MVP (fase futura)

| Módulo | Fase |
|---|---|
| Auditoria concorrente (durante a cirurgia) | Fase 2 |
| Integração com TOTVS / Tasy / MV | Fase 2 (3–6 meses) |
| Autenticação real com banco de dados | Fase 2 |
| Módulo de recurso de glosa | Fase 3 |
| Modelo preditivo treinado com dados históricos reais | Fase 3 |

---

## 3. Arquitetura Técnica

```
┌─────────────────────────────────────────────────────┐
│                   FRONTEND                          │
│           React + Tailwind CSS                      │
│         Web responsiva (desktop, tablet, mobile)    │
└────────────────────┬────────────────────────────────┘
                     │ HTTP (REST)
┌────────────────────▼────────────────────────────────┐
│                   BACKEND                           │
│              Python (bibliotecas a definir)         │
│                                                     │
│  ┌─────────────────┐    ┌────────────────────────┐  │
│  │  API REST       │    │  Módulo de IA          │  │
│  │  (endpoints)    │    │LLM [Context Engineering]  │
│  └────────┬────────┘    └───────────┬────────────┘  │
│           │                         │               │
│  ┌────────▼─────────────────────────▼────────────┐  │
│  │              Dados (mockados no MVP)          │  │
│  │         JSON / SQLite / estrutura a definir   │  │
│  └───────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────┐
│                 LLM (OpenRouter)                    │
│           Anthropic — claude-sonnet-4-6             │
│     Análise de documentos, extração de dados,       │
│     geração de score e justificativas               │
└─────────────────────────────────────────────────────┘
```

### Fluxo de dados

1. Frontend envia documento (PDF)
2. Backend chama OpenRouter com o prompt e recebe análise em JSON
3. Backend valida, enriquece e persiste o resultado
4. Frontend exibe score, justificativas e aguarda decisão do auditor
5. Decisão é gravada com timestamp e ID do auditor responsável

---

## 4. Perfis de Usuário

### 4.1 Operador (Auditor)

Representa auditores de enfermagem, auditores médicos e auditores administrativos. Todos acessam a mesma interface, mas suas decisões são registradas com seu perfil e especialidade.

**Acesso após login:**
- Histórico dos seus próprios processos (em andamento e concluídos)
- Botão para iniciar novo processo
- Visualização completa de qualquer processo que lhe foi atribuído

**Ações disponíveis:**
- Criar novo processo (upload ou formulário)
- Visualizar análise da IA e score gerado
- Editar/corrigir informações extraídas (com justificativa)
- Tomar decisão: Aprovar / Reprovar / Solicitar documentação adicional
- Visualizar histórico de decisões anteriores do processo

### 4.2 Gestor

Acesso a visão macro de todos os processos e performance da equipe.

**Acesso após login:**
- Dashboard com KPIs financeiros e operacionais
- Histórico de todos os processos de todos os operadores
- Análise de performance por auditor
- Novos processos criados por operadores aparecem automaticamente

**Ações disponíveis:**
- Filtrar processos por status, auditor, prestador, período, TUSS
- Visualizar detalhes de qualquer processo
- Acessar relatório de performance por auditor

---

## 5. Telas e Navegação

### 5.1 Tela de Login

```
┌─────────────────────────────────────┐
│              [Logo AURA]            │
│                                     │
│  Auditoria Unificada de Risco       │
│  Assistencial                       │
│                                     │
│  [Campo: usuário/matrícula]         │
│  [Campo: senha]                     │
│                                     │
│  [Botão: Entrar]                    │
└─────────────────────────────────────┘
```

**Comportamento:**
- Login com usuário mockado
- Sistema identifica perfil (operador ou gestor)
- Redireciona automaticamente para a tela correta

### 5.2 Tela do Operador — Histórico

```
┌─────────────────────────────────────────────────────┐
│  AURA  [nome do auditor]                [Sair]      │
├─────────────────────────────────────────────────────┤
│  Meus Processos                   [+ Novo Processo] │
├─────────────────────────────────────────────────────┤
│  [Filtro: Em andamento | Concluídos | Todos]        │
├─────────────────────────────────────────────────────┤
│  Nº Processo │ Beneficiário │ TUSS │ Score │ Status │
│  ─────────────────────────────────────────────────  │
│  #0042       │ João S.      │ 0401 │  78   │ ✅ Apr.│
│  #0043       │ Maria L.     │ 0301 │  45   │ ⏳ Pend│
│  #0044       │ Carlos M.    │ 0502 │  91   │ ✅ Apr.│
└─────────────────────────────────────────────────────┘
```

### 5.3 Modal — Novo Processo

Aberto ao clicar em `+ Novo Processo`. Duas abas:

**Aba 1: Upload de documento**
```
┌──────────────────────────────────────────┐
│  Novo Processo de Auditoria              │
│  [Upload] [Formulário Manual]            │
│  ──────────────────────────────────────  │
│  ┌──────────────────────────────────┐    │
│  │                                  │    │
│  │   Arraste a guia aqui            │    │
│  │   ou clique para selecionar      │    │
│  │                                  │    │
│  └──────────────────────────────────┘    │
│                                          │
│  Formatos aceitos: PDF, imagem (JPG/PNG) │
│                                          │
│  [Cancelar]              [Analisar →]   │
└──────────────────────────────────────────┘
```

### 5.4 Tela de Análise do Processo — Pré-Cirúrgico

```
┌─────────────────────────────────────────────────────┐
│  ← Voltar    Processo #0045 — Pré-cirúrgico         │
├────────────────────┬────────────────────────────────┤
│  DADOS DO PROCESSO │  ANÁLISE IA                     │
│                    │                                 │
│  Beneficiário:     │  ┌─────────────────────────┐   │
│  João Silva        │  │   SCORE GERAL: 67/100   │   │
│                    │  │   ⚠️ RISCO MODERADO      │   │
│  TUSS: 30602018    │  └─────────────────────────┘   │
│  Colecistectomia   │                                 │
│  Laparoscópica     │  Cobertura do plano:  ✅ 100%  │
│                    │  Compatibilidade CID: ✅ OK     │
│  CID: K80.1        │  Histórico paciente:  ⚠️ Atenção│
│  Cálculo vesicular │  Estimativa de custo: ⚠️ Alto   │
│                    │                                 │
│  Prestador:        │  ─────────────────────────────  │
│  Hospital São Lucas│  JUSTIFICATIVAS                 │
│                    │                                 │
│  Médico:           │  ⚠️ Paciente realizou           │
│  Dr. Carlos Maia   │  procedimento similar há        │
│  CRM 12345         │  8 meses. Verificar indicação  │
│                    │  clínica atualizada.            │
│  Solicitado em:    │                                 │
│  18/06/2026        │  ⚠️ Custo estimado R$12.400     │
│                    │  está 34% acima da média        │
│  Caráter: Eletivo  │  histórica para este TUSS       │
│                    │  neste prestador.               │
│                    │                                 │
│                    │  ✅ Código TUSS válido e        │
│                    │  compatível com CID K80.1       │
│                    │  conforme tabela ANS.           │
│                    │                                 │
│                    │  ─────────────────────────────  │
│                    │  PREVISÃO DE CUSTO              │
│                    │  Tempo de sala:  R$ 3.200       │
│                    │  Materiais:      R$ 5.800       │
│                    │  Honorários:     R$ 2.100       │
│                    │  Anestesia:      R$ 1.300       │
│                    │  ─────────────────────          │
│                    │  Total estimado: R$ 12.400      │
│                    │                                 │
│                    │  ─────────────────────────────  │
│                    │  DECISÃO DO AUDITOR             │
│                    │                                 │
│                    │  [✅ Aprovar]                   │
│                    │  [❌ Reprovar]                  │
│                    │  [📎 Solicitar Documentação]    │
│                    │                                 │
│                    │  Justificativa (obrigatória     │
│                    │  para reprovar):                │
│                    │  [_________________________]    │
│                    │                                 │
│                    │  [Confirmar Decisão]            │
└────────────────────┴────────────────────────────────┘
```

### 5.5 Tela de Análise do Processo — Pós-Cirúrgico

Acessada após aprovação do pré, quando a conta hospitalar é enviada.

```
┌─────────────────────────────────────────────────────┐
│  ← Voltar    Processo #0045 — Pós-cirúrgico         │
├─────────────────────────────────────────────────────┤
│  COMPARATIVO: AUTORIZADO x REALIZADO x COBRADO      │
├──────────────────┬─────────────────┬────────────────┤
│  ITEM            │ AUTORIZADO      │ COBRADO        │
├──────────────────┼─────────────────┼────────────────┤
│  Tempo de sala   │ 120 min         │ 150 min ⚠️     │
│  Fio de sutura   │ 2 unid.         │ 2 unid.  ✅    │
│  Clip titan.     │ 1 caixa         │ 2 caixas ⚠️    │
│  Dreno           │ Não autorizado  │ 1 unid.  ❌    │
│  Anestesia geral │ Autorizada      │ Cobrada  ✅    │
│  Diária UTI      │ Não autorizada  │ 1 diária ❌    │
├──────────────────┼─────────────────┼────────────────┤
│  TOTAL PREVISTO  │ R$ 12.400       │                │
│  TOTAL COBRADO   │                 │ R$ 16.750      │
│  DIVERGÊNCIA     │                 │ + R$ 4.350 ❌  │
└──────────────────┴─────────────────┴────────────────┘

  SCORE DE CONFORMIDADE: 54/100 — ⚠️ REQUER ANÁLISE

  ALERTAS DA IA:
  ❌ Diária de UTI cobrada sem autorização prévia.
     Procedimento eletivo sem intercorrência registrada.
  ⚠️ Tempo de sala 25% acima do autorizado (30 min extras).
     Solicitar justificativa cirúrgica.
  ⚠️ Caixa adicional de clips não autorizada.
     Verificar necessidade clínica no relatório cirúrgico.

  ─────────────────────────────────────────────────
  Médico responsável:  Dr. Carlos Maia (CRM 12345)
  Operadora:           Unimed Pelotas
  Prestador:           Hospital São Lucas

  DECISÃO DO AUDITOR ADMINISTRATIVO:
  [✅ Aprovar conta completa]
  [✂️  Glosar itens selecionados]
  [📋 Solicitar recurso ao prestador]

  Itens selecionados para glosa: [Diária UTI] [Dreno]
  Valor da glosa: R$ 2.100

  Justificativa: [_________________________________]
  [Confirmar Decisão]
```

### 5.6 Dashboard do Gestor

```
┌─────────────────────────────────────────────────────┐
│  AURA  [nome do gestor]                    [Sair]   │
├─────────────────────────────────────────────────────┤
│  Dashboard de Gestão — Junho 2026                   │
├────────────┬──────────────┬───────────┬─────────────┤
│ Auditados  │ Aprovados    │Reprovados │ Economia    │
│   R$4,2M   │    78%       │   12%     │  R$380K     │
├────────────┴──────────────┴───────────┴─────────────┤
│  [Gráfico: Linha do tempo — valor auditado/mês]     │
│                                                     │
│  ▲                                                  │
│  │     *                                            │
│  │  *     *                                         │
│  │           *  *                                   │
│  └──────────────────────────────────────────► mês  │
│     Jan  Fev  Mar  Abr  Mai  Jun                    │
├─────────────────────────────────────────────────────┤
│  PERFORMANCE POR AUDITOR                            │
├───────────────┬──────┬────────┬─────────┬───────────┤
│ Auditor       │ Proc.│ Aprox. │ T.médio │ Acurácia  │
├───────────────┼──────┼────────┼─────────┼───────────┤
│ Ana Souza     │  42  │  79%   │ 18 min  │  91%      │
│ Pedro Lima    │  38  │  81%   │ 24 min  │  87%      │
│ Carla Matos   │  29  │  72%   │ 31 min  │  83%      │
├─────────────────────────────────────────────────────┤
│  TODOS OS PROCESSOS                                 │
│  [Filtro: Status] [Auditor] [Prestador] [Período]   │
├────────┬────────────┬──────┬───────┬───────┬────────┤
│ Nº     │ Benef.     │ TUSS │ Score │Status │Auditor │
├────────┼────────────┼──────┼───────┼───────┼────────┤
│ #0045  │ João S.    │ 3060 │  67   │ ⏳Pend│Ana S.  │
│ #0044  │ Carlos M.  │ 0502 │  91   │ ✅Apr.│Pedro L.│
│ #0043  │ Maria L.   │ 0301 │  45   │ ❌Rep.│Ana S.  │
└────────┴────────────┴──────┴───────┴───────┴────────┘
```

---

## 6. Sistema de Score

### 6.1 Composição do Score Pré-Cirúrgico

O score é gerado pela IA e representa o risco geral do processo. É composto por quatro dimensões:

| Dimensão | Peso | O que avalia |
|---|---|---|
| Cobertura contratual | 30% | O código TUSS está coberto pelo plano? Existe carência? O beneficiário está ativo? |
| Compatibilidade clínica | 25% | O CID justifica o TUSS solicitado? A indicação é coerente? |
| Risco financeiro | 25% | O custo estimado está dentro da média histórica para este TUSS/prestador? |
| Histórico do paciente | 20% | O paciente realizou procedimento similar recentemente? Há padrão de uso incomum? |

**Faixas de score:**

| Score | Classificação | Cor | Ação sugerida |
|---|---|---|---|
| 85–100 | Baixo risco | 🟢 Verde | Aprovação expedita |
| 60–84 | Risco moderado | 🟡 Amarelo | Revisão pelo auditor |
| 40–59 | Risco elevado | 🟠 Laranja | Revisão obrigatória + documentação |
| 0–39 | Risco crítico | 🔴 Vermelho | Análise médica prioritária |

### 6.2 Composição do Score Pós-Cirúrgico (Conformidade)

| Dimensão | Peso | O que avalia |
|---|---|---|
| Itens autorizados vs. cobrados | 40% | Há cobranças de itens não autorizados? |
| Desvio de quantidade | 30% | Materiais e medicamentos cobrados estão dentro do autorizado? |
| Desvio de valor | 30% | O total cobrado diverge do estimado? Em quanto? |

### 6.3 Regras de Override

O operador pode alterar informações extraídas pela IA (ex: corrigir um código TUSS lido incorretamente do PDF). Qualquer alteração é registrada com:
- ID e nome do operador
- Timestamp da alteração
- Valor anterior e valor novo
- Justificativa (campo obrigatório)

O score é recalculado automaticamente após alterações.

---