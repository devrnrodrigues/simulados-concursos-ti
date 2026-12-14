import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Database,
  GraduationCap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface PlatformFeatureItem {
  id: string;
  title: string;
  description: string;
  path: string;
  linkLabel: string;
  icon: LucideIcon;
}

const PLATFORM_FEATURES: PlatformFeatureItem[] = [
  {
    id: 'exams',
    title: 'Provas Anteriores Reais',
    description:
      'Consulte provas oficiais organizadas por banca e edital e resolva questões objetivas e discursivas no ambiente de simulado.',
    path: '/provas',
    linkLabel: 'Ver catálogo de provas',
    icon: BookOpen,
  },
  {
    id: 'custom-simulator',
    title: 'Simulados Personalizados',
    description:
      'Monte simulados filtrando por prova, banca e disciplina, mantendo a correção fiel ao gabarito e às regras de origem de cada questão.',
    path: '/simulado',
    linkLabel: 'Acessar simulador',
    icon: ClipboardCheck,
  },
  {
    id: 'history',
    title: 'Respostas e Histórico',
    description:
      'Confira o gabarito das tentativas finalizadas, revise suas marcações e acompanhe seu histórico de provas e simulados.',
    path: '/desempenho',
    linkLabel: 'Ver histórico',
    icon: BarChart3,
  },
];

export function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
              <GraduationCap className="h-4 w-4" />
              Concursos públicos de TI · Foco em Desenvolvimento (RJ)
            </div>

            <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Plataforma de Simulados para Devs
            </h2>

            <p className="text-sm leading-relaxed text-slate-600">
              Ambiente dedicado à preparação para concursos públicos com foco em
              Sistemas, Programação e Desenvolvimento, priorizando editais do
              Rio de Janeiro (RJ) e concursos nacionais sem restrição de
              estado. Pratique com provas anteriores reais, organize seu
              pré-edital pelos conteúdos e revise seus resultados de forma
              simples.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/provas"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Explorar provas
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/simulado"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Criar simulado personalizado
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {PLATFORM_FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>

              <div className="mt-5 pt-2">
                <Link
                  to={feature.path}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                >
                  {feature.linkLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Database className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
              Armazenamento local no navegador
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Suas respostas, tentativas em andamento, cronômetro e histórico de
              resultados são salvos localmente no próprio navegador, sem
              necessidade de cadastro ou envio de dados para servidores
              externos.
            </p>
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs leading-relaxed text-slate-500 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <p>
          Projeto gratuito, sem fins lucrativos e exclusivamente educacional.
          Editais, provas e gabaritos pertencem às respectivas instituições e
          bancas citadas. Para solicitações de remoção ou contato:
        </p>
        <div className="flex shrink-0 items-center gap-3 font-medium">
          <a
            href="https://www.linkedin.com/in/devrenanrodrigues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            LinkedIn
          </a>
          <span className="text-slate-300">·</span>
          <a
            href="https://github.com/devrnrodrigues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
