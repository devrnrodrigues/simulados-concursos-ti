import { ChevronDown } from 'lucide-react';

interface CurrentRoleDuty {
  roleTitle: string;
  source: string;
  area: string;
  specialty: string;
  requirement: string;
  literalDuties: string;
}

interface TypicalActivityGroup {
  title: string;
  description: string;
}

interface PreviousRoleDuty {
  roleTitle: string;
  cbo: string;
  requirement: string;
  source: string;
  literalSummary: string;
  typicalActivities: TypicalActivityGroup[];
  extraActivity: string;
}

interface RoleDutyComparison {
  id: string;
  levelBadge: string;
  current: CurrentRoleDuty;
  previous: PreviousRoleDuty;
}

const GENERAL_CURRENT_RULE =
  '§ 3º do art. 2º do Decreto nº 13.141/2026: integram as atribuições específicas de cada especialidade do cargo a elaboração de pareceres técnicos, relatórios e registros relacionados à área de atuação, bem como a execução de atividades correlatas de mesma natureza e nível de complexidade, compreendendo a gestão e o apoio ao ensino, à pesquisa e à extensão, de acordo com o ambiente organizacional.';

const ROLE_DUTY_COMPARISONS: RoleDutyComparison[] = [
  {
    id: 'analista-ti-dados',
    levelBadge: 'Nível E · Superior',
    current: {
      roleTitle: 'Analista em Educação',
      source: 'Decreto nº 13.141, de 21 de outubro de 2026',
      area: 'Governança de Dados e Tecnologia da Informação',
      specialty: 'Governança de Dados e Tecnologia da Informação',
      requirement:
        'curso superior em Tecnologia da Informação, Ciência de Dados, Ciência da Computação, Ciência da Informação, Sistemas de Informação, Estatística e afins.',
      literalDuties:
        'desenvolver, implantar e manter sistemas informatizados e bancos de dados; administrar ambientes de rede e perfis de acesso, implementar políticas de segurança da informação e prestar suporte técnico aos usuários; e atuar na governança e na proteção dos dados institucionais.',
    },
    previous: {
      roleTitle: 'Analista de Tecnologia da Informação',
      cbo: '2124-05',
      requirement: 'Curso Superior, em nível de graduação, na área',
      source: 'Ofício Circular nº 015/2005/CGGP/SAA/SE/MEC (PCCTAE)',
      literalSummary:
        'Desenvolver e implantar sistemas informatizados, dimensionando requisitos e funcionalidades do sistema, especificando sua arquitetura, escolhendo ferramentas de desenvolvimento, especificando programas, codificando aplicativos; administrar ambientes informatizados; prestar treinamento e suporte técnico ao usuário; elaborar documentação técnica; estabelecer padrões; coordenar projetos e oferecer soluções para ambientes informatizados; pesquisar tecnologias em informática. Assessorar nas atividades de ensino, pesquisa e extensão.',
      typicalActivities: [
        {
          title: 'Desenvolver sistemas informatizados:',
          description:
            'Estudar as regras de negócio inerentes aos objetivos e abrangência de sistema; dimensionar requisitos e funcionalidade de sistema; realizar levantamento de dados; prever taxa de crescimento do sistema; definir alternativas físicas de implantação; especificar a arquitetura do sistema; escolher ferramentas de desenvolvimento; modelar dados; especificar programas; codificar aplicativos; montar protótipo do sistema; testar sistema; definir infra-estrutura de hardware, software e rede; aprovar infra-estrutura de hardware, software e rede; implantar sistemas.',
        },
        {
          title: 'Administrar ambientes informatizados:',
          description:
            'Monitorar performance do sistema; administrar recursos de rede, ambiente operacional e banco de dados; executar procedimentos para melhoria de performance de sistema; identificar falhas no sistema; corrigir falhas no sistema; controlar acesso aos dados e recursos; administrar perfil de acesso às informações; realizar auditoria de sistema.',
        },
        {
          title: 'Prestar suporte técnico ao usuário:',
          description:
            'Orientar áreas de apoio; consultar documentação técnica; consultar fontes alternativas de informações; simular problemas em ambiente controlado; acionar suporte de terceiros; instalar e configurar software e hardware.',
        },
        {
          title: 'Treinar usuário:',
          description:
            'Consultar referências bibliográficas; preparar conteúdo programático, material didático e instrumentos para avaliação de treinamento; determinar recursos áudio-visuais, hardware e software; configurar ambiente de treinamento; ministrar treinamento.',
        },
        {
          title: 'Elaborar documentação para ambientes informatizados:',
          description:
            'Descrever processos; desenhar diagrama de fluxos de informações; elaborar dicionário de dados, manuais do sistema e relatórios técnicos; emitir pareceres técnicos; inventariar software e hardware; documentar estrutura da rede, níveis de serviços, capacidade e performance e soluções disponíveis; divulgar documentação; elaborar estudos de viabilidade técnica e econômica e especificação técnica.',
        },
        {
          title: 'Estabelecer padrões para ambientes informatizados:',
          description:
            'Estabelecer padrão de hardware e software; criar normas de segurança; definir requisitos técnicos para contratação de produtos e serviços; padronizar nomenclatura; instituir padrão de interface com usuário; divulgar utilização de novos padrões; definir metodologias a serem adotadas; especificar procedimentos para recuperação de ambiente operacional.',
        },
        {
          title: 'Coordenar projetos em ambientes informatizados:',
          description:
            'Administrar recursos internos e externos; acompanhar execução do projeto; realizar revisões técnicas; avaliar qualidade de produtos gerados; validar produtos junto a usuários em cada etapa.',
        },
        {
          title: 'Oferecer soluções para ambientes informatizados:',
          description:
            'Propor mudanças de processos e funções; prestar consultoria técnica; identificar necessidade do usuário; avaliar proposta de fornecedores; negociar alternativas de solução com usuário; adequar soluções a necessidade do usuário; negociar com fornecedor; demonstrar alternativas de solução; propor adoção de novos métodos e técnicas; organizar fóruns de discussão.',
        },
        {
          title: 'Pesquisar tecnologias em informática:',
          description:
            'Pesquisar padrões, técnicas e ferramentas disponíveis no mercado; identificar fornecedores; solicitar demonstrações de produto; avaliar novas tecnologias por meio de visitas técnicas; construir plataforma de testes; analisar funcionalidade do produto; comparar alternativas tecnológicas; participar de eventos para qualificação profissional.',
        },
      ],
      extraActivity:
        'Executar outras tarefas de mesma natureza e nível de complexidade associadas ao ambiente organizacional.',
    },
  },
  {
    id: 'tecnico-ti-dados',
    levelBadge: 'Nível D · Médio/Técnico',
    current: {
      roleTitle: 'Técnico em Educação',
      source: 'Decreto nº 13.141, de 21 de outubro de 2026',
      area: 'Governança de Dados e Tecnologia da Informação',
      specialty: 'Governança de Dados e Tecnologia da Informação',
      requirement:
        'ensino médio completo acrescido de curso técnico na especialidade, em conformidade com o Catálogo Nacional de Cursos Técnicos (CNCT).',
      literalDuties:
        'executar atividades técnicas de instalação, configuração e manutenção de equipamentos; auxiliar na configuração de acesso à rede e na manutenção da rede física e lógica; apoiar o desenvolvimento, os testes e a manutenção de sistemas e de bancos de dados; atuar no atendimento e no suporte técnico aos usuários; e executar rotinas e procedimentos de segurança.',
    },
    previous: {
      roleTitle: 'Técnico de Tecnologia da Informação',
      cbo: '3171-10',
      requirement:
        'Médio Profissionalizante ou Médio Completo + Curso Técnico em eletrônica com ênfase em sistemas computacionais',
      source: 'Ofício Circular nº 015/2005/CGGP/SAA/SE/MEC (PCCTAE)',
      literalSummary:
        'Desenvolver sistemas e aplicações, determinando interface gráfica, critérios ergonômicos de navegação, montagem da estrutura de banco de dados e codificação de programas; projetar, implantar e realizar manutenção de sistemas e aplicações; selecionar recursos de trabalho, tais como metodologias de desenvolvimento de sistemas, linguagem de programação e ferramentas de desenvolvimento. Assessorar nas atividades de ensino, pesquisa e extensão.',
      typicalActivities: [
        {
          title: 'Desenvolver sistemas e aplicações:',
          description:
            'Desenvolver interface gráfica; aplicar critérios ergonômicos de navegação em sistemas e aplicações; montar estrutura de banco de dados; codificar programas; prover sistemas de rotinas de segurança; compilar programas; testar programas; aplicativos para instalação e gerenciamento de sistemas; documentar sistemas e aplicações.',
        },
        {
          title: 'Realizar manutenção de sistemas e aplicações:',
          description:
            'Alterar sistemas e aplicações; alterar estrutura de armazenamento de dados; atualizar informações gráficas e textuais; converter sistemas e aplicações para outras linguagens ou plataformas; atualizar documentações de sistemas e aplicações; fornecer suporte técnico; monitorar desempenho e performance de sistemas e aplicações; implantar sistemas e aplicações; instalar programas; adaptar conteúdo para médias interativas; homologar sistemas e aplicações junto a usuários; treinar usuários; verificar resultados obtidos; avaliar objetivos e de projetos de sistemas e aplicações.',
        },
        {
          title: 'Projetar sistemas e aplicações:',
          description:
            'Identificar demanda de mercado; coletar dados; desenvolver leiaute de e relatórios; elaborar anteprojeto, projetos conceitual, lógico, estrutural, físico e gráfico; definir critérios ergonômicos e de navegação em sistemas e aplicações; definir interface de comunicação e interatividade; elaborar croquis e desenhos para geração de programas; projetar dispositivos, ferramentas e posicionamento de em máquinas; dimensionar vida útil de sistema e aplicações; modelar estrutura de banco de dados.',
        },
        {
          title: 'Selecionar recursos de trabalho:',
          description:
            'Selecionar metodologias de desenvolvimento de sistemas; selecionar linguagem de programação; selecionar ferramentas de desenvolvimento; especificar configurações de máquinas e equipamentos (hardware); especificar máquinas, ferramentas, acessórios e suprimentos; compor equipe técnica; especificar recursos e estratégias de comunicação e comercialização; solicitar consultoria técnica.',
        },
        {
          title: 'Planejar etapas e ações de trabalho:',
          description:
            'Definir cronograma de trabalho; reunir-se com equipe de trabalho ou cliente; definir padronizações de sistemas e aplicações; especificar atividades e tarefas; distribuir tarefas.',
        },
      ],
      extraActivity:
        'Executar outras tarefas de mesma natureza e nível de complexidade associadas ao ambiente organizacional.',
    },
  },
];

export function PcctaeRoleDutiesTab() {
  return (
    <div className="space-y-4">
      {ROLE_DUTY_COMPARISONS.map((entry) => (
        <section
          key={entry.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {entry.current.roleTitle}: {entry.current.specialty}
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {entry.levelBadge}
            </span>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Atribuições atuais
              </span>
              <span className="text-xs text-slate-400">
                {entry.current.source}
              </span>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-slate-700">
              <p>
                <span className="font-semibold text-slate-800">Área: </span>
                {entry.current.area}
              </p>
              <p>
                <span className="font-semibold text-slate-800">
                  Especialidade:{' '}
                </span>
                {entry.current.specialty}
              </p>
              <p>
                <span className="font-semibold text-slate-800">
                  Formação:{' '}
                </span>
                {entry.current.requirement}
              </p>
              <p>
                <span className="font-semibold text-slate-800">
                  Atribuições específicas:{' '}
                </span>
                {entry.current.literalDuties}
              </p>
            </div>
          </div>

          <details className="group mt-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition-colors">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-100/80">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-slate-700">
                  Descrição e atividades típicas anteriores
                </p>
                <p className="text-[11px] text-slate-500">
                  {entry.previous.roleTitle} · CBO {entry.previous.cbo} ·{' '}
                  {entry.previous.source}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
            </summary>

            <div className="space-y-4 border-t border-slate-200/80 px-4 py-4 text-xs leading-relaxed text-slate-600">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Descrição sumária do cargo
                </p>
                <p className="text-slate-700">{entry.previous.literalSummary}</p>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Escolaridade
                </p>
                <p className="text-slate-700">{entry.previous.requirement}</p>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Descrição de atividades típicas do cargo
                </p>
                <div className="space-y-2.5">
                  {entry.previous.typicalActivities.map((group) => (
                    <div key={group.title} className="space-y-0.5">
                      <p className="font-semibold text-slate-800">
                        {group.title}
                      </p>
                      <p>{group.description}</p>
                    </div>
                  ))}
                </div>
                <p className="border-t border-slate-100 pt-2.5 font-medium text-slate-700">
                  {entry.previous.extraActivity}
                </p>
              </div>
            </div>
          </details>
        </section>
      ))}

      <p className="px-1 text-xs leading-relaxed text-slate-500">
        {GENERAL_CURRENT_RULE} As regras do Decreto nº 13.141/2026 aplicam-se
        aos concursos com editais publicados após a sua entrada em vigor,
        preservando a situação jurídica dos servidores já em exercício. Fontes:
        Anexo do Decreto nº 13.141/2026 (DOU de 22/10/2026,
        Planalto/Presidência) e Ofício Circular nº 015/2005/CGGP/SAA/SE/MEC
        (PCCTAE, Lei nº 11.091/2005).
      </p>
    </div>
  );
}
