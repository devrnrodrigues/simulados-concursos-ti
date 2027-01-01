import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FilePlus2,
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
    id: 'contents',
    label: 'Conteúdos',
    path: '/conteudos',
    icon: Layers,
    title: 'Conteúdos',
  },
  {
    id: 'home',
    label: 'Início',
    path: '/inicio',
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
    id: 'simulator',
    label: 'Simulado',
    path: '/simulado',
    icon: ClipboardCheck,
    title: 'Simulador',
  },
  {
    id: 'custom-exercises',
    label: 'Personalizar exercícios',
    path: '/personalizar-exercicios',
    icon: FilePlus2,
    title: 'Personalizar exercícios',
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
