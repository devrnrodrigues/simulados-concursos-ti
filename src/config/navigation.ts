import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Home,
  Settings,
} from 'lucide-react';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'home',
    label: 'Início',
    path: '/',
    icon: Home,
    title: 'Início',
    subtitle: 'Visão geral da plataforma de simulados para concursos de TI',
  },
  {
    id: 'exams',
    label: 'Provas',
    path: '/provas',
    icon: BookOpen,
    title: 'Catálogo de Provas',
    subtitle: 'Provas oficiais cadastradas e estruturadas por banca e edital',
  },
  {
    id: 'simulator',
    label: 'Simulado',
    path: '/simulado',
    icon: ClipboardCheck,
    title: 'Simulador',
    subtitle: 'Ambiente de resolução de provas objetivas e discursivas',
  },
  {
    id: 'performance',
    label: 'Desempenho',
    path: '/desempenho',
    icon: BarChart3,
    title: 'Desempenho',
    subtitle: 'Acompanhamento de resultados por disciplina e banca',
  },
  {
    id: 'settings',
    label: 'Configurações',
    path: '/configuracoes',
    icon: Settings,
    title: 'Configurações',
    subtitle: 'Preferências gerais da aplicação',
  },
];
