export type PlanType = 'free' | 'premium' | 'pro'

export interface Plan {
  id: PlanType
  name: string
  price: number
  interval: 'month' | 'year'
  features: string[]
  limits: {
    maxTrips: number // usando como maxAnimes
    maxPhotos: number // usando como maxEpisodesPerMonth
    exportFormats: string[]
    advancedReports: boolean
    collaborators: number
    cloudStorage: string
  }
  popular?: boolean
}

export const PLANS: Record<PlanType, Plan> = {
  free: {
    id: 'free',
    name: 'Gratuito',
    price: 0,
    interval: 'month',
    features: [
      'Até 5 animes na lista',
      'Animes básicos gratuitos',
      'Progresso de episódios',
      'Listas personalizadas'
    ],
    limits: {
      maxTrips: 5, // máximo de animes
      maxPhotos: 50, // máximo de episódios por mês
      exportFormats: [],
      advancedReports: false,
      collaborators: 0,
      cloudStorage: '100MB'
    }
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 12.99,
    interval: 'month',
    features: [
      'Animes ilimitados na lista',
      'Acesso a conteúdo premium',
      'Qualidade HD/4K',
      'Download para offline',
      'Sem anúncios',
      'Estatísticas avançadas',
      'Suporte prioritário'
    ],
    limits: {
      maxTrips: -1, // animes ilimitados
      maxPhotos: 500, // episódios por mês
      exportFormats: ['pdf', 'csv'],
      advancedReports: true,
      collaborators: 3,
      cloudStorage: '5GB'
    },
    popular: true
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 19.99,
    interval: 'month',
    features: [
      'Tudo do Premium',
      'Acesso antecipado a lançamentos',
      'Múltiplas contas (família)',
      'Streaming simultâneo ilimitado',
      'API personalizada',
      'Backup automático de listas',
      'Análises detalhadas',
      'Suporte 24/7'
    ],
    limits: {
      maxTrips: -1, // animes ilimitados
      maxPhotos: -1, // episódios ilimitados
      exportFormats: ['pdf', 'csv', 'json', 'excel'],
      advancedReports: true,
      collaborators: -1, // contas familiares ilimitadas
      cloudStorage: '50GB'
    }
  }
}

export interface UserSubscription {
  plan: PlanType
  status: 'active' | 'canceled' | 'expired'
  currentPeriodEnd: string
  tripsUsed: number // usando como animesInList
  photosUsed: number // usando como episodesWatchedThisMonth
}

export const checkPlanLimit = (subscription: UserSubscription, limitType: keyof Plan['limits']): boolean => {
  const plan = PLANS[subscription.plan]
  const limit = plan.limits[limitType]
  
  if (limit === -1) return true // ilimitado
  
  switch (limitType) {
    case 'maxTrips': // maxAnimes
      return subscription.tripsUsed < (limit as number)
    case 'maxPhotos': // maxEpisodesPerMonth
      return subscription.photosUsed < (limit as number)
    default:
      return true
  }
}

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price)
}