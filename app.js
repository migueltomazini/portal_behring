/* Portal do Aluno & Candidato Behring — protótipo de alta fidelidade.
   Dados simulados (hard coded); o estado vive em memória e em sessionStorage. */
'use strict';

/* ------------------------------------------------------------------ */
/* Ícones                                                              */
/* ------------------------------------------------------------------ */
const ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  hourglass: '<path d="M7 3h10M7 21h10M8 3v3a4 4 0 0 0 8 0V3M8 21v-3a4 4 0 0 1 8 0v3"/>',
  alert: '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  megaphone: '<path d="M3 10v4h4l7 5V5l-7 5z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  graduation: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.5"/>',
};
const icon = (name, cls = 'ico') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

const STATUS_ICON = { done: 'check', todo: 'clock', wait: 'hourglass', fix: 'alert', future: 'calendar' };
const status = (kind, text) => `<span class="status ${kind}">${icon(STATUS_ICON[kind])}${text}</span>`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------------------------------------------ */
/* Glossário (ajuda contextual "?")                                    */
/* ------------------------------------------------------------------ */
const GLOSSARY = {
  edital: ['Edital', 'Documento oficial com as regras, os requisitos e os prazos do programa.'],
  comprobatoria: ['Documentação comprobatória', 'Documentos que comprovam o que você informou, como renda ou matrícula.'],
  media: ['Média geral', 'Média das suas notas finais do ensino médio. Ela aparece no seu histórico escolar.'],
  renda: ['Renda familiar mensal', 'Soma do que todas as pessoas que moram com você recebem por mês, antes dos descontos.'],
  analise: ['Análise documental', 'Etapa em que a equipe da Fundação confere se os documentos enviados atendem ao edital.'],
  triagem: ['Triagem', 'Etapa em que a Fundação avalia o perfil dos candidatos para selecionar quem segue para a entrevista.'],
  protocolo: ['Número de protocolo', 'Código que identifica a sua inscrição. Use-o se precisar falar com a Fundação.'],
};
let helpSeq = 0;
const help = key => {
  const id = `help-${key}-${++helpSeq}`;
  const [term, text] = GLOSSARY[key];
  return `<button type="button" class="help-btn" data-help="${id}" aria-expanded="false" aria-controls="${id}" aria-label="O que é ${term.toLowerCase()}?">?</button>`
    + `<span class="help-pop" id="${id}" role="note"><strong>${term}:</strong> ${text}</span>`;
};

/* ------------------------------------------------------------------ */
/* Dados fixos                                                         */
/* ------------------------------------------------------------------ */
const USER = { nome: 'Kira Almeida', primeiro: 'Kira', email: 'kira.almeida@email.com', iniciais: 'KA' };

const PROGRAMS = {
  scholars: {
    nome: 'Behring Scholars 2027', curto: 'Behring Scholars', situacao: 'abertas', ate: '15/11/2026',
    resumo: 'Bolsas de estudo para estudantes de graduação em áreas de tecnologia.',
    etapas: ['Inscrição', 'Análise documental', 'Triagem', 'Entrevista', 'Resultado'],
    docs: [['Documento de identidade', 'PDF, JPG ou PNG, até 5 MB'], ['Histórico escolar do ensino médio', 'PDF, até 5 MB'], ['Comprovante de renda familiar', 'PDF, JPG ou PNG, até 5 MB'], ['Comprovante de matrícula na graduação', 'PDF, até 5 MB (pedido após a inscrição)']],
    requisitos: [['Matrícula ativa em curso de graduação', true, 'Universidade de São Paulo — do seu perfil'], ['Histórico escolar do ensino médio', true, 'Em Meus documentos'], ['Renda familiar', 'insc', 'Você informa na etapa 3 da inscrição']],
  },
  founders: {
    nome: 'Behring Founders 2027', curto: 'Behring Founders', situacao: 'abertas', ate: '30/11/2026',
    resumo: 'Apoio e aceleração para fundadores de startups de tecnologia.',
    etapas: ['Inscrição', 'Avaliação do projeto', 'Pitch', 'Resultado'],
    docs: [['Documento de identidade', 'PDF, JPG ou PNG, até 5 MB'], ['Apresentação da startup', 'PDF, até 20 MB'], ['Contrato social ou CNPJ', 'PDF, até 5 MB']],
    requisitos: [['Ser maior de 18 anos', true, 'Do seu perfil'], ['Ter uma startup de tecnologia em operação', false, 'Não informado no perfil'], ['CNPJ ativo', false, 'Não informado no perfil']],
  },
  academy: {
    nome: 'Behring Academy 2027', curto: 'Behring Academy', situacao: 'breve', ate: '01/02/2027',
    resumo: 'Mentoria e cursos para estudantes do ensino médio de escolas públicas.',
    etapas: ['Inscrição', 'Prova on-line', 'Entrevista', 'Resultado'],
    docs: [['Documento de identidade', 'PDF, JPG ou PNG, até 5 MB'], ['Declaração escolar', 'PDF, até 5 MB'], ['Autorização dos responsáveis', 'PDF, até 5 MB']],
    requisitos: [['Estar cursando o ensino médio em escola pública', 'bloq', 'Você concluiu o ensino médio em 2025']],
  },
};

const DOC_INFO = {
  identidade: { nome: 'Documento de identidade', formato: 'PDF, JPG ou PNG', max: 5, conteudo: 'Frente e verso legíveis, sem cortes.' },
  historico: { nome: 'Histórico escolar do ensino médio', formato: 'PDF', max: 5, conteudo: 'Todas as séries do ensino médio, com assinatura da escola.' },
  renda: { nome: 'Comprovante de renda familiar', formato: 'PDF, JPG ou PNG', max: 5, conteudo: 'Holerites ou declaração de IR de todos os moradores da casa, com nomes e valores visíveis.' },
  matricula: { nome: 'Comprovante de matrícula na graduação', formato: 'PDF', max: 5, conteudo: 'Declaração da universidade com curso e período atual, emitida há no máximo 30 dias.' },
  residencia: { nome: 'Comprovante de residência', formato: 'PDF, JPG ou PNG', max: 5, conteudo: 'Conta de consumo emitida nos últimos 3 meses.' },
};

/* ------------------------------------------------------------------ */
/* Cenários                                                            */
/* ------------------------------------------------------------------ */
const SCENARIOS = {
  nova: 'Antes da inscrição (20/10/2026)',
  inscricao: 'Inscrição em andamento (20/10/2026)',
  correcao: 'Correção solicitada (06/11/2026)',
  aguardando: 'Aguardando a Fundação (14/11/2026)',
  bolsa: 'Bolsa ativa (10/08/2027)',
};

function scenarioState(s) {
  const st = {
    scenario: s, logged: true, readNotices: [],
    today: { nova: '20/10/2026', inscricao: '20/10/2026', correcao: '06/11/2026', aguardando: '14/11/2026', bolsa: '10/08/2027' }[s],
    lastVisit: { nova: '01/10', inscricao: '15/10', correcao: '01/11', aguardando: '06/11', bolsa: '20/07' }[s],
    insc: {
      status: s === 'nova' ? 'nova' : s === 'inscricao' ? 'andamento' : 'enviada', etapa: s === 'nova' ? 1 : 2, protocolo: 'BS-2027-0198', enviadaEm: '28/10/2026',
      f: { nome: 'Kira Almeida', nascimento: '14/03/2008', cpf: '123.456.789-09', email: USER.email, telefone: '(16) 99876-5432',
        instituicao: 'Universidade de São Paulo (USP)', curso: 'Ciência da Computação', periodo: '1º ano', conclusaoEM: '2025', media: '',
        rendaFaixa: '', pessoas: '', motivacao: '' },
      docs: { identidade: 'reuse', historico: 'reuse', renda: null },
      savedAt: '14:32',
    },
    docs: {
      identidade: { status: 'done', label: 'Aprovado', arquivo: 'RG_Kira_Almeida.pdf', usado: ['Scholars 2027', 'Academy 2024'], data: 'Aprovado em 29/10/2026' },
      historico: { status: 'done', label: 'Aprovado', arquivo: 'Historico_escolar_EM.pdf', usado: ['Scholars 2027'], data: 'Aprovado em 04/11/2026' },
      renda: { status: null, usado: ['Scholars 2027'] },
      matricula: { status: null, usado: ['Scholars 2027'] },
      residencia: { status: 'todo', label: 'Vencendo', expiring: true, arquivo: 'Conta_luz_ago2026.pdf', usado: ['Academy 2024'], prazo: '18/11/2026', data: 'Vence em 18/11/2026' },
    },
    entregas: null,
  };
  const d = st.docs;
  if (s === 'nova') {
    // Inscrição ainda não começou: só os documentos reaproveitados do Academy.
    d.identidade.data = 'Aprovado em 12/02/2024'; d.identidade.usado = ['Academy 2024'];
    d.historico.data = 'Aprovado em 12/02/2024'; d.historico.usado = ['Academy 2024'];
    d.renda = { status: null, usado: [] }; d.matricula = { status: null, usado: [] };
    d.residencia.status = 'done'; d.residencia.label = 'Aprovado'; d.residencia.expiring = false; d.residencia.data = 'Aprovado em 20/08/2026 · vale até 18/11/2026';
  } else if (s === 'inscricao') {
    d.identidade.data = 'Aprovado em 12/02/2024'; d.identidade.usado = ['Academy 2024'];
    d.historico.data = 'Enviado em 15/10/2026'; d.historico.usado = ['Academy 2024'];
    d.renda = { status: 'todo', label: 'Para fazer', usado: ['Scholars 2027'], prazo: '15/11/2026', data: 'Pedido na etapa 4 da inscrição' };
    d.residencia.status = 'done'; d.residencia.label = 'Aprovado'; d.residencia.expiring = false; d.residencia.data = 'Aprovado em 20/08/2026 · vale até 18/11/2026';
    st.insc.f.media = '';
  } else {
    Object.assign(st.insc.f, { media: '8,7', rendaFaixa: 'De 1 a 3 salários mínimos', pessoas: '4', motivacao: 'Quero me dedicar integralmente à graduação em Ciência da Computação...' });
    st.insc.docs.renda = 'Comprovante_renda.jpg';
  }
  if (s === 'correcao') {
    d.renda = { status: 'fix', label: 'Corrigir', arquivo: 'Comprovante_renda.jpg', usado: ['Scholars 2027'], prazo: '13/11/2026', motivo: 'A foto enviada está desfocada e não é possível ler os valores.', data: 'Correção solicitada em 05/11/2026' };
    d.matricula = { status: 'todo', label: 'Para fazer', usado: ['Scholars 2027'], prazo: '20/11/2026', data: 'Pedido em 04/11/2026' };
    d.residencia.data = 'Vence em 12 dias (18/11/2026)';
  }
  if (s === 'aguardando') {
    d.renda = { status: 'wait', label: 'Em análise', arquivo: 'Comprovante_renda_2.pdf', usado: ['Scholars 2027'], previsao: '20/11/2026', data: 'Enviado em 07/11/2026' };
    d.matricula = { status: 'wait', label: 'Em análise', arquivo: 'Declaracao_matricula_USP.pdf', usado: ['Scholars 2027'], previsao: '20/11/2026', data: 'Enviado em 10/11/2026' };
    d.residencia = { status: 'done', label: 'Aprovado', arquivo: 'Conta_luz_out2026.pdf', usado: ['Academy 2024', 'Scholars 2027'], data: 'Atualizado em 12/11/2026' };
  }
  if (s === 'bolsa') {
    st.insc.status = 'bolsa';
    for (const k of ['renda', 'matricula']) d[k] = { status: 'done', label: 'Aprovado', arquivo: k === 'renda' ? 'Comprovante_renda_2.pdf' : 'Declaracao_matricula_USP.pdf', usado: ['Scholars 2027'], data: 'Aprovado em 18/11/2026' };
    d.residencia = { status: 'done', label: 'Aprovado', arquivo: 'Conta_luz_out2026.pdf', usado: ['Academy 2024', 'Scholars 2027'], data: 'Aprovado em 13/11/2026' };
    st.entregas = [
      { id: 'mat1', nome: 'Comprovante de matrícula — 1º semestre', status: 'done', label: 'Aprovado', data: 'Entregue em 02/03/2027' },
      { id: 'rel1', nome: 'Relatório de acompanhamento — 1º semestre', status: 'done', label: 'Aprovado', data: 'Entregue em 15/07/2027' },
      { id: 'hist1', nome: 'Histórico da graduação — 1º semestre', status: 'todo', label: 'Para fazer', prazo: '31/08/2027', dias: 21 },
      { id: 'rel2', nome: 'Relatório de acompanhamento — 2º semestre', status: 'future', label: 'Em breve', data: 'Envio abre em 01/12/2027' },
    ];
  }
  return st;
}

/* Estado persistido por aba (sessionStorage), com tolerância a falhas. */
const STORE_KEY = 'behring-proto-v1';
let state;
function load() {
  const params = new URLSearchParams(location.search);
  const forced = params.get('s');
  if (forced && SCENARIOS[forced]) return scenarioState(forced);
  if (forced === 'revisao') {
    // Variante usada nas capturas: inscrição completa, faltando só o comprovante de renda.
    const st = scenarioState('inscricao');
    Object.assign(st.insc.f, { media: '8,7', rendaFaixa: 'De 1 a 3 salários mínimos', pessoas: '4', motivacao: 'Quero me dedicar integralmente à graduação em Ciência da Computação.' });
    st.insc.etapa = 4;
    return st;
  }
  try { const raw = sessionStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) { /* sem storage */ }
  return scenarioState('correcao');
}
function save() { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* sem storage */ } }
state = load();

/* ------------------------------------------------------------------ */
/* Regras derivadas                                                    */
/* ------------------------------------------------------------------ */
// Dias que faltam, contados a partir da data simulada do cenário (state.today).
const toDate = s => { const [d, m, y] = s.split('/').map(Number); return Date.UTC(y, m - 1, d); };
const daysUntil = p => (p && state?.today ? Math.round((toDate(p) - toDate(state.today)) / 864e5) : null);
const daysLeft = new Proxy({}, { get: (_, p) => { const n = daysUntil(p); return n == null || n < 0 ? undefined : n; } });
function prazoText(prazo) {
  const n = daysLeft[prazo];
  return n == null ? `até ${prazo.slice(0, 5)}` : `até ${prazo.slice(0, 5)} — faltam ${n} dias`;
}

function tasks() {
  const t = [];
  const d = state.docs;
  if (state.insc.status === 'andamento') {
    t.push({ tone: 'todo', icon: 'edit', titulo: 'Continuar inscrição', programa: 'Behring Scholars 2027', detalhe: `Você parou na etapa ${state.insc.etapa} de 4`, prazo: '15/11/2026', acao: 'Continuar', href: `#/inscricao/${state.insc.etapa}` });
  }
  for (const [id, doc] of Object.entries(d)) {
    if (doc.status === 'fix') t.push({ tone: 'fix', icon: 'alert', titulo: `Corrigir ${DOC_INFO[id].nome.toLowerCase()}`, programa: 'Behring Scholars 2027', detalhe: doc.motivo, prazo: doc.prazo, acao: 'Corrigir', href: `#/documentos/corrigir/${id}`, urgent: true });
  }
  for (const [id, doc] of Object.entries(d)) {
    // Documentos vencendo também são tarefas: o Início, os contadores e o menu Documentos contam o mesmo.
    if (doc.status === 'todo' && doc.expiring) {
      t.push({ tone: 'todo', icon: 'refresh', titulo: `Atualizar ${DOC_INFO[id].nome.toLowerCase()}`, programa: 'Meus documentos', detalhe: `O arquivo atual vence em ${doc.prazo}; envie um mais recente para usar nas próximas inscrições`, prazo: doc.prazo, acao: 'Atualizar', href: `#/documentos/enviar/${id}` });
    } else if (doc.status === 'todo' && state.insc.status !== 'andamento') {
      t.push({ tone: 'todo', icon: 'upload', titulo: `Enviar ${DOC_INFO[id].nome.toLowerCase()}`, programa: 'Behring Scholars 2027', detalhe: 'Pedido pela Fundação para a análise documental', prazo: doc.prazo, acao: 'Enviar', href: `#/documentos/enviar/${id}` });
    }
  }
  if (state.entregas) {
    for (const e of state.entregas) if (e.status === 'todo') t.push({ tone: 'todo', icon: 'upload', titulo: `Enviar ${e.nome.toLowerCase()}`, programa: 'Bolsa Behring Scholars', detalhe: 'Entrega periódica da bolsa', prazo: e.prazo, acao: 'Enviar', href: `#/bolsa/enviar/${e.id}` });
  }
  const order = p => daysLeft[p] ?? 99;
  return t.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || order(a.prazo) - order(b.prazo));
}

function waiting() {
  return Object.entries(state.docs).filter(([, d]) => d.status === 'wait')
    .map(([id, d]) => ({ titulo: DOC_INFO[id].nome, programa: 'Behring Scholars 2027', previsao: d.previsao }));
}

function inscPendencias() {
  const f = state.insc.f, p = [];
  if (!f.media) p.push({ etapa: 2, texto: 'Média geral do ensino médio não informada', campo: 'media' });
  if (!f.rendaFaixa) p.push({ etapa: 3, texto: 'Renda familiar mensal não informada', campo: 'rendaFaixa' });
  if (!f.pessoas) p.push({ etapa: 3, texto: 'Número de moradores não informado', campo: 'pessoas' });
  if (!f.motivacao) p.push({ etapa: 3, texto: 'Resposta sobre motivação em branco', campo: 'motivacao' });
  if (!state.insc.docs.renda) p.push({ etapa: 4, texto: 'Comprovante de renda familiar não enviado', campo: 'doc-renda' });
  return p;
}

function processStage() {
  // Índices das etapas do Behring Scholars: 0 Inscrição, 1 Análise documental, 2 Triagem, 3 Entrevista, 4 Resultado.
  if (state.insc.status === 'nova') return -1;
  if (state.insc.status === 'andamento') return 0;
  if (state.insc.status === 'bolsa') return 5;
  return 1;
}
const hasFix = () => Object.values(state.docs).some(d => d.status === 'fix');

function notices() {
  const n = [];
  const s = state.scenario;
  if (state.insc.status === 'bolsa') {
    const h1 = state.entregas.find(e => e.id === 'hist1');
    n.push({ id: 'b1', icon: 'clock', titulo: 'Prazo próximo: histórico da graduação', texto: 'Envie o histórico do 1º semestre até 31/08/2027.', data: '01/08/2027', acao: h1.status === 'todo' ? ['Enviar entrega', '#/bolsa/enviar/hist1'] : ['Ver bolsa', '#/bolsa'] });
    n.push({ id: 'b2', icon: 'check', titulo: 'Relatório do 1º semestre aprovado', texto: 'Sua entrega foi aprovada pela equipe da Fundação.', data: '20/07/2027', acao: ['Ver bolsa', '#/bolsa'] });
    n.push({ id: 'b3', icon: 'graduation', titulo: 'Parabéns! Você é bolsista Behring Scholars', texto: 'Sua candidatura foi aprovada. A área da bolsa já está disponível.', data: '15/02/2027', acao: ['Ver bolsa', '#/bolsa'] });
    return n;
  }
  if (state.docs.renda.status === 'wait' && state.insc.status === 'enviada') n.push({ id: 'w1', icon: 'hourglass', titulo: 'Comprovante de renda recebido', texto: 'O documento está em análise. Resposta prevista até 20/11/2026.', data: 'Hoje', acao: ['Acompanhar processo', '#/processo/scholars'] });
  if (state.justSubmitted) n.push({ id: 'sub', icon: 'check', titulo: 'Inscrição enviada', texto: `Protocolo ${state.insc.protocolo}. A análise documental começa em seguida.`, data: 'Hoje', acao: ['Acompanhar processo', '#/processo/scholars'] });
  if (s !== 'inscricao' && s !== 'nova') {
    n.push({ id: 'c1', icon: 'alert', titulo: 'Correção solicitada: comprovante de renda', texto: 'A foto enviada está desfocada. Envie um novo arquivo até 13/11/2026.', data: '05/11/2026', acao: state.docs.renda.status === 'fix' ? ['Corrigir documento', '#/documentos/corrigir/renda'] : ['Ver documentos', '#/documentos'] });
    n.push({ id: 'c2', icon: 'check', titulo: 'Histórico escolar aprovado', texto: 'O documento foi aprovado na análise documental.', data: '04/11/2026', acao: ['Ver documentos', '#/documentos'] });
    n.push({ id: 'c3', icon: 'upload', titulo: 'Novo documento pedido: comprovante de matrícula', texto: 'Envie até 20/11/2026.', data: '04/11/2026', acao: state.docs.matricula.status === 'todo' ? ['Enviar documento', '#/documentos/enviar/matricula'] : ['Ver documentos', '#/documentos'] });
    n.push({ id: 'c4', icon: 'check', titulo: 'Inscrição recebida', texto: `Protocolo ${state.insc.protocolo}.`, data: state.insc.enviadaEm, acao: ['Acompanhar processo', '#/processo/scholars'] });
  }
  n.push({ id: 'g1', icon: 'megaphone', titulo: 'Behring Founders 2027: inscrições abertas', texto: 'Inscrições até 30/11/2026.', data: '10/10/2026', acao: ['Ver programa', '#/programas/founders'] });
  if (s === 'nova') n.push({ id: 'g3', icon: 'megaphone', titulo: 'Behring Scholars 2027: inscrições abertas', texto: 'Inscrições até 15/11/2026. Veja os requisitos e inscreva-se.', data: '01/10/2026', acao: ['Ver programa', '#/programas/scholars'] });
  else n.push({ id: 'g2', icon: 'calendar', titulo: 'Lembrete: inscrições do Behring Scholars terminam em 15/11', texto: 'Seu progresso está salvo. Continue de onde parou.', data: '01/10/2026', acao: state.insc.status === 'andamento' ? ['Continuar inscrição', `#/inscricao/${state.insc.etapa}`] : ['Acompanhar processo', '#/processo/scholars'] });
  return n;
}
const unreadCount = () => notices().filter(n => !state.readNotices.includes(n.id)).length;

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */
// No computador, o perfil fica só no nome do usuário (sem a aba repetida); no celular, a barra inferior
// tem as quatro seções e o cabeçalho mantém o perfil e a ajuda.
const NAV = [
  ['inicio', 'Início', 'home'],
  ['programas', 'Programas', 'grid'],
  ['documentos', 'Documentos', 'folder'],
  ['avisos', 'Avisos', 'bell'],
  ['ajuda', 'Ajuda', 'help'],
];
const SECTIONS = { inicio: 'Início', programas: 'Programas', documentos: 'Meus documentos', avisos: 'Avisos', perfil: 'Perfil', ajuda: 'Ajuda' };
// C04: a seção de origem continua destacada nas telas internas, e o breadcrumb e o Cancelar voltam para ela.
const origin = def => (state.origin && SECTIONS[state.origin] ? state.origin : def);
const originCrumb = def => { const o = origin(def); return [SECTIONS[o], `#/${o}`]; };
function layout(active, content, head = '') {
  const unread = unreadCount();
  const pend = Object.values(state.docs).filter(d => d.status === 'fix' || d.status === 'todo').length;
  const badge = id => {
    const n = id === 'avisos' ? unread : id === 'documentos' ? pend : 0;
    return n ? `<span class="count" aria-label="${n} ${id === 'avisos' ? 'não lidos' : 'pendentes'}">${n}</span>` : '';
  };
  const links = cls => NAV.filter(([id]) => cls !== 'bottom' || id !== 'ajuda').map(([id, label, ic]) =>
    `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${cls === 'bottom' ? icon(ic, 'ico-l') : ''}<span>${label}</span>${badge(id)}</a>`).join('');
  return `
  <header class="topbar on-dark">
    <div class="topbar-inner">
      <a class="brand" href="#/inicio"><img class="logo-light" src="assets/logo-fundacao-behring-branco.png" alt="Fundação Behring"><img class="logo-dark" src="assets/logo-fundacao-behring.png" alt="Fundação Behring"><span class="brand-sub">Portal do Aluno &amp; Candidato</span></a>
      <nav class="mainnav" aria-label="Principal">${links('top')}</nav>
      <a class="help-m" href="#/ajuda" ${active === 'ajuda' ? 'aria-current="page"' : ''}>${icon('help', 'ico-l')}<span class="sr-only">Ajuda</span></a>
      <a class="user-chip" href="#/perfil" ${active === 'perfil' ? 'aria-current="page"' : ''} ><span class="avatar" aria-hidden="true">${USER.iniciais}</span><span class="name">${USER.primeiro}</span><span class="sr-only">${USER.primeiro}, seu perfil</span></a>
    </div>
  </header>
  <main id="conteudo" tabindex="-1">${head}<div class="wrap">${flashBanner(currentRoute)}${content}</div></main>
  <nav class="bottomnav" aria-label="Principal (celular)">${links('bottom')}</nav>
  ${protoPanel()}`;
}

function protoPanel() {
  return `<aside class="proto-panel" aria-label="Controles do protótipo">
    <details><summary>Protótipo · cenário</summary>
      ${Object.entries(SCENARIOS).map(([k, v]) => `<button type="button" data-action="scenario" data-s="${k}" aria-pressed="${state.scenario === k}">${v}</button>`).join('')}
      <button type="button" data-action="logout">Ver tela de login</button>
    </details></aside>`;
}

const breadcrumb = items => `<nav class="breadcrumb" aria-label="Você está em">${items.map(([label, href], i) =>
  href ? `<a href="${href}">${i === 0 ? icon('left', 'ico') : ''}${label}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${label}</span>`).join('')}</nav>`;

/* Barras decorativas das páginas de programa do site (aria-hidden). */
const BARS = `<div class="bars" aria-hidden="true"><span style="width:140px;bottom:12px;left:0"></span><span class="w" style="width:56px;bottom:12px;left:150px"></span><span style="width:28px;bottom:12px;left:214px"></span></div>`;

/* Faixa de título quadrada, na cor do programa. */
function band({ title, sub = '', crumbs, kicker = '', program = '', extra = '' }) {
  return `<section class="band on-dark ${program}">${BARS}<div class="band-inner">
    ${crumbs ? breadcrumb(crumbs) : ''}${kicker ? `<div class="kicker">${kicker}</div>` : ''}
    <div class="row" style="align-items:flex-end"><div style="flex:1;min-width:260px"><h1 tabindex="-1">${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>
  </div></section>`;
}

// C19: as menções a programas levam à página do processo; programas concluídos não têm página.
const usedLinks = (list, prefix) => list.map(u => u === 'Scholars 2027'
  ? `<a href="#/processo/scholars">${prefix ? 'Behring ' : ''}${u}</a>` : `<span>${prefix ? 'Behring ' : ''}${u}${u.startsWith('Academy') ? ' (concluído)' : ''}</span>`).join(', ');

// C09: confirmação que fica na tela de destino até o usuário fechar, com o nome do arquivo enviado.
function flashBanner(a) {
  const f = state.flash;
  if (!f || f.route !== a) return '';
  return `<section class="flash" role="status" aria-labelledby="flash-t">${icon('check', 'ico-l')}<div class="txt"><strong id="flash-t">${f.titulo}</strong><p>${f.texto}</p>
    ${f.arquivo ? `<div class="file-row">${icon('file')}<div><strong>${esc(f.arquivo)}</strong><div class="small muted">Enviado em ${state.today}</div></div><span class="spacer"></span>${previewBtn(f.arquivo)}</div>` : ''}</div>
    <button class="btn btn-ghost" data-action="close-flash">${icon('x')} Fechar<span class="sr-only"> confirmação</span></button></section>`;
}
// Pré-visualização: abre o arquivo escolhido nesta sessão (URL local do navegador); depois de recarregar, é simulada.
const fileURLs = {};
const previewBtn = name => fileURLs[name]
  ? `<a class="btn btn-ghost" href="${fileURLs[name]}" target="_blank" rel="noopener">${icon('eye')} Ver arquivo<span class="sr-only"> ${esc(name)} (abre em nova aba)</span></a>`
  : `<button class="btn btn-ghost" data-action="toast" data-msg="Pré-visualização de ${esc(name)} (simulada no protótipo).">${icon('eye')} Ver arquivo<span class="sr-only"> ${esc(name)}</span></button>`;

const panel = (title, body, { count, link, id } = {}) => `<section class="panel" ${id ? `aria-labelledby="${id}"` : ''}>
  <div class="panel-head"><h2 ${id ? `id="${id}"` : ''}>${title}</h2>${count != null ? `<span class="count-muted">(${count})</span>` : ''}${link ? `<a href="${link[1]}">${link[0]}</a>` : ''}</div>${body}</section>`;

/* Trilha de etapas (vinda do estilo "Jornada"). */
const STAGE_ICONS = ['edit', 'folder', 'search', 'chat', 'star'];
function trail(etapas, stage, { attention = false, flag = '', compact = false } = {}) {
  return `<ol class="trail${compact ? ' compact' : ''}" aria-label="Etapas do processo">${etapas.map((e, i) => {
    const [label, date, href] = Array.isArray(e) ? e : [e, '', ''];
    const cls = i < stage ? 'done' : i === stage ? `current${attention ? ' attention' : ''}` : 'future';
    const sr = i < stage ? 'concluída' : i === stage ? 'etapa atual' : 'próxima';
    const ic = i < stage ? 'check' : i === stage && attention ? 'alert' : STAGE_ICONS[i] || 'star';
    const inner = `<span class="node">${icon(ic)}</span>${i === stage && flag ? `<span class="flag">${flag}</span>` : ''}<span class="label">${label}</span>${date ? `<span class="date">${date}</span>` : ''}<span class="sr-only">(${sr})</span>`;
    // Só as etapas já alcançadas levam a algum lugar; as futuras não têm aparência de botão.
    return `<li class="${cls}">${href && i <= stage ? `<a class="trail-link" href="${href}">${inner}</a>` : inner}</li>`;
  }).join('')}</ol>`;
}
const SCHOLARS_STEPS = () => [
  ['Inscrição', ['andamento', 'nova'].includes(state.insc.status) ? 'até 15/11' : `Enviada ${state.insc.enviadaEm.slice(0, 5)}`,
    state.insc.status === 'andamento' ? `#/inscricao/${state.insc.etapa}` : '#/processo/scholars/historico'],
  ['Análise documental', 'até 20/11', '#/documentos/scholars'], ['Triagem', 'Dezembro'], ['Entrevista', 'Janeiro'], ['Resultado', 'Fevereiro'],
];

/* ------------------------------------------------------------------ */
/* Telas                                                               */
/* ------------------------------------------------------------------ */
function taskRow(t) {
  return `<article class="task tone-${t.tone}">
    <span class="icon-badge">${icon(t.icon, 'ico-l')}</span>
    <div>
      <h3>${t.titulo}</h3>
      <div class="meta">${t.programa}${t.detalhe ? ` · ${t.detalhe}` : ''}</div>
      ${t.prazo ? `<div class="deadline">${icon('calendar')} ${prazoText(t.prazo)}</div>` : ''}
    </div>
    <a class="btn ${t.tone === 'fix' ? 'btn-danger' : 'btn-primary'}" href="${t.href}">${t.acao}<span class="sr-only">: ${t.titulo}</span></a>
  </article>`;
}

function screenInicio() {
  const t = tasks(), w = waiting();
  const urgent = t.find(x => x.urgent);
  const stage = processStage();
  const bolsa = state.insc.status === 'bolsa';

  const nova = state.insc.status === 'nova';
  let sub, spot;
  if (nova) {
    sub = 'Você não tem inscrições em andamento.';
    spot = `<div class="spot"><div class="kick" style="color:var(--brand)">${icon('megaphone')} Inscrições abertas até 15/11/2026</div>
      <h2>Behring Scholars 2027</h2><p>Bolsas de estudo para estudantes de graduação em áreas de tecnologia.</p>
      <a class="btn btn-primary" href="#/programas">Ver programas ${icon('right')}</a></div>`;
  } else if (urgent) {
    sub = `${t.length > 1 ? `Você tem ${t.length} tarefas. Comece pela correção.` : 'Você tem 1 correção para fazer.'}`;
    spot = `<div class="spot fix"><div class="kick">${icon('alert')} Correção solicitada · ${prazoText(urgent.prazo).replace('até ', '')}</div>
      <h2>${urgent.titulo.replace('Corrigir', 'Corrija o')}</h2><p>${urgent.detalhe}</p>
      <a class="btn btn-danger" href="${urgent.href}">Corrigir documento ${icon('right')}</a></div>`;
  } else if (t.length) {
    sub = state.insc.status === 'andamento' ? 'Sua inscrição no Behring Scholars 2027 está salva. Continue de onde parou.' : `Você tem ${t.length} tarefa${t.length > 1 ? 's' : ''} para fazer.`;
    spot = `<div class="spot"><div class="kick" style="color:var(--todo)">${icon('clock')} Próxima tarefa · ${prazoText(t[0].prazo).replace('até ', '')}</div>
      <h2>${t[0].titulo}</h2><p>${t[0].programa} · ${t[0].detalhe}</p>
      <a class="btn btn-primary" href="${t[0].href}">${t[0].acao} ${icon('right')}</a></div>`;
  } else {
    sub = bolsa ? 'Sua bolsa está ativa e todas as entregas estão em dia.' : 'Tudo em dia. Agora é com a Fundação.';
    spot = `<div class="spot ok"><div class="kick">${icon('check')} Tudo em dia</div>
      <h2>Nenhuma ação necessária</h2><p>${bolsa ? 'Avisaremos quando a próxima entrega abrir.' : 'A Fundação está analisando seus documentos. Resultado da análise previsto até 20/11/2026.'}</p>
      <a href="#/processo/scholars">Acompanhar o processo</a></div>`;
  }
  const head = `<section class="band hero on-dark">${BARS}<div class="band-inner">
      <div><div class="kicker">Hoje, ${state.today}</div><h1 tabindex="-1">Olá, ${USER.primeiro}.</h1><p>${sub}</p></div>${spot}</div></section>`;

  const nextDeadline = t.filter(x => x.prazo).map(x => x.prazo).sort((a, b) => (daysLeft[a] ?? 99) - (daysLeft[b] ?? 99))[0];
  const fixN = t.filter(x => x.urgent).length;
  const kpis = `<div class="kpis" role="list" aria-label="Resumo">
    <div class="kpi ${fixN ? 'is-fix' : ''}" role="listitem"><div class="l">${icon('alert')} Correções</div><div class="v">${fixN}</div><div class="s">${fixN ? 'precisa da sua ação' : 'nenhuma'}</div></div>
    <div class="kpi" role="listitem"><div class="l">${icon('clock')} Para fazer</div><div class="v">${t.length}</div><div class="s">${t.length ? 'tarefas abertas' : 'nada pendente'}</div></div>
    <div class="kpi" role="listitem"><div class="l">${icon('hourglass')} Com a Fundação</div><div class="v">${w.length}</div><div class="s">${w.length ? 'em análise' : 'nada em análise'}</div></div>
    <div class="kpi" role="listitem"><div class="l">${icon('calendar')} Próximo prazo</div><div class="v">${nextDeadline ? nextDeadline.slice(0, 5) : '—'}</div><div class="s">${nextDeadline && daysLeft[nextDeadline] ? `faltam ${daysLeft[nextDeadline]} dias` : 'sem prazos abertos'}</div></div>
  </div>`;

  const journey = bolsa
    ? panel('Bolsa Behring Scholars — entregas de 2027', `<div class="panel-body"><div class="row" style="margin-bottom:8px"><strong>${entregasResumo()}</strong><span class="spacer"></span>${status('done', 'Bolsa ativa')}</div>
        ${entregasBarra()}</div>`, { link: ['Ver bolsa', '#/bolsa'], id: 'jr-t' })
    : nova ? '' : panel('Sua jornada no Behring Scholars 2027', `<div class="panel-body">${trail(SCHOLARS_STEPS(), stage, { attention: hasFix(), flag: hasFix() ? '1 correção' : '' })}</div>`, { link: ['Abrir processo', '#/processo/scholars'], id: 'jr-t' });

  const todoPanel = panel('Para fazer agora', t.length ? `<div class="panel-body">${t.map(taskRow).join('')}</div>`
    : `<div class="panel-empty">${icon('check', 'ico-l')}<span><strong>Nada a fazer por enquanto.</strong> Avisaremos você quando houver uma nova ação.</span></div>`, { count: t.length, id: 'todo-t' });
  const waitPanel = panel('Aguardando a Fundação', w.length ? `<div class="panel-body">${w.map(x => `<article class="task tone-wait"><span class="icon-badge">${icon('hourglass', 'ico-l')}</span>
      <div><h3 style="font-size:var(--fs-s)">${x.titulo}</h3><div class="meta">Resposta prevista até ${x.previsao.slice(0, 5)}</div><div class="small" style="font-weight:700;color:var(--wait)">Nenhuma ação necessária</div></div></article>`).join('')}</div>`
    : `<div class="panel-empty">${icon('hourglass', 'ico-l')}<span>Nada em análise no momento.</span></div>`, { count: w.length, id: 'wait-t' });
  const progs = panel('Seus programas', `<div class="panel-body"><ul class="list">
      ${nova ? '' : `<li><div style="flex:1"><strong>Behring Scholars 2027</strong><div class="small muted">${bolsa ? 'Bolsista desde 02/2027' : `Etapa ${stage + 1} de 5`}</div></div>${bolsa ? status('done', 'Bolsa ativa') : hasFix() ? status('fix', 'Correção solicitada') : t.length ? status('todo', 'Para fazer') : status('wait', 'Em análise')}</li>`}
      <li><div style="flex:1"><strong>Behring Academy 2024–2026</strong><div class="small muted">Programa concluído em 2026</div></div>${status('done', 'Concluído')}</li></ul></div>`, { id: 'pg-t' });
  const news = panel('Novidades da Fundação', `<div class="panel-body"><ul class="list">
      ${nova ? `<li>${icon('megaphone', 'ico-l')}<div style="flex:1"><strong>Behring Scholars 2027</strong><div class="small muted">Inscrições até 15/11/2026</div></div><a href="#/programas/scholars">Ver<span class="sr-only"> Behring Scholars</span></a></li>` : ''}
      <li>${icon('megaphone', 'ico-l')}<div style="flex:1"><strong>Behring Founders 2027</strong><div class="small muted">Inscrições até 30/11/2026</div></div><a href="#/programas/founders">Ver<span class="sr-only"> Behring Founders</span></a></li>
      </ul></div>`, { id: 'nw-t' });

  return layout('inicio', `${kpis}${journey}<div class="grid-2 section"><div>${todoPanel}</div><div>${waitPanel}${progs}${news}</div></div>`, head);
}

function screenProgramas() {
  const color = { scholars: 'var(--brand)', founders: 'var(--founders)', academy: 'var(--academy)' };
  // A inscrição do usuário é destacada pelo contorno, pelo selo "Sua inscrição" e pela ação principal.
  const mine = id => {
    if (id !== 'scholars') return '';
    const st = state.insc.status;
    if (st === 'nova') return '';
    return st === 'andamento' ? { cta: 'Continuar inscrição', href: `#/inscricao/${state.insc.etapa}` }
      : st === 'bolsa' ? { cta: 'Ver minha bolsa', href: '#/bolsa' }
      : { cta: 'Acompanhar inscrição', href: '#/processo/scholars' };
  };
  const card = (id, p) => {
    const m = mine(id);
    const st = p.situacao === 'abertas' ? status('done', 'Inscrições abertas') : status('future', 'Em breve');
    return `<article class="prog-card${m ? ' is-mine' : ''}" style="--pc:${color[id]}" aria-labelledby="pc-${id}">
      <div class="prog-top on-dark"><div class="row"><span class="small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase;flex:1">${p.curto}</span>${m ? `<span class="mine-flag">${icon('check')} Sua inscrição</span>` : ''}</div>
        <h2 id="pc-${id}">${p.nome}</h2></div>
      <div class="prog-body">
        <div>${st}</div>
        <p style="margin:0">${p.resumo}</p>
        <p class="small muted" style="margin:0">${p.situacao === 'abertas' ? `Inscrições até ${p.ate}${daysLeft[p.ate] != null ? ` — faltam ${daysLeft[p.ate]} dias` : ''}` : `Inscrições abrem em ${p.ate}`}</p>
        ${elegivel(p) ? '' : `<p class="small" style="margin:0;color:var(--fix);font-weight:700">${icon('alert')} Você não atende aos requisitos</p>`}
        <div class="prog-actions">
          ${m ? `<a class="btn btn-primary btn-block" href="${m.href}">${m.cta}</a>
            <a class="btn btn-secondary btn-block" href="#/programas/${id}">Ver detalhes e requisitos<span class="sr-only">: ${p.nome}</span></a>`
            : `<a class="btn btn-secondary btn-block" href="#/programas/${id}">Ver detalhes e requisitos<span class="sr-only">: ${p.nome}</span></a>`}</div>
      </div></article>`;
  };
  return layout('programas', `<div class="prog-grid">${Object.entries(PROGRAMS).map(([id, p]) => card(id, p)).join('')}</div>`,
    band({ title: 'Programas', sub: 'Conheça os programas da Fundação Behring e veja se você pode participar antes de se inscrever.' }));
}

function screenPrograma(id) {
  const p = PROGRAMS[id];
  if (!p) return screenNotFound();
  const ok = p.requisitos.filter(r => r[1] === true).length;
  const perfilFalta = p.requisitos.some(r => r[1] === false);
  let cta;
  if (!elegivel(p)) {
    cta = `<a class="btn btn-secondary btn-block" href="#/programas">Ver outros programas</a>`;
  } else if (id === 'scholars' && state.insc.status === 'nova') {
    cta = `<button class="btn btn-primary btn-block" data-action="start-insc">Começar inscrição</button><p class="small muted" style="text-align:center;margin-top:8px">Seus dados do perfil já vêm preenchidos.</p>`;
  } else if (id === 'scholars') {
    cta = state.insc.status === 'andamento'
      ? `<a class="btn btn-primary btn-block" href="#/inscricao/${state.insc.etapa}">Continuar inscrição (etapa ${state.insc.etapa} de 4)</a><p class="small muted" style="text-align:center;margin-top:8px">Seu progresso está salvo.</p>`
      : `<a class="btn btn-secondary btn-block" href="#/processo/scholars">Acompanhar minha inscrição</a>`;
  } else if (p.situacao === 'breve') {
    cta = `<button class="btn btn-primary btn-block" data-action="toast" data-msg="Lembrete ativado. Avisaremos quando as inscrições abrirem.">${icon('bell')} Avisar quando abrir</button>`;
  } else {
    cta = `<button class="btn btn-primary btn-block" data-action="toast" data-msg="No protótipo, apenas a inscrição do Behring Scholars está disponível.">Começar inscrição</button><p class="small muted" style="text-align:center;margin-top:8px">Seus dados do perfil já vêm preenchidos.</p>`;
  }
  const content = `<div class="grid-2"><div>
      ${panel('Etapas do programa', `<div class="panel-body">${trail(p.etapas, -1)}</div>`, { id: 'et-t' })}
      ${panel(`Documentos exigidos`, `<div class="panel-body"><ul class="list">${p.docs.map(([n, f]) => `<li>${icon('file', 'ico-l')}<div><strong>${n}</strong><div class="small muted">${f}</div></div></li>`).join('')}</ul></div>`, { count: p.docs.length, id: 'dc-t' })}
      ${panel('Edital', `<div class="panel-body"><div class="row"><span>O que é um edital?</span>${help('edital')}</div>
        <p style="margin-top:var(--sp-3)">As regras completas, os critérios de seleção e o calendário estão no edital do programa.</p>
        <a href="#/programas/${id}" data-action="toast" data-msg="No protótipo, o edital em PDF não está disponível.">${icon('file')} Ler o edital (PDF, 320 KB)</a></div>`, { id: 'ed-t' })}
    </div><div>
      ${panel('Você pode se inscrever?', `<div class="panel-body">
        ${elegivel(p) ? '' : `<div class="verdict bad">${icon('alert', 'ico-l')}<div><strong>Você não pode participar deste programa</strong><div class="small">${p.requisitos.find(r => r[1] === 'bloq')[2]}.</div></div></div>`}
        <ul class="list elig">${p.requisitos.map(([r, st, src]) => {
          const [cls, ic, txt] = st === true ? ['ok', 'check', 'Atendido'] : st === 'insc' ? ['info', 'edit', 'Na inscrição'] : st === 'bloq' ? ['bad', 'x', 'Não atendido'] : ['miss', 'alert', 'Falta no perfil'];
          return `<li class="${cls}"><span class="mark">${icon(ic)}</span><div><strong>${r}</strong><div class="small muted">${txt} · ${src}</div></div></li>`;
        }).join('')}</ul>
        ${elegivel(p) ? `<p class="small" style="margin-top:var(--sp-3)">${perfilFalta ? `<strong>${ok} de ${p.requisitos.length}</strong> requisitos atendidos pelo seu perfil.` : `<strong>Você pode se inscrever.</strong>${p.requisitos.some(r => r[1] === 'insc') ? ' A renda é informada durante a inscrição.' : ''}`}</p>` : ''}
        ${elegivel(p) && perfilFalta ? `<a href="#/perfil">Completar perfil ${icon('right')}</a>` : ''}
        <div style="margin-top:var(--sp-5)">${cta}</div></div>`, { id: 'el-t' })}
    </div></div>`;
  return layout('programas', content, band({ title: p.nome, sub: `${p.resumo} ${p.situacao === 'abertas' ? `Inscrições abertas até ${p.ate}${daysLeft[p.ate] != null ? ` (faltam ${daysLeft[p.ate]} dias)` : ''}.` : `Inscrições abrem em ${p.ate}.`}`,
    crumbs: [['Programas', '#/programas'], [p.nome]], program: id === 'academy' ? 'academy' : id === 'founders' ? 'founders' : '' }));
}

const elegivel = p => !p.requisitos.some(r => r[1] === 'bloq');
const ETAPAS = ['Dados pessoais', 'Dados escolares', 'Perguntas', 'Documentos'];
function inscSidebar(current) {
  const pend = inscPendencias();
  return `<aside class="card">
    <h2 style="font-size:var(--fs-m)">Etapas da inscrição</h2>
    <ol class="steps-nav" aria-label="Etapas da inscrição">${ETAPAS.map((e, i) => {
      const n = i + 1, done = !pend.some(p => p.etapa === n) && n !== current;
      return `<li class="${done ? 'is-done' : ''}"><a href="#/inscricao/${n}" ${n === current ? 'aria-current="step"' : ''}><span class="num">${done ? icon('check') : n}</span>${e}${done ? '<span class="sr-only"> (completa)</span>' : ''}</a></li>`;
    }).join('')}
      <li><a href="#/inscricao/revisao" ${current === 'revisao' ? 'aria-current="step"' : ''}><span class="num">${icon('eye')}</span>Revisar e enviar</a></li></ol>
    <p class="save-indicator" role="status">${icon('save')} <span data-saved>Salvo automaticamente às ${state.insc.savedAt}</span></p>
    <button class="btn btn-ghost" style="padding-left:0" data-action="pause">${icon('pause')} Sair e continuar depois</button>
  </aside>`;
}

function field({ id, label, value = '', profile, helpKey, hint, type = 'text', required = true, options, textarea }) {
  const filled = String(value).trim() !== '';
  const stateTag = filled ? `<span class="field-state saved">${icon('check')} Salvo</span>` : required ? `<span class="field-state pending">${icon('clock')} Pendente</span>` : '';
  let control;
  if (options) control = `<select id="${id}" data-field="${id}" ${required ? 'required' : ''}><option value="">Selecione</option>${options.map(o => `<option ${o === value ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  else if (textarea) control = `<textarea id="${id}" data-field="${id}" maxlength="1500" aria-describedby="${id}-hint">${esc(value)}</textarea>`;
  else control = `<input type="${type}" id="${id}" data-field="${id}" value="${esc(value)}" ${hint ? `aria-describedby="${id}-hint"` : ''} ${required ? 'required' : ''}>`;
  return `<div class="field">
    <div class="field-label"><label for="${id}">${label}${required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>${helpKey ? help(helpKey) : ''}${profile ? '<span class="tag-profile">do seu perfil</span>' : ''}${stateTag}</div>
    ${control}${hint ? `<div class="field-hint" id="${id}-hint">${hint}</div>` : ''}</div>`;
}

function docSlot(key, label) {
  const v = state.insc.docs[key];
  const info = DOC_INFO[key];
  const head = `<div class="field-label"><span>${label} <span class="req" aria-hidden="true">*</span></span><span class="small muted" style="font-weight:500">${info.formato}, até ${info.max} MB</span>
    ${v ? `<span class="field-state saved">${icon('check')} Salvo</span>` : `<span class="field-state pending">${icon('clock')} Pendente</span>`}</div>`;
  if (v === 'reuse') {
    return `<div class="field" id="doc-${key}">${head}<div class="file-row">${icon('folder')}<div><strong>${state.docs[key].arquivo}</strong><div class="small muted">Usando o arquivo de Meus documentos</div></div><span class="spacer"></span><button class="btn btn-ghost" data-action="clear-insc-doc" data-doc="${key}">Trocar<span class="sr-only"> ${label}</span></button></div></div>`;
  }
  if (v) {
    return `<div class="field" id="doc-${key}">${head}<div class="file-row">${icon('file')}<div><strong>${esc(v)}</strong><div class="small muted">Arquivo enviado</div></div><span class="spacer"></span>${previewBtn(v)}<button class="btn btn-ghost" data-action="clear-insc-doc" data-doc="${key}">Remover<span class="sr-only"> ${label}</span></button></div></div>`;
  }
  return `<div class="field" id="doc-${key}">${head}
    ${dropzone(`insc-${key}`)}
    <div class="row" style="margin-top:var(--sp-3)"><button class="btn btn-secondary" data-action="reuse-none">${icon('folder')} Usar de Meus documentos</button></div>
    <p class="field-hint">${info.conteudo}</p></div>`;
}

function dropzone(target, tall) {
  return `<div class="dropzone${tall ? ' tall' : ''}" data-drop="${target}">
    ${icon('upload', 'big')}
    <p style="margin:8px 0 4px"><strong>Arraste o arquivo para cá</strong> ou</p>
    <label class="btn btn-secondary" for="file-${target}">Escolher arquivo</label>
    <input type="file" id="file-${target}" class="sr-only" data-file="${target}" accept=".pdf,.jpg,.jpeg,.png">
    <p class="small muted" data-file-error="${target}" role="alert" style="margin:8px 0 0"></p></div>`;
}

const inscBand = (title, sub, last) => band({ kicker: 'Behring Scholars 2027 · Inscrição', title, sub,
  crumbs: [['Programas', '#/programas'], ['Behring Scholars 2027', '#/programas/scholars'], [last]] });

function screenInscricao(n) {
  if (state.insc.status === 'nova') return screenPrograma('scholars');
  if (state.insc.status !== 'andamento') {
    return layout('programas', `<div class="card"><p>Sua inscrição no Behring Scholars 2027 já foi enviada (protocolo ${state.insc.protocolo}).</p><a class="btn btn-primary" href="#/processo/scholars">Acompanhar processo</a></div>`,
      band({ title: 'Inscrição enviada', crumbs: [['Início', '#/inicio'], ['Inscrição']] }));
  }
  n = Number(n) || 1;
  state.insc.etapa = n; save();
  const f = state.insc.f;
  let body;
  if (n === 1) body = `
    ${field({ id: 'nome', label: 'Nome completo', value: f.nome, profile: true })}
    <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:var(--sp-4)">${field({ id: 'nascimento', label: 'Data de nascimento', value: f.nascimento, profile: true })}${field({ id: 'cpf', label: 'CPF', value: f.cpf, profile: true })}</div>
    <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:var(--sp-4)">${field({ id: 'email', label: 'E-mail', value: f.email, profile: true, type: 'email' })}${field({ id: 'telefone', label: 'Celular', value: f.telefone, profile: true })}</div>`;
  if (n === 2) body = `
    ${field({ id: 'instituicao', label: 'Instituição de ensino superior', value: f.instituicao, profile: true })}
    <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:var(--sp-4)">${field({ id: 'curso', label: 'Curso', value: f.curso, profile: true })}${field({ id: 'periodo', label: 'Período atual', value: f.periodo, profile: true })}</div>
    <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:var(--sp-4)">${field({ id: 'conclusaoEM', label: 'Conclusão do ensino médio', value: f.conclusaoEM, profile: true })}${field({ id: 'media', label: 'Média geral do ensino médio', value: f.media, helpKey: 'media', hint: 'Use vírgula. Exemplo: 8,5' })}</div>`;
  if (n === 3) body = `
    <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:var(--sp-4)">
      ${field({ id: 'rendaFaixa', label: 'Renda familiar mensal', value: f.rendaFaixa, helpKey: 'renda', options: ['Até 1 salário mínimo', 'De 1 a 3 salários mínimos', 'De 3 a 5 salários mínimos', 'Mais de 5 salários mínimos'] })}
      ${field({ id: 'pessoas', label: 'Quantas pessoas moram com você?', value: f.pessoas, type: 'number', hint: 'Inclua você na contagem.' })}</div>
    ${field({ id: 'motivacao', label: 'Por que você quer ser bolsista do Behring Scholars?', value: f.motivacao, textarea: true, hint: 'Até 1.500 caracteres. Fale sobre seus objetivos na graduação.' })}`;
  if (n === 4) body = `
    <div class="row" style="margin-bottom:var(--sp-4)"><span class="muted">Os documentos que você já enviou em outros programas podem ser reaproveitados.</span>${help('comprobatoria')}</div>
    ${docSlot('identidade', 'Documento de identidade')}
    ${docSlot('historico', 'Histórico escolar do ensino médio')}
    ${docSlot('renda', 'Comprovante de renda familiar')}`;
  const next = n < 4 ? `#/inscricao/${n + 1}` : '#/inscricao/revisao';
  return layout(origin('programas'), `
    <div class="grid-sidebar">
      ${inscSidebar(n)}
      <section class="card" aria-labelledby="form-t">
        <h2 id="form-t" style="font-size:var(--fs-l)">${ETAPAS[n - 1]}</h2>
        ${n === 1 || n === 2 ? `<p class="muted">Os campos marcados como <span class="tag-profile">do seu perfil</span> já vieram preenchidos. Confira e altere se precisar.</p>` : ''}
        <form novalidate onsubmit="return false">${body}</form>
        <div class="row" style="justify-content:flex-end;margin-top:var(--sp-5)">
          ${n > 1 ? `<a class="btn btn-secondary" href="#/inscricao/${n - 1}">${icon('left')} Voltar</a>` : ''}
          <a class="btn btn-primary" href="${next}">${n < 4 ? 'Continuar' : 'Revisar inscrição'} ${icon('right')}</a>
        </div>
      </section>
    </div>`, inscBand(`Etapa ${n} de 4: ${ETAPAS[n - 1]}`, 'Seu progresso é salvo automaticamente a cada campo.', 'Inscrição'));
}

function screenRevisao() {
  if (state.insc.status !== 'andamento') return screenInscricao(1);
  const pend = inscPendencias();
  const f = state.insc.f, d = state.insc.docs;
  const docTxt = k => d[k] === 'reuse' ? `${state.docs[k].arquivo} (de Meus documentos)` : d[k] || '';
  const dados = [
    [['Nome completo', f.nome], ['Data de nascimento', f.nascimento], ['CPF', f.cpf], ['E-mail', f.email], ['Celular', f.telefone]],
    [['Instituição', f.instituicao], ['Curso', f.curso], ['Período atual', f.periodo], ['Conclusão do ensino médio', f.conclusaoEM], ['Média geral do ensino médio', f.media]],
    [['Renda familiar mensal', f.rendaFaixa], ['Pessoas que moram com você', f.pessoas], ['Motivação', f.motivacao.length > 140 ? f.motivacao.slice(0, 140) + '…' : f.motivacao]],
    [['Documento de identidade', docTxt('identidade')], ['Histórico escolar do ensino médio', docTxt('historico')], ['Comprovante de renda familiar', docTxt('renda')]],
  ];
  const items = ETAPAS.map((e, i) => {
    const p = pend.filter(x => x.etapa === i + 1);
    const dl = `<dl class="review-list">${dados[i].map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? esc(String(v)) : '<span class="missing">Não preenchido</span>'}</dd></div>`).join('')}</dl>`;
    return p.length
      ? `<li class="card tone-fix" style="list-style:none"><div class="row"><h3 style="margin:0;font-size:var(--fs-m)">${i + 1}. ${e}</h3><span class="spacer"></span>${status('fix', `Falta ${p.length}`)}</div>
          ${dl}<a class="btn btn-danger" href="#/inscricao/${i + 1}" data-focus="${p[0].campo}">Completar<span class="sr-only">: ${e}</span></a></li>`
      : `<li class="card" style="list-style:none"><div class="row"><h3 style="margin:0;font-size:var(--fs-m)">${i + 1}. ${e}</h3><span class="spacer"></span>${status('done', 'Completo')}<a class="btn btn-ghost" href="#/inscricao/${i + 1}">${icon('edit')} Editar<span class="sr-only">: ${e}</span></a></div>${dl}</li>`;
  }).join('');
  const blocked = pend.length > 0;
  return layout(origin('programas'), `
    <div class="grid-sidebar">
      ${inscSidebar('revisao')}
      <section aria-label="Resumo da inscrição">
        <ul style="padding:0;margin:0">${items}</ul>
        <div class="card" style="margin-top:var(--sp-4)">
          ${blocked ? `<p class="small" id="block-msg" style="color:var(--fix);font-weight:700">${icon('info')} O envio é liberado quando não houver pendências (${pend.length} restante${pend.length > 1 ? 's' : ''}).</p>` : `<p class="small" style="color:var(--done);font-weight:700">${icon('check')} Tudo pronto para o envio.</p>`}
          <button class="btn btn-primary" data-action="submit-insc" ${blocked ? 'aria-disabled="true" aria-describedby="block-msg"' : ''}>Enviar inscrição</button>
        </div>
      </section>
    </div>`, inscBand('Revisar antes de enviar', 'Confira os dados de cada etapa. Para mudar algo, use "Editar". Depois do envio, você acompanha a análise pelo portal.', 'Revisão'));
}

function screenConfirmacao() {
  const spot = `<div class="spot ok"><div class="kick">${icon('check')} Inscrição recebida</div><h2 class="row" style="gap:8px">Protocolo ${state.insc.protocolo} ${help('protocolo')}</h2><p>Guarde este número caso precise falar com a Fundação.</p></div>`;
  const head = `<section class="band hero on-dark">${BARS}<div class="band-inner"><div><div class="kicker">Behring Scholars 2027</div><h1 tabindex="-1">Inscrição enviada!</h1><p>Recebemos sua inscrição. Agora a Fundação confere seus documentos.</p></div>${spot}</div></section>`;
  return layout(origin('programas'), panel('O que acontece agora', `<div class="panel-body">
      ${trail(SCHOLARS_STEPS(), 1)}
      <ul class="list elig" style="margin-top:var(--sp-5)">
        <li class="info"><span class="mark">${icon('hourglass')}</span><div><strong>Análise documental até 20/11/2026</strong><div class="small muted">A Fundação confere seus documentos. Nenhuma ação necessária por enquanto.</div></div></li>
        <li class="info"><span class="mark">${icon('bell')}</span><div><strong>Você será avisada por e-mail e no portal</strong><div class="small muted">Se algum documento precisar de correção, ele aparecerá no Início com o motivo.</div></div></li></ul>
      <div class="row" style="margin-top:var(--sp-4)"><a class="btn btn-primary" href="#/processo/scholars">Acompanhar processo</a><a class="btn btn-secondary" href="#/inicio">Voltar ao início</a></div></div>`, { id: 'nx-t' }), head);
}

function screenProcesso() {
  if (state.insc.status === 'nova') return screenPrograma('scholars');
  const stage = processStage();
  const fix = Object.entries(state.docs).find(([, d]) => d.status === 'fix');
  const todo = tasks().filter(t => !t.urgent);
  let changes, resume;
  if (state.scenario === 'correcao') {
    changes = `<li class="ok"><span class="mark">${icon('check')}</span><div><strong>Histórico escolar aprovado</strong><div class="small muted">04/11/2026</div></div></li>
               <li class="${state.docs.renda.status === 'fix' ? 'bad' : 'ok'}"><span class="mark">${icon('alert')}</span><div><strong>Comprovante de renda voltou para correção</strong><div class="small muted">05/11/2026 · ${state.docs.renda.status === 'fix' ? 'pendente' : 'já corrigido'}</div></div></li>
               <li class="miss"><span class="mark">${icon('upload')}</span><div><strong>Novo documento pedido: comprovante de matrícula</strong><div class="small muted">04/11/2026</div></div></li>`;
  } else if (state.insc.status === 'andamento') {
    changes = `<li class="info"><span class="mark">${icon('info')}</span><div>Nada mudou no processo. Seu progresso na inscrição está salvo.</div></li>`;
  } else {
    changes = `<li class="ok"><span class="mark">${icon('check')}</span><div><strong>Documentos recebidos</strong><div class="small muted">Comprovantes de renda e de matrícula em análise</div></div></li>`;
  }
  if (fix) resume = { txt: 'Corrigir comprovante de renda', sub: `Prazo ${prazoText(fix[1].prazo)}`, href: `#/documentos/corrigir/${fix[0]}`, btn: 'Corrigir' };
  else if (state.insc.status === 'andamento') resume = { txt: `Etapa ${state.insc.etapa} da inscrição — ${ETAPAS[state.insc.etapa - 1]}`, sub: 'Último salvamento às ' + state.insc.savedAt, href: `#/inscricao/${state.insc.etapa}`, btn: 'Continuar' };
  else if (todo.length) resume = { txt: todo[0].titulo, sub: prazoText(todo[0].prazo), href: todo[0].href, btn: todo[0].acao };

  const nomes = l => l.map(([id]) => DOC_INFO[id].nome.toLowerCase()).join(' e o ');
  const sc = Object.entries(state.docs).filter(([, d]) => d.usado.includes('Scholars 2027'));
  const aprov = sc.filter(([, d]) => d.status === 'done'), anal = sc.filter(([, d]) => d.status === 'wait'), ped = sc.filter(([, d]) => d.status === 'todo');
  const resto = [anal.length ? `O ${nomes(anal)} ${anal.length > 1 ? 'estão' : 'está'} em análise.` : '', aprov.length ? `O ${nomes(aprov)} já ${aprov.length > 1 ? 'foram aprovados' : 'foi aprovado'}.` : ''].filter(Boolean).join(' ');
  const statusAtual = state.insc.status === 'bolsa' ? ['Candidatura aprovada', 'Sua bolsa está ativa. As entregas periódicas ficam na área da bolsa.', 'done', 'Bolsa ativa']
    : state.insc.status === 'andamento' ? ['Inscrição em andamento', 'Complete as 4 etapas e envie a inscrição até 15/11/2026.', 'todo', 'Para fazer']
    : fix ? ['Análise documental — ação necessária', `A Fundação pediu a correção do ${DOC_INFO[fix[0]].nome.toLowerCase()}${ped.length ? ` e o envio do ${nomes(ped)}` : ''}. ${resto}`, 'fix', 'Correção solicitada']
    : todo.length ? ['Análise documental — ação necessária', `Envie o ${nomes(ped)} para que a análise continue. ${resto}`, 'todo', 'Para fazer']
    : ['Aguardando a Fundação — nenhuma ação necessária', 'A Fundação está analisando seus documentos. Ao final desta etapa, pode ser necessário corrigir alguma informação. Você será avisada.', 'wait', 'Em análise'];

  const content = `
    <section class="card summary ${fix ? 'tone-fix' : ''}" aria-labelledby="sa-t">
      <div class="row"><h2 id="sa-t" style="font-size:var(--fs-l);margin:0">Situação atual</h2>${status(statusAtual[2], statusAtual[3])}</div>
      <p style="margin:var(--sp-3) 0 var(--sp-2)"><strong>${statusAtual[0]}</strong></p><p>${statusAtual[1]}</p>
      ${resume ? `<div class="row summary-next"><div style="flex:1"><div class="small muted">Próximo passo</div><strong>${resume.txt}</strong><div class="small muted">${resume.sub}</div></div><a class="btn ${fix ? 'btn-danger' : 'btn-primary'}" href="${resume.href}">${resume.btn}<span class="sr-only">: ${resume.txt}</span></a></div>` : ''}
      <div class="row small" style="margin-top:var(--sp-3)"><span>O que é a análise documental?</span>${help('analise')}<span>E a triagem?</span>${help('triagem')}</div>
    </section>
    ${panel('Etapas do processo', `<div class="panel-body">${trail(SCHOLARS_STEPS(), stage, { attention: !!fix, flag: fix ? '1 correção' : '' })}</div>`, { id: 'tl-t' })}
    <div class="grid-2 section"><div>
      ${panel(`Desde a sua última visita (${state.lastVisit})`, `<div class="panel-body"><ul class="list elig">${changes}</ul></div>`, { id: 'ch-t' })}
    </div><div>
      ${panel('Atalhos', `<div class="panel-body">
        <a class="btn btn-secondary btn-block" href="#/documentos/scholars">${icon('folder')} Documentos do processo</a>
        <a class="btn btn-secondary btn-block" style="margin-top:var(--sp-3)" href="#/processo/scholars/historico">${icon('history')} Histórico</a>
        <a class="btn btn-ghost btn-block" style="margin-top:var(--sp-3)" href="#/processo/scholars" data-action="toast" data-msg="No protótipo, o canal de mensagens não está disponível.">${icon('message')} Dúvidas? Falar com a Fundação</a></div>`, { id: 'at-t' })}
    </div></div>`;
  return layout(origin('inicio'), content, band({ kicker: 'Behring Scholars 2027', title: 'Sua inscrição', sub: 'Veja a situação atual, o que mudou enquanto você esteve fora e o que vem a seguir.',
    crumbs: [originCrumb('inicio'), ['Behring Scholars 2027']] }));
}

function screenHistorico() {
  if (state.insc.status === 'nova') return screenPrograma('scholars');
  const ev = [];
  const r = state.docs.renda;
  if (state.insc.status === 'bolsa') ev.push(['15/02/2027', 'Candidatura aprovada — bolsa ativa', '', 'done', 'Aprovada']);
  // Inscrição enviada durante o teste (cenário de inscrição): só os eventos que já aconteceram até a data simulada.
  const fresh = state.scenario === 'inscricao' || state.scenario === 'nova';
  if (fresh && state.insc.status === 'enviada') {
    ev.push([state.insc.enviadaEm, 'Comprovante de renda enviado', r.arquivo, 'wait']);
    ev.push([state.insc.enviadaEm, 'Inscrição enviada', `Protocolo ${state.insc.protocolo}`, 'done', 'Enviada']);
  }
  if (!fresh && r.status === 'wait' && state.insc.status === 'enviada') ev.push([state.scenario === 'aguardando' ? '07/11/2026' : state.today, 'Correção enviada: comprovante de renda', r.arquivo, 'wait']);
  if (!fresh && state.insc.status !== 'andamento') {
    ev.push(['05/11/2026', 'Correção solicitada: comprovante de renda', 'Motivo: a foto enviada está desfocada.', 'fix']);
    ev.push(['04/11/2026', 'Histórico escolar aprovado', 'Historico_escolar_EM.pdf', 'done']);
    ev.push(['04/11/2026', 'Documento pedido: comprovante de matrícula', 'Prazo: 20/11/2026', 'todo']);
    ev.push(['29/10/2026', 'Documento de identidade aprovado', 'RG_Kira_Almeida.pdf', 'done']);
    ev.push([state.insc.enviadaEm, 'Inscrição enviada', `Protocolo ${state.insc.protocolo}`, 'done', 'Enviada']);
  }
  if (state.scenario === 'nova') ev.push([state.today, 'Inscrição iniciada', 'Behring Scholars 2027', 'done', 'Concluído']);
  else {
    ev.push(['20/10/2026', 'Etapa 1 da inscrição concluída', 'Dados pessoais', 'done', 'Concluído']);
    ev.push(['15/10/2026', 'Inscrição iniciada', 'Behring Scholars 2027', 'done', 'Concluído']);
  }
  // C02: mesmo vocabulário de Documentos e do Início; eventos do processo (não de documentos) usam o próprio rótulo.
  const label = { done: 'Aprovado', fix: 'Correção solicitada', todo: 'Para fazer', wait: 'Em análise' };
  const side = state.insc.status === 'bolsa' ? `${status('done', 'Bolsa ativa')}<p style="margin-top:var(--sp-3)">Sua candidatura foi aprovada. As entregas da bolsa estão na área da bolsa.</p>`
    : state.insc.status === 'andamento' ? `${status('todo', 'Para fazer')}<p style="margin-top:var(--sp-3)">Complete as 4 etapas e envie a inscrição até 15/11/2026.</p><a class="btn btn-primary" href="#/inscricao/${state.insc.etapa}">Continuar inscrição</a>`
    : hasFix() ? `${status('fix', 'Correção solicitada')}<p style="margin-top:var(--sp-3)">Corrija o comprovante de renda até 13/11/2026 para continuar na análise documental.</p><a class="btn btn-danger" href="#/documentos/corrigir/renda">Corrigir documento</a>`
    : `${status('wait', 'Em análise')}<p style="margin-top:var(--sp-3)">A Fundação está analisando os documentos para verificar se estão de acordo com o edital.</p><p><strong>Previsão: 20/11/2026</strong></p>`;
  return layout(origin('inicio'), `<div class="grid-2">
      ${panel('Eventos', `<div class="panel-body"><ol class="list">${ev.map(([d, t, s, k, lb]) => `<li style="align-items:flex-start"><strong style="min-width:96px;color:var(--ink)">${d}</strong><div style="flex:1"><strong>${t}</strong>${s ? `<div class="small muted">${s}</div>` : ''}</div>${status(k, lb || label[k])}</li>`).join('')}</ol></div>`, { count: ev.length, id: 'ev-t' })}
      <div>${panel('Status atual', `<div class="panel-body">${side}</div>`, { id: 'sh-t' })}</div></div>`,
    band({ kicker: 'Behring Scholars 2027', title: 'Histórico da candidatura', sub: 'Tudo o que aconteceu no seu processo, do mais recente ao mais antigo.', crumbs: [originCrumb('inicio'), ['Behring Scholars 2027', '#/processo/scholars'], ['Histórico']] }));
}

let docFilter = 'todos';
function screenDocumentos(scope) {
  const rows = Object.entries(state.docs).filter(([, d]) => d.status)
    .filter(([, d]) => scope !== 'scholars' || d.usado.includes('Scholars 2027'))
    .filter(([, d]) => docFilter === 'todos' || (docFilter === 'pendentes' && (d.status === 'fix' || d.status === 'todo')) || (docFilter === 'vencendo' && d.expiring));
  const action = (id, d) => {
    if (d.status === 'fix') return `<a class="btn btn-danger" href="#/documentos/corrigir/${id}">Corrigir documento<span class="sr-only">: ${DOC_INFO[id].nome}</span></a>`;
    if (d.status === 'todo' && state.insc.status === 'andamento' && id === 'renda') return `<a class="btn btn-primary" href="#/inscricao/4">Enviar na inscrição</a>`;
    if (d.status === 'todo') return `<a class="btn btn-primary" href="#/documentos/enviar/${id}">${d.expiring ? 'Atualizar' : 'Enviar'}<span class="sr-only"> ${DOC_INFO[id].nome}</span></a>`;
    return `<button class="btn btn-ghost" data-action="toast" data-msg="Pré-visualização de ${d.arquivo} (simulada no protótipo).">${icon('eye')} Ver<span class="sr-only"> ${DOC_INFO[id].nome}</span></button>`;
  };
  const count = f => Object.values(state.docs).filter(d => d.status && (f === 'pendentes' ? (d.status === 'fix' || d.status === 'todo') : d.expiring)).length;
  const chip = (f, l) => `<button class="chip" data-action="filter" data-f="${f}" aria-pressed="${docFilter === f}">${l}</button>`;
  const content = `
    <div class="filters" role="group" aria-label="Filtrar documentos">${chip('todos', 'Todos')}${chip('pendentes', `Pendentes (${count('pendentes')})`)}${chip('vencendo', `Vencendo (${count('vencendo')})`)}</div>
    <section class="panel" aria-label="Lista de documentos">
      ${rows.length ? `<table class="doc-table"><caption class="sr-only">Seus documentos</caption>
        <thead><tr><th scope="col">Documento</th><th scope="col">Usado em</th><th scope="col">Estado</th><th scope="col">Ação</th></tr></thead>
        <tbody>${rows.map(([id, d]) => `<tr class="${d.status === 'fix' ? 'row-fix' : ''}">
          <td><span class="doc-name">${DOC_INFO[id].nome}</span><span class="small muted">${d.arquivo || DOC_INFO[id].formato + ', até ' + DOC_INFO[id].max + ' MB'}</span></td>
          <td data-label="Usado em">${usedLinks(d.usado)}</td>
          <td data-label="Estado">${status(d.status, d.label)}<div class="small" style="margin-top:6px">${d.motivo ? `<strong style="color:var(--fix)">Motivo:</strong> ${d.motivo}<br>` : ''}${d.prazo ? `Prazo: ${prazoText(d.prazo)}` : d.previsao ? `Resposta prevista até ${d.previsao}` : d.data || ''}</div></td>
          <td>${action(id, d)}</td></tr>`).join('')}</tbody></table>`
        : `<div class="panel-empty">${icon('check', 'ico-l')} Nenhum documento neste filtro.</div>`}
    </section>
    <p class="small muted" style="margin-top:var(--sp-3)">Formatos aceitos: PDF, JPG ou PNG, até 5 MB por arquivo.</p>`;
  return layout(scope === 'scholars' ? origin('documentos') : 'documentos', content, band({
    title: scope === 'scholars' ? 'Documentos do processo' : 'Meus documentos', kicker: scope === 'scholars' ? 'Behring Scholars 2027' : '',
    sub: 'Envie uma vez e use em vários programas.', crumbs: scope === 'scholars' ? [originCrumb('documentos'), ['Behring Scholars 2027', '#/processo/scholars'], ['Documentos']] : null,
    extra: `<a class="btn btn-secondary" href="#/documentos/enviar/novo">${icon('upload')} Enviar novo documento</a>` }));
}

function screenEnviar(id) {
  const isNew = id === 'novo';
  const info = DOC_INFO[id] || { nome: 'Novo documento', formato: 'PDF, JPG ou PNG', max: 5, conteudo: 'Escolha o tipo de documento e envie um arquivo legível.' };
  const d = state.docs[id] || {};
  const pick = state.pendingFile?.target === `send-${id}` ? state.pendingFile : null;
  const title = isNew ? 'Enviar novo documento' : d.expiring ? `Atualizar ${info.nome.toLowerCase()}` : `Enviar ${info.nome.toLowerCase()}`;
  // Instruções à esquerda e envio à direita: a ordem visual é a mesma do DOM (ler, depois enviar).
  const reqs = panel('Antes de enviar, confira', `<div class="panel-body"><ul class="list elig">
      <li class="info"><span class="mark">${icon('file')}</span><div><strong>Formato aceito</strong><div class="small muted">${info.formato}</div></div></li>
      <li class="info"><span class="mark">${icon('upload')}</span><div><strong>Tamanho máximo</strong><div class="small muted">${info.max} MB por arquivo</div></div></li>
      <li class="info"><span class="mark">${icon('eye')}</span><div><strong>O que deve aparecer</strong><div class="small muted">${info.conteudo}</div></div></li>
      ${d.prazo ? `<li class="miss"><span class="mark">${icon('calendar')}</span><div><strong>Prazo</strong><div class="small muted">${prazoText(d.prazo)}</div></div></li>` : ''}</ul></div>`, { id: 'rq-t' });
  const usedIn = d.usado ? panel('Onde este documento é usado', `<div class="panel-body"><ul class="list">${d.usado.map(u => `<li>${icon('grid')}${usedLinks([u], true)}</li>`).join('')}</ul>
      <p class="small muted" style="margin:var(--sp-3) 0 0">Ao enviar uma nova versão, ela passa a valer para todos esses programas.</p></div>`, { id: 'us-t' }) : '';
  return layout(origin('documentos'), `
    <div class="grid-split"><div>${reqs}${usedIn}</div>
      ${panel('Enviar arquivo', `<div class="panel-body">
        ${isNew ? `<div class="field"><div class="field-label"><label for="tipo">Tipo de documento <span class="req" aria-hidden="true">*</span></label></div>
          <select id="tipo" data-novo="tipo" required><option value="">Selecione o tipo</option>${['Comprovante de residência', 'Certificado de curso', 'Outro'].map(o => `<option ${state.novo?.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
          <div class="field" id="desc-field" ${state.novo?.tipo === 'Outro' ? '' : 'hidden'}><div class="field-label"><label for="tipo-desc">Qual é o documento? <span class="req" aria-hidden="true">*</span></label></div>
          <input type="text" id="tipo-desc" data-novo="desc" value="${esc(state.novo?.desc || '')}" aria-describedby="tipo-desc-hint"><div class="field-hint" id="tipo-desc-hint">Exemplo: declaração de estágio</div></div>` : ''}
        ${pick ? fileRow(pick, `send-${id}`) : dropzone(`send-${id}`, true)}
        <div class="row" style="justify-content:flex-end;margin-top:var(--sp-5)">
          <a class="btn btn-secondary" href="${originCrumb('documentos')[1]}">Cancelar</a>
          <button class="btn btn-primary" data-action="send-doc" data-doc="${id}" ${pick ? '' : 'aria-disabled="true" aria-describedby="send-hint"'}>${icon('upload')} Enviar</button>
        </div>
        ${pick ? '' : '<p class="small muted" id="send-hint" style="text-align:right;margin:8px 0 0">Escolha um arquivo para liberar o envio.</p>'}</div>`, { id: 'up-t' })}
    </div>`, band({ title, sub: d.usado ? `Usado em: ${d.usado.join(', ')}` : 'O documento ficará disponível para todos os programas.', crumbs: [originCrumb('documentos'), [title]] }));
}

const fileRow = (f, target) => `<div class="file-row">${icon('file')}<div><strong>${esc(f.name)}</strong><div class="small muted">${f.size} · pronto para enviar</div></div><span class="spacer"></span>${previewBtn(f.name)}<button class="btn btn-ghost" data-action="clear-file" data-target="${target}">Trocar arquivo</button></div>`;

function screenCorrigir(id) {
  const d = state.docs[id], info = DOC_INFO[id];
  if (!d || d.status !== 'fix') {
    return layout('documentos', `<div class="card"><p>Este documento não tem correção solicitada no momento.</p><a class="btn btn-primary" href="#/inicio">Voltar ao início</a></div>`,
      band({ title: 'Nenhuma correção pendente', crumbs: [['Meus documentos', '#/documentos'], ['Correção']] }));
  }
  const pick = state.pendingFile?.target === `fix-${id}` ? state.pendingFile : null;
  return layout(origin('inicio'), `
    <section class="alert-banner" aria-labelledby="fix-t">${icon('alert', 'ico-l')}<div class="txt">
      <strong id="fix-t">Correção solicitada pela Fundação — ${prazoText(d.prazo)}</strong>
      <p><strong>Motivo:</strong> ${d.motivo}</p></div></section>
    <div class="grid-split"><div>
      ${panel('Como corrigir', `<div class="panel-body"><ul class="list elig">
        <li class="info"><span class="mark">${icon('file')}</span><div><strong>PDF ou foto nítida</strong><div class="small muted">Sem reflexos, sombras ou cortes nas bordas</div></div></li>
        <li class="info"><span class="mark">${icon('upload')}</span><div><strong>Até ${info.max} MB</strong><div class="small muted">Junte todas as páginas em um único PDF. Se passar de ${info.max} MB, comprima o arquivo</div></div></li>
        <li class="info"><span class="mark">${icon('eye')}</span><div><strong>Nomes e valores visíveis</strong><div class="small muted">Todas as páginas, de todos os moradores da casa</div></div></li></ul></div>`, { id: 'cc-t' })}
      ${panel('Arquivo anterior', `<div class="panel-body"><div class="file-row">${icon('file')}<div><strong>${d.arquivo}</strong><div class="small muted">Enviado em ${state.insc.enviadaEm} · não aceito pela Fundação</div></div><span class="spacer"></span>${status('fix', 'Correção solicitada')}</div></div>`, { id: 'aa-t' })}
    </div>
      ${panel('Enviar o novo arquivo', `<div class="panel-body">
        ${pick ? fileRow(pick, `fix-${id}`) : dropzone(`fix-${id}`, true)}
        <div class="row" style="justify-content:flex-end;margin-top:var(--sp-5)">
          <a class="btn btn-secondary" href="${originCrumb('inicio')[1]}">Cancelar</a>
          <button class="btn btn-primary" data-action="send-fix" data-doc="${id}" ${pick ? '' : 'aria-disabled="true" aria-describedby="fix-hint"'}>${icon('upload')} Enviar correção</button>
        </div>
        ${pick ? '' : '<p class="small muted" id="fix-hint" style="text-align:right;margin:8px 0 0">Escolha um arquivo para liberar o envio.</p>'}</div>`, { id: 'up-t' })}
    </div>`, band({ kicker: 'Behring Scholars 2027', title: 'Corrigir documento', sub: info.nome, crumbs: [originCrumb('inicio'), ['Corrigir documento']] }));
}

function screenAvisos() {
  const n = notices();
  return layout('avisos', n.map(x => {
    const unread = !state.readNotices.includes(x.id);
    return `<article class="card notice-item ${unread ? 'unread' : ''}">${icon(x.icon, 'ico-l')}<div><h2 style="font-size:var(--fs-m);margin:0">${x.titulo}${unread ? '<span class="sr-only"> (não lido)</span>' : ''}</h2><p style="margin:4px 0 0">${x.texto}</p>
        <div class="row notice-actions">${x.acao ? `<a class="btn btn-secondary" href="${x.acao[1]}" data-read="${x.id}">${x.acao[0]}<span class="sr-only">: ${x.titulo}</span></a>` : ''}
          ${unread ? `<button class="btn btn-ghost" data-action="read-one" data-id="${x.id}">${icon('check')} Marcar como lido<span class="sr-only">: ${x.titulo}</span></button>` : ''}</div></div>
      <div class="small muted" style="text-align:right">${x.data}${unread ? '<br><span class="dot-unread" aria-hidden="true"></span>' : ''}</div></article>`;
  }).join(''), band({ title: 'Avisos', sub: `Os avisos também são enviados para ${USER.email}, mas ficam guardados aqui.`,
    extra: `<button class="btn btn-secondary" data-action="read-all">${icon('check')} Marcar todos como lidos</button>` }));
}

// C27: a entrega enviada fica "Em análise" até a Fundação aprovar; a que ainda não abriu não conta como pendência.
function entregasResumo() {
  const e = state.entregas, c = k => e.filter(x => x.status === k).length;
  const fut = e.find(x => x.status === 'future');
  return [`${c('done')} aprovada${c('done') === 1 ? '' : 's'}`, c('wait') ? `${c('wait')} em análise` : '', c('todo') ? `${c('todo')} para enviar` : '', fut ? `1 abre em ${fut.data.slice(-10)}` : ''].filter(Boolean).join(' · ');
}
function entregasBarra() {
  const e = state.entregas, pct = k => e.filter(x => x.status === k).length / e.length * 100;
  return `<div class="progress multi" role="img" aria-label="Entregas: ${entregasResumo()}"><span style="width:${pct('done')}%"></span><span class="wait" style="width:${pct('wait')}%"></span></div>`;
}

function screenBolsa() {
  if (!state.entregas) {
    return layout('inicio', `<div class="card"><p>Quando uma candidatura for aprovada, a área da bolsa aparecerá aqui, com o histórico preservado.</p><p class="small muted">Dica do protótipo: escolha o cenário "Bolsa ativa" no painel do canto inferior.</p></div>`,
      band({ title: 'Você ainda não tem uma bolsa ativa', crumbs: [['Início', '#/inicio'], ['Bolsa']] }));
  }
  const e = state.entregas;
  const rows = e.map(x => x.status === 'todo'
    ? taskRow({ tone: 'todo', icon: 'upload', titulo: x.nome, programa: 'Entrega periódica', prazo: x.prazo, acao: 'Enviar', href: `#/bolsa/enviar/${x.id}`, detalhe: 'PDF emitido pela universidade' })
    : `<article class="task tone-${x.status === 'future' ? 'future' : x.status}"><span class="icon-badge">${icon(STATUS_ICON[x.status], 'ico-l')}</span><div><h3>${x.nome}</h3><div class="meta">${x.data}</div></div>${status(x.status, x.label)}</article>`).join('');
  return layout(origin('inicio'), `<div class="grid-2"><div>
      ${panel('Entregas de 2027', `<div class="panel-body"><div class="row" style="margin-bottom:8px"><strong>${entregasResumo()}</strong></div>
        <div style="margin-bottom:var(--sp-5)">${entregasBarra()}</div>${rows}</div>`, { id: 'ent-t' })}
    </div><div>
      ${panel('Sua bolsa', `<div class="panel-body"><ul class="list"><li><strong>Vigência</strong><span class="spacer"></span>2027–2030</li><li><strong>Próxima entrega</strong><span class="spacer"></span>31/08/2027</li><li><strong>Curso</strong><span class="spacer"></span>Ciência da Computação</li></ul></div>`, { id: 'sb-t' })}
      ${panel('Atalhos', `<div class="panel-body"><a class="btn btn-secondary btn-block" href="#/processo/scholars/historico">${icon('history')} Histórico da candidatura</a>
        <a class="btn btn-ghost btn-block" style="margin-top:var(--sp-3)" href="#/bolsa" data-action="toast" data-msg="No protótipo, o canal de mensagens não está disponível.">${icon('message')} Dúvidas? Falar com a Fundação</a></div>`, { id: 'ab-t' })}
    </div></div>`, band({ kicker: 'Behring Scholars', title: 'Bolsa ativa', sub: 'Candidatura aprovada em 15/02/2027 · Universidade de São Paulo', crumbs: [originCrumb('inicio'), ['Bolsa ativa']], extra: status('done', 'Bolsa ativa') }));
}

/* Envio de uma entrega periódica da bolsa: mesmo padrão das telas de envio de documento
   (instruções à esquerda, arquivo à direita, envio liberado só depois de escolher o arquivo). */
function screenEntrega(id) {
  const x = (state.entregas || []).find(e => e.id === id);
  if (!x || x.status !== 'todo') {
    return layout('inicio', `<div class="card"><p>Esta entrega não está aberta para envio no momento.</p><a class="btn btn-primary" href="#/bolsa">Voltar para a bolsa</a></div>`,
      band({ title: 'Nenhuma entrega pendente', crumbs: [['Início', '#/inicio'], ['Bolsa ativa', '#/bolsa'], ['Entrega']] }));
  }
  const target = `ent-${id}`;
  const pick = state.pendingFile?.target === target ? state.pendingFile : null;
  const reqs = panel('Antes de enviar, confira', `<div class="panel-body"><ul class="list elig">
      <li class="info"><span class="mark">${icon('file')}</span><div><strong>Formato aceito</strong><div class="small muted">PDF emitido pela universidade</div></div></li>
      <li class="info"><span class="mark">${icon('upload')}</span><div><strong>Tamanho máximo</strong><div class="small muted">5 MB por arquivo</div></div></li>
      <li class="info"><span class="mark">${icon('eye')}</span><div><strong>O que deve aparecer</strong><div class="small muted">Seu nome, o semestre, as disciplinas cursadas e as notas</div></div></li>
      <li class="miss"><span class="mark">${icon('calendar')}</span><div><strong>Prazo</strong><div class="small muted">${prazoText(x.prazo)}</div></div></li></ul></div>`, { id: 'rq-t' });
  return layout(origin('inicio'), `
    <div class="grid-split"><div>${reqs}</div>
      ${panel('Enviar arquivo', `<div class="panel-body">
        ${pick ? fileRow(pick, target) : dropzone(target, true)}
        <div class="row" style="justify-content:flex-end;margin-top:var(--sp-5)">
          <a class="btn btn-secondary" href="#/bolsa">Cancelar</a>
          <button class="btn btn-primary" data-action="deliver" data-id="${id}" ${pick ? '' : 'aria-disabled="true" aria-describedby="ent-hint"'}>${icon('upload')} Enviar entrega</button>
        </div>
        ${pick ? '' : '<p class="small muted" id="ent-hint" style="text-align:right;margin:8px 0 0">Escolha um arquivo para liberar o envio.</p>'}</div>`, { id: 'up-t' })}
    </div>`, band({ kicker: 'Bolsa Behring Scholars · Entrega periódica', title: x.nome, sub: 'Envie o documento pedido pela Fundação para manter a bolsa em dia.',
      crumbs: [originCrumb('inicio'), ['Bolsa ativa', '#/bolsa'], ['Enviar entrega']] }));
}

function screenPerfil() {
  const f = state.insc.f;
  const ro = (l, v) => `<li><div><div class="small muted">${l}</div><strong>${v}</strong></div></li>`;
  const edit = `<button class="btn btn-ghost" data-action="toast" data-msg="Edição simulada: suas alterações seriam salvas automaticamente.">${icon('edit')} Editar</button>`;
  return layout('perfil', `<div class="grid-2" style="grid-template-columns:1fr 1fr">
      <div>${panel('Dados pessoais', `<div class="panel-body"><div class="row" style="justify-content:flex-end">${edit}</div><ul class="list">${ro('Nome completo', f.nome)}${ro('Data de nascimento', f.nascimento)}${ro('CPF', f.cpf)}${ro('E-mail', f.email)}${ro('Celular', f.telefone)}</ul></div>`, { id: 'dp-t' })}
        ${panel('Como você quer ser avisada', `<div class="panel-body">
          <label class="row" style="min-height:44px"><input type="checkbox" checked disabled style="width:22px;height:22px"> No portal (sempre ativo)</label>
          <label class="row" style="min-height:44px"><input type="checkbox" checked style="width:22px;height:22px"> Por e-mail</label>
          <label class="row" style="min-height:44px"><input type="checkbox" style="width:22px;height:22px"> Por SMS</label></div>`, { id: 'nt-t' })}</div>
      <div>${panel('Dados escolares', `<div class="panel-body"><div class="row" style="justify-content:flex-end">${edit}</div><ul class="list">${ro('Instituição', f.instituicao)}${ro('Curso', f.curso)}${ro('Período atual', f.periodo)}${ro('Conclusão do ensino médio', f.conclusaoEM)}${ro('Renda familiar', f.rendaFaixa || '<span style="color:var(--todo)">Não informada</span>')}</ul></div>`, { id: 'de-t' })}
        ${panel('Acesso', `<div class="panel-body row"><button class="btn btn-secondary" data-action="toast" data-msg="Enviamos um link para redefinir sua senha para ${USER.email}. Ele vale por 1 hora.">Alterar senha</button>
          <button class="btn btn-ghost" data-action="logout">${icon('logout')} Sair</button></div>`, { id: 'ac-t' })}</div>
    </div>`, band({ title: USER.nome, sub: 'Seus dados são usados para preencher automaticamente as inscrições.', kicker: 'Seu perfil' }));
}

function screenLogin() {
  return `<div class="auth-wrap">
    <header class="auth-side on-dark">${BARS}<img src="assets/logo-fundacao-behring-branco.png" alt="Fundação Behring">
      <h1>Portal do Aluno &amp; Candidato</h1><p>Inscrições, documentos e acompanhamento dos programas da Fundação Behring em um só lugar.</p></header>
    <main class="auth-form" id="conteudo" tabindex="-1"><div class="card">
      <h2>Entrar</h2>
      <form data-action-form="login" novalidate>
        <div class="field"><div class="field-label"><label for="lg-email">E-mail</label></div><input id="lg-email" type="email" autocomplete="email" value="${USER.email}"></div>
        <div class="field"><div class="field-label"><label for="lg-pass">Senha</label></div>
          <div class="pass-wrap"><input id="lg-pass" type="password" autocomplete="current-password" value="behring2027"><button type="button" class="btn btn-ghost pass-toggle" data-action="toggle-pass" aria-pressed="false" aria-controls="lg-pass">${icon('eye')} Mostrar senha</button></div></div>
        <button class="btn btn-primary btn-block" type="submit">Entrar</button>
      </form>
      <div class="row" style="justify-content:space-between;margin-top:var(--sp-4)"><a href="#/login" data-action="toast" data-msg="Enviamos um link de recuperação para ${USER.email}. Ele vale por 1 hora.">Esqueci minha senha</a><a href="#/login" data-action="toast" data-msg="No protótipo, use a conta de exemplo.">Criar conta</a></div>
    </div></main></div>${protoPanel()}`;
}

// C14: página de ajuda com perguntas frequentes, glossário e contato.
function screenAjuda() {
  const faq = [
    ['Como sei se posso me inscrever em um programa?', 'Abra Programas e escolha "Ver detalhes e requisitos". O quadro "Você pode se inscrever?" compara os requisitos com o seu perfil e diz se falta alguma informação.'],
    ['Preciso terminar a inscrição de uma vez?', 'Não. Cada campo é salvo automaticamente. Você pode sair e continuar depois pelo Início, até o fim do prazo do programa.'],
    ['Um documento voltou para correção. O que faço?', 'O Início mostra a correção com o motivo. Use "Corrigir documento", envie um novo arquivo e acompanhe a análise em Meus documentos.'],
    ['Quanto tempo demora a análise dos documentos?', 'A previsão aparece ao lado de cada documento em análise e na página do processo. Você é avisada por e-mail e em Avisos quando houver resposta.'],
    ['Posso usar o mesmo documento em mais de um programa?', 'Sim. Os arquivos ficam em Meus documentos e podem ser reaproveitados na inscrição. Uma nova versão passa a valer para todos os programas em que o documento é usado.'],
    ['Quais formatos de arquivo são aceitos?', 'PDF, JPG ou PNG, com até 5 MB. Se o documento tiver várias páginas, junte tudo em um único PDF.'],
    ['Como envio as entregas da bolsa?', 'Depois da aprovação, a área "Bolsa ativa" mostra as entregas de cada semestre, com prazo. A entrega enviada fica em análise até a Fundação aprovar.'],
  ];
  return layout('ajuda', `<div class="grid-2"><div>
      ${panel('Perguntas frequentes', `<div class="panel-body faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`, { id: 'fq-t' })}
    </div><div>
      ${panel('Termos usados no portal', `<div class="panel-body"><dl class="review-list">${Object.values(GLOSSARY).map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div>`, { id: 'gl-t' })}
      ${panel('Ainda com dúvida?', `<div class="panel-body"><p>A equipe da Fundação responde em até 2 dias úteis.</p>
        <button class="btn btn-secondary btn-block" data-action="toast" data-msg="No protótipo, o canal de mensagens não está disponível.">${icon('message')} Falar com a Fundação</button></div>`, { id: 'ct-t' })}
      ${panel('Sobre o portal', `<div class="panel-body"><p style="margin:0">O Portal do Aluno &amp; Candidato reúne as inscrições, os documentos e o acompanhamento dos programas da Fundação Behring. Este é um protótipo acadêmico, com dados fictícios.</p></div>`, { id: 'sb2-t' })}
    </div></div>`, band({ title: 'Ajuda', sub: 'Respostas para as dúvidas mais comuns sobre inscrições, documentos e bolsas.' }));
}

function screenNotFound() {
  return layout('', `<div class="card"><a class="btn btn-primary" href="#/inicio">Ir para o início</a></div>`, band({ title: 'Página não encontrada' }));
}

/* ------------------------------------------------------------------ */
/* Roteador                                                            */
/* ------------------------------------------------------------------ */
let currentRoute = '';
const TITLES = { ajuda: 'Ajuda', inicio: 'Início', programas: 'Programas', documentos: 'Documentos', avisos: 'Avisos', perfil: 'Perfil', inscricao: 'Inscrição', processo: 'Processo', bolsa: 'Bolsa', login: 'Entrar' };
function route() {
  // A rota vem do hash (#/inicio). Nas capturas para o Figma o hash é usado pelo script de captura,
  // então a rota pode vir também por ?route=inicio.
  const qRoute = new URLSearchParams(location.search).get('route');
  const hash = location.hash.startsWith('#/') ? location.hash.slice(2) : qRoute || 'inicio';
  const [a, b, c] = hash.split('/');
  if (!state.logged && a !== 'login') { location.hash = '#/login'; return; }
  // Seções principais definem a origem; as telas internas mantêm o destaque e o "voltar" dela.
  if (SECTIONS[a] && (!b || a === 'programas')) state.origin = a === 'programas' && b ? 'programas' : a;
  if (state.flash && state.flash.route !== a) state.flash = null;
  currentRoute = a; save();
  let html;
  switch (a) {
    case 'login': html = screenLogin(); break;
    case 'inicio': html = screenInicio(); break;
    case 'programas': html = b ? screenPrograma(b) : screenProgramas(); break;
    case 'inscricao': html = b === 'revisao' ? screenRevisao() : b === 'confirmacao' ? screenConfirmacao() : screenInscricao(b); break;
    case 'processo': html = c === 'historico' ? screenHistorico() : screenProcesso(); break;
    case 'documentos': html = b === 'enviar' ? screenEnviar(c) : b === 'corrigir' ? screenCorrigir(c) : screenDocumentos(b); break;
    case 'avisos': html = screenAvisos(); break;
    case 'bolsa': html = b === 'enviar' ? screenEntrega(c) : screenBolsa(); break;
    case 'perfil': html = screenPerfil(); break;
    case 'ajuda': html = screenAjuda(); break;
    default: html = screenNotFound();
  }
  document.getElementById('app').innerHTML = html;
  document.title = `${TITLES[a] || 'Portal'} — Portal Behring`;
  // Páginas de um programa específico assumem a cor dele no cabeçalho e na faixa de título.
  const theme = a === 'programas' && (b === 'academy' || b === 'founders') ? b : '';
  document.body.classList.toggle('theme-academy', theme === 'academy');
  document.body.classList.toggle('theme-founders', theme === 'founders');
  updateHeader();
  const h1 = document.querySelector('main h1, main h2');
  if (!route.first && h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  route.first = false;
  if (state.focusField) { document.getElementById(state.focusField)?.focus(); state.focusField = null; }
}
route.first = true;

/* Cabeçalho: funde-se à faixa colorida no topo e vira um cartão branco flutuante ao rolar,
   como em fundacaobehring.org. A classe on-dark troca o contorno de foco para branco. */
function updateHeader() {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const scrolled = window.scrollY > 24;
  bar.classList.toggle('is-scrolled', scrolled);
  bar.classList.toggle('on-dark', !scrolled);
}
window.addEventListener('scroll', updateHeader, { passive: true });

/* ------------------------------------------------------------------ */
/* Interações                                                          */
/* ------------------------------------------------------------------ */
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `${icon('check')}<span>${msg}</span><button type="button" class="toast-x" aria-label="Fechar mensagem">${icon('x')}</button>`;
  el.querySelector('.toast-x').onclick = () => el.remove();
  document.body.appendChild(el);
  // Some sozinho após 8 s, mas não enquanto o mouse ou o foco estiverem sobre ela.
  const t = () => setTimeout(() => (el.matches(':hover, :focus-within') ? t() : el.remove()), 8000); t();
}
const now = () => new Date().toTimeString().slice(0, 5);
const fmtSize = b => b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

function acceptFile(target, file) {
  const err = document.querySelector(`[data-file-error="${target}"]`);
  const ok = /\.(pdf|jpe?g|png)$/i.test(file.name);
  if (!ok) { err.innerHTML = `<strong class="err">${icon('alert')} Formato não aceito (${esc(file.name.split('.').pop())}).</strong> Envie um arquivo PDF, JPG ou PNG.`; return; }
  if (file.size > 5 * 1024 * 1024) { err.innerHTML = `<strong class="err">${icon('alert')} Arquivo muito grande (${fmtSize(file.size)}).</strong> O limite é 5 MB. Tente comprimir o PDF ou tirar uma nova foto.`; return; }
  fileURLs[file.name] = URL.createObjectURL(file);
  if (target.startsWith('insc-')) {
    state.insc.docs[target.slice(5)] = file.name; state.insc.savedAt = now(); save(); route();
    toast(`${file.name} salvo na inscrição.`);
  } else {
    state.pendingFile = { target, name: file.name, size: fmtSize(file.size) }; save(); route();
  }
}

document.addEventListener('click', e => {
  const skip = e.target.closest('.skip-link');
  if (skip) { e.preventDefault(); document.getElementById('conteudo')?.focus(); return; }

  const helpBtn = e.target.closest('[data-help]');
  if (helpBtn) {
    const pop = document.getElementById(helpBtn.dataset.help);
    const open = !pop.classList.contains('open');
    pop.classList.toggle('open', open); helpBtn.setAttribute('aria-expanded', open);
    return;
  }
  const readLink = e.target.closest('[data-read]');
  if (readLink && !state.readNotices.includes(readLink.dataset.read)) { state.readNotices.push(readLink.dataset.read); save(); }
  const el = e.target.closest('[data-action]');
  if (!el) {
    const focusLink = e.target.closest('[data-focus]');
    if (focusLink) state.focusField = focusLink.dataset.focus;
    return;
  }
  const act = el.dataset.action;
  if (el.getAttribute('aria-disabled') === 'true') { e.preventDefault(); toast(act === 'submit-insc' ? 'Resolva as pendências destacadas para liberar o envio.' : 'Escolha um arquivo primeiro.'); return; }
  switch (act) {
    case 'toast': e.preventDefault(); toast(el.dataset.msg); break;
    case 'start-insc':
      // Ao começar, a inscrição passa a existir: o comprovante de renda vira pendência da etapa 4.
      state.insc.status = 'andamento'; state.insc.etapa = 1; state.insc.savedAt = now();
      state.docs.historico.usado = ['Academy 2024', 'Scholars 2027']; state.docs.identidade.usado = ['Academy 2024', 'Scholars 2027'];
      state.docs.renda = { status: 'todo', label: 'Para fazer', usado: ['Scholars 2027'], prazo: '15/11/2026', data: 'Pedido na etapa 4 da inscrição' };
      state.docs.matricula = { status: null, usado: ['Scholars 2027'] };
      save(); location.hash = '#/inscricao/1'; break;
    case 'scenario': state = scenarioState(el.dataset.s); save(); location.hash = '#/inicio'; route(); toast(`Cenário: ${SCENARIOS[el.dataset.s]}`); break;
    case 'logout': state.logged = false; save(); location.hash = '#/login'; break;
    case 'filter': docFilter = el.dataset.f; route(); break;
    case 'read-all': state.readNotices = notices().map(n => n.id); save(); route(); toast('Todos os avisos foram marcados como lidos.'); break;
    case 'read-one': state.readNotices.push(el.dataset.id); save(); route(); document.querySelector('main h1')?.focus(); break;
    case 'close-flash': state.flash = null; save(); route(); break;
    case 'toggle-pass': {
      const inp = document.getElementById('lg-pass'), show = inp.type === 'password';
      inp.type = show ? 'text' : 'password'; el.setAttribute('aria-pressed', show);
      el.innerHTML = `${icon(show ? 'x' : 'eye')} ${show ? 'Ocultar senha' : 'Mostrar senha'}`; break;
    }
    case 'pause': save(); location.hash = '#/inicio'; setTimeout(() => toast(`Progresso salvo às ${state.insc.savedAt}. Continue de onde parou quando quiser.`), 50); break;
    case 'reuse-none': toast('Você ainda não tem um comprovante de renda em Meus documentos. Envie um novo arquivo.'); break;
    case 'clear-insc-doc': state.insc.docs[el.dataset.doc] = null; save(); route(); break;
    case 'clear-file': state.pendingFile = null; save(); route(); break;
    case 'submit-insc':
      state.insc.status = 'enviada'; state.justSubmitted = true; state.insc.enviadaEm = state.today;
      state.docs.renda = { status: 'wait', label: 'Em análise', arquivo: state.insc.docs.renda, usado: ['Scholars 2027'], previsao: '20/11/2026', data: `Enviado em ${state.today}` };
      state.docs.historico.usado = ['Academy 2024', 'Scholars 2027']; state.docs.identidade.usado = ['Academy 2024', 'Scholars 2027'];
      save(); location.hash = '#/inscricao/confirmacao'; break;
    case 'send-fix': {
      const id = el.dataset.doc;
      state.docs[id] = { ...state.docs[id], status: 'wait', label: 'Em análise', arquivo: state.pendingFile.name, previsao: '20/11/2026', data: `Enviado em ${state.today}`, motivo: null, prazo: null };
      state.flash = { route: 'inicio', titulo: 'Correção enviada', texto: `O ${DOC_INFO[id].nome.toLowerCase()} está em análise. A Fundação responde até 20/11/2026.`, arquivo: state.pendingFile.name };
      state.pendingFile = null; save(); location.hash = '#/inicio'; break;
    }
    case 'send-doc': {
      const id = el.dataset.doc;
      if (id === 'novo') {
        const tipo = state.novo?.tipo, desc = (state.novo?.desc || '').trim();
        if (!tipo || (tipo === 'Outro' && !desc)) { toast(!tipo ? 'Escolha o tipo de documento.' : 'Descreva qual é o documento.'); document.getElementById(!tipo ? 'tipo' : 'tipo-desc')?.focus(); break; }
      }
      // D09: todo documento enviado fica "Em análise" até a resposta da Fundação.
      if (state.docs[id]) state.docs[id] = { ...state.docs[id], status: 'wait', label: 'Em análise', expiring: false, arquivo: state.pendingFile.name, previsao: '20/11/2026', data: `Enviado em ${state.today}`, prazo: null };
      const nomeDoc = id === 'novo' ? (state.novo.tipo === 'Outro' ? state.novo.desc : state.novo.tipo) : DOC_INFO[id].nome;
      state.flash = { route: 'documentos', titulo: 'Documento enviado', texto: `${nomeDoc} está em análise. Resposta prevista até 20/11/2026.`, arquivo: state.pendingFile.name };
      state.pendingFile = null; state.novo = null; save(); location.hash = '#/documentos'; break;
    }
    case 'deliver': {
      const it = state.entregas.find(x => x.id === el.dataset.id);
      Object.assign(it, { status: 'wait', label: 'Em análise', arquivo: state.pendingFile.name, data: `Enviada em ${state.today} · resposta até 20/08/2027` });
      state.flash = { route: 'bolsa', titulo: 'Entrega enviada', texto: `${it.nome} está em análise. A Fundação responde em até 10 dias.`, arquivo: state.pendingFile.name };
      state.pendingFile = null; save(); location.hash = '#/bolsa'; break;
    }
  }
});

document.addEventListener('submit', e => {
  if (e.target.dataset.actionForm === 'login') { e.preventDefault(); state.logged = true; save(); location.hash = '#/inicio'; }
});

document.addEventListener('input', e => {
  const nv = e.target.dataset.novo;
  if (nv) {
    state.novo = { ...(state.novo || {}), [nv]: e.target.value }; save();
    if (nv === 'tipo') document.getElementById('desc-field').hidden = e.target.value !== 'Outro';
    return;
  }
  const k = e.target.dataset.field;
  if (!k) return;
  state.insc.f[k] = e.target.value; state.insc.savedAt = now(); save();
  const saved = document.querySelector('[data-saved]');
  if (saved) saved.textContent = `Salvo automaticamente às ${state.insc.savedAt}`;
  const tag = e.target.closest('.field')?.querySelector('.field-state');
  if (tag) {
    const filled = e.target.value.trim() !== '';
    tag.className = `field-state ${filled ? 'saved' : 'pending'}`;
    tag.innerHTML = `${icon(filled ? 'check' : 'clock')} ${filled ? 'Salvo' : 'Pendente'}`;
  }
});

document.addEventListener('change', e => {
  const t = e.target.dataset.file;
  if (t && e.target.files[0]) acceptFile(t, e.target.files[0]);
});
document.addEventListener('dragover', e => { const z = e.target.closest('[data-drop]'); if (z) { e.preventDefault(); z.classList.add('is-over'); } });
document.addEventListener('dragleave', e => { e.target.closest('[data-drop]')?.classList.remove('is-over'); });
document.addEventListener('drop', e => {
  const z = e.target.closest('[data-drop]');
  if (!z) return;
  e.preventDefault(); z.classList.remove('is-over');
  if (e.dataTransfer.files[0]) acceptFile(z.dataset.drop, e.dataTransfer.files[0]);
});

if (new URLSearchParams(location.search).has('capture')) document.body.classList.add('capture');
window.addEventListener('hashchange', route);
route();
