/** Navegação do módulo PPA/MPF — MVP H1’27, trilha única de 4 etapas. */

export type ModuleMode = 'ppa' | 'mpf'

export type NavItem = {
  to: string
  label: string
  end?: boolean
  hint?: string
}

export type NavGroup = {
  id: string
  title: string
  items: NavItem[]
}

import { ppaJourney } from '../data/ppaJourney'
import { mpfJourney } from '../data/mpfJourney'

export const GPORT_MODULE = {
  platform: 'GPORT',
  product: 'Saúde de Portfólio',
  ppa: 'PPA — Performance do Portfólio Ativo',
  mpf: 'MPF — Modelagem de Portfólio Futuro',
} as const

export type FlowGuide = {
  isJourney: boolean
  title: string
  audience: string
  question: string
  task: string
  progress: string
  next?: { to: string; label: string }
}

type TrailStep = {
  id: string
  to: string
  label: string
  title: string
  question: string
  task: string
  user: string
  step: number
  end?: boolean
}

/** Trilha única: ver → decidir → validar saída → consolidar. */
const saudeSteps: TrailStep[] = [
  {
    id: 'diagnostico',
    to: '/',
    label: 'Diagnóstico',
    title: 'Diagnóstico',
    question: 'Como está este recorte?',
    task: 'Ler score, volume e onde a saúde quebra. Depois decida por SKU.',
    user: 'Saúde de Portfólio',
    step: 1,
    end: true,
  },
  {
    id: 'decisao',
    to: '/riscos',
    label: 'Decisão',
    title: 'Decisão',
    question: 'O que fazer com estes SKUs?',
    task: 'Ver o porquê, a exceção e confirmar, trocar a alavanca ou sinalizar saída.',
    user: 'Categorias · SdP',
    step: 2,
  },
  {
    id: 'consenso',
    to: '/mpf/consenso',
    label: 'Consenso',
    title: 'Consenso',
    question: 'Estas saídas entram no portfólio futuro?',
    task: 'Aceitar, recusar ou respeitar bloqueio só nas desativações já confirmadas no PPA.',
    user: 'Categorias · SdP',
    step: 3,
  },
  {
    id: 'projecao',
    to: '/mpf/projecao',
    label: 'Projeção',
    title: 'Projeção',
    question: 'O que o consolidado faz com o que você aceitou?',
    task: 'Ler ativo remanescente, saídas aceitas no consenso e lançamentos mock.',
    user: 'Estratégia de Marketing',
    step: 4,
  },
]

const toolGuides: Record<string, Pick<FlowGuide, 'title' | 'question' | 'task'>> = {
  '/mapa': {
    title: 'Mapa de performance',
    question: 'Onde saúde e curva ABC concordam?',
    task: 'Use o mapa para localizar o grupo. A decisão continua na etapa Decisão.',
  },
  '/categoria': {
    title: 'Leitura por categoria',
    question: 'Qual categoria pede aprofundamento?',
    task: 'Compare meta, papel e SKUs. Volte ao diagnóstico para o portfólio todo.',
  },
  '/ciclo-vida': {
    title: 'Ciclo de vida',
    question: 'Em que estágio o SKU está, e quando o modelo prevê saída?',
    task: 'Apoia o pilar de ciclo de vida. Não substitui o aceite da desativação.',
  },
  '/acoes': {
    title: 'Playbook de alavancas',
    question: 'Qual alavanca aplicar além de manter ou sair?',
    task: 'Profundidade da Decisão. O aceite padrão fica na etapa Decisão.',
  },
  '/confirmadas': {
    title: 'Ações confirmadas',
    question: 'O que já foi decidido no portfólio ativo?',
    task: 'Memória do aceite. Desativações confirmadas seguem para o consenso.',
  },
  '/simulacao': {
    title: 'Análise de impacto',
    question: 'O que se perde se estes SKUs saírem?',
    task: 'Leitura antes do aceite, sem promoção. Confirme a saída na Sinalização do SKU.',
  },
  '/governanca': {
    title: 'Alinhamento & governança',
    question: 'Como o PPA potencializa a produtividade de cada categoria?',
    task: 'Fora da trilha H1’27 — fórum de rotina, não etapa obrigatória.',
  },
}

function trailIndex(pathname: string) {
  if (
    pathname.startsWith('/riscos') ||
    pathname.startsWith('/sku') ||
    pathname.startsWith('/fila-sku') ||
    pathname.startsWith('/acoes') ||
    pathname.startsWith('/simulacao') ||
    pathname.startsWith('/confirmadas')
  ) {
    return 1
  }
  if (pathname.startsWith('/mpf/projecao')) return 3
  if (pathname.startsWith('/mpf')) return 2
  if (pathname === '/' || pathname.startsWith('/diagnostico')) return 0
  return -1
}

export function flowGuide(mode: ModuleMode, pathname: string): FlowGuide {
  if (pathname.startsWith('/governanca')) {
    const g = toolGuides['/governanca']!
    return {
      isJourney: false,
      title: g.title,
      audience: 'Categorias · sob validação',
      question: g.question,
      task: g.task,
      progress: 'Fora da trilha · H1’27',
    }
  }

  const tool = toolGuides[pathname]
  if (tool && trailIndex(pathname) < 0) {
    return {
      isJourney: false,
      title: tool.title,
      audience: mode === 'mpf' ? 'Apoio ao futuro' : 'Apoio ao ativo',
      question: tool.question,
      task: tool.task,
      progress: 'Neste recorte',
    }
  }

  const index = trailIndex(pathname)
  const step = index >= 0 ? saudeSteps[index]! : saudeSteps[0]!
  const next = index >= 0 ? saudeSteps[index + 1] : undefined
  const toolOnTrail = toolGuides[pathname]
  return {
    isJourney: index >= 0 && !pathname.startsWith('/sku') && !toolOnTrail,
    title: toolOnTrail?.title ?? step.title,
    audience: step.user,
    question: toolOnTrail?.question ?? step.question,
    task: toolOnTrail?.task ?? step.task,
    progress: `Etapa ${step.step} de ${saudeSteps.length}`,
    next: next ? { to: next.to, label: next.label } : undefined,
  }
}

export const saudeTrail: NavItem[] = saudeSteps.map((s) => ({
  to: s.to,
  label: s.label,
  end: s.end,
  hint: s.question,
}))

/** Profundidade da etapa Decisão — não são etapas da trilha. */
export const decisionDepthNav: NavItem[] = [
  { to: '/riscos', label: 'Sinalização do SKU', hint: 'Trabalhar SKU a SKU', end: true },
  {
    to: '/simulacao',
    label: 'Análise de impacto',
    hint: 'O que se perde se estes SKUs saírem?',
  },
  {
    to: '/confirmadas',
    label: 'Ações confirmadas',
    hint: 'O que já foi decidido no portfólio ativo?',
  },
]

export const decisionsNav: NavItem[] = []

export const optionalNav: NavItem[] = []

export function pathShowsDecisionDepth(pathname: string) {
  return (
    pathname === '/riscos' ||
    pathname.startsWith('/riscos/') ||
    pathname === '/simulacao' ||
    pathname.startsWith('/simulacao/') ||
    pathname === '/confirmadas' ||
    pathname.startsWith('/confirmadas/')
  )
}

export function journeyNavItems(): NavItem[] {
  return saudeTrail
}

export function navGroupsForMode(): NavGroup[] {
  return [{ id: 'journey', title: 'Saúde de Portfólio', items: journeyNavItems() }]
}

export function trailItemIsActive(item: NavItem, pathname: string) {
  const index = saudeTrail.findIndex((s) => s.to === item.to)
  const current = trailIndex(pathname)
  if (index < 0 || current < 0) {
    return item.end
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`)
  }
  return index === current
}

export const pathsWithoutPortfolioFilters = new Set(['/governanca', '/mpf/contexto'])

export function pathShowsPortfolioFilters(pathname: string): boolean {
  if (pathsWithoutPortfolioFilters.has(pathname)) return false
  return true
}

export function resolveStepTitle(mode: ModuleMode, pathname: string): string {
  const index = trailIndex(pathname)
  if (index >= 0) return saudeSteps[index]!.title
  if (mode === 'mpf') {
    return mpfJourney.find((s) => pathname.startsWith(s.to))?.title ?? 'MPF'
  }
  return (
    ppaJourney.find((s) =>
      s.to === '/'
        ? pathname === '/' || pathname.startsWith('/diagnostico')
        : pathname === s.to ||
          pathname.startsWith(s.to + '/') ||
          (s.id === 'decisao' && (pathname.startsWith('/sku') || pathname.startsWith('/fila-sku'))),
    )?.title ?? 'PPA'
  )
}
