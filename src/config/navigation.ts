import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  Home,
  Layers,
  Settings,
} from 'lucide-react';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  title: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'home',
    label: 'Início',
    path: '/',
    icon: Home,
    title: 'Início',
  },
  {
    id: 'exams',
    label: 'Provas',
    path: '/provas',
    icon: BookOpen,
    title: 'Catálogo de Provas',
  },
  {
    id: 'contents',
    label: 'Conteúdos',
    path: '/conteudos',
    icon: Layers,
    title: 'Conteúdos',
  },
  {
    id: 'simulator',
    label: 'Simulado',
    path: '/simulado',
    icon: ClipboardCheck,
    title: 'Simulador',
  },
  {
    id: 'performance',
    label: 'Desempenho',
    path: '/desempenho',
    icon: BarChart3,
    title: 'Desempenho',
  },
  {
    id: 'notices',
    label: 'Editais',
    path: '/editais',
    icon: FileText,
    title: 'Editais',
  },
  {
    id: 'settings',
    label: 'Configurações',
    path: '/configuracoes',
    icon: Settings,
    title: 'Configurações',
  },
];
