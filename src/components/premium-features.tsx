"use client"

import { Crown, Play, Download, Star, BarChart3, Users, Shield, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { type UserSubscription, PLANS } from '@/lib/subscription'

interface PremiumFeaturesProps {
  trips: any[] // animes
  subscription: UserSubscription
  onUpgrade: () => void
}

export default function PremiumFeatures({ trips: animes, subscription, onUpgrade }: PremiumFeaturesProps) {
  const currentPlan = PLANS[subscription.plan]
  const isPremium = subscription.plan !== 'free'
  
  const watchingAnimes = animes.filter(anime => anime.status === 'watching').length
  const completedAnimes = animes.filter(anime => anime.status === 'completed').length
  const premiumAnimes = animes.filter(anime => anime.isPremium).length
  const totalEpisodes = animes.reduce((sum, anime) => sum + anime.currentEpisode, 0)

  const features = [
    {
      icon: Crown,
      title: 'Catálogo Premium',
      description: 'Acesso a mais de 1000+ animes exclusivos',
      available: isPremium,
      highlight: true
    },
    {
      icon: Play,
      title: 'Qualidade 4K/8K',
      description: 'Streaming em ultra alta definição',
      available: isPremium,
      highlight: false
    },
    {
      icon: Download,
      title: 'Download Offline',
      description: 'Baixe episódios para assistir sem internet',
      available: isPremium,
      highlight: false
    },
    {
      icon: Shield,
      title: 'Sem Anúncios',
      description: 'Experiência de streaming sem interrupções',
      available: isPremium,
      highlight: false
    },
    {
      icon: Users,
      title: 'Contas Família',
      description: 'Compartilhe com até 5 membros da família',
      available: subscription.plan === 'pro',
      highlight: false
    },
    {
      icon: Zap,
      title: 'Lançamentos Antecipados',
      description: 'Acesso antecipado aos novos episódios',
      available: subscription.plan === 'pro',
      highlight: false
    }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/20 rounded-full">
                <Play className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{watchingAnimes}</p>
                <p className="text-sm text-gray-400">Assistindo</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-500/20 rounded-full">
                <Star className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{completedAnimes}</p>
                <p className="text-sm text-gray-400">Completos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/20 rounded-full">
                <Crown className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{premiumAnimes}</p>
                <p className="text-sm text-gray-400">Premium</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-500/20 rounded-full">
                <BarChart3 className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{totalEpisodes}</p>
                <p className="text-sm text-gray-400">Episódios</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Progress */}
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Uso do Plano Atual</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Animes na Lista</span>
              <span className="text-white">
                {subscription.tripsUsed}/{currentPlan.limits.maxTrips === -1 ? '∞' : currentPlan.limits.maxTrips}
              </span>
            </div>
            <Progress 
              value={currentPlan.limits.maxTrips === -1 ? 0 : (subscription.tripsUsed / currentPlan.limits.maxTrips) * 100} 
              className="h-2 bg-slate-700"
            />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Episódios Assistidos (Este Mês)</span>
              <span className="text-white">
                {subscription.photosUsed}/{currentPlan.limits.maxPhotos === -1 ? '∞' : currentPlan.limits.maxPhotos}
              </span>
            </div>
            <Progress 
              value={currentPlan.limits.maxPhotos === -1 ? 0 : (subscription.photosUsed / currentPlan.limits.maxPhotos) * 100} 
              className="h-2 bg-slate-700"
            />
          </div>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <Card 
              key={index} 
              className={`border-slate-700 transition-all duration-300 ${
                feature.available 
                  ? 'bg-slate-800/50 hover:shadow-lg' 
                  : 'bg-slate-800/30 opacity-60'
              } ${
                feature.highlight && feature.available 
                  ? 'ring-2 ring-purple-500/50' 
                  : ''
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-full ${
                    feature.available 
                      ? feature.highlight 
                        ? 'bg-purple-500/20' 
                        : 'bg-slate-700/50'
                      : 'bg-slate-700/30'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      feature.available 
                        ? feature.highlight 
                          ? 'text-purple-400' 
                          : 'text-gray-300'
                        : 'text-gray-500'
                    }`} />
                  </div>
                  {feature.available ? (
                    <Badge className="bg-green-600 text-white">
                      Ativo
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-gray-600 text-gray-400">
                      Premium
                    </Badge>
                  )}
                </div>
                <CardTitle className={`text-lg ${
                  feature.available ? 'text-white' : 'text-gray-400'
                }`}>
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-sm ${
                  feature.available ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Upgrade CTA */}
      {!isPremium && (
        <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/50">
          <CardContent className="p-8 text-center">
            <Crown className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">
              Desbloqueie Todo o Potencial do AnimeStream
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Acesse mais de 1000+ animes premium, qualidade 4K, downloads offline e muito mais. 
              Transforme sua experiência de streaming hoje mesmo!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={onUpgrade}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-3 text-lg"
              >
                <Crown className="w-5 h-5 mr-2" />
                Fazer Upgrade Agora
              </Button>
              <div className="text-sm text-gray-400">
                A partir de €12.99/mês • Cancele quando quiser
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Premium Benefits */}
      {isPremium && (
        <Card className="bg-gradient-to-r from-green-900/30 to-blue-900/30 border-green-500/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Crown className="w-8 h-8 text-green-400" />
              <div>
                <h3 className="text-xl font-bold text-white">
                  Parabéns! Você é {currentPlan.name}
                </h3>
                <p className="text-green-400">
                  Aproveitando todos os benefícios premium
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4 bg-slate-800/30 rounded-lg">
                <Crown className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="font-semibold text-white">Catálogo Completo</p>
                <p className="text-sm text-gray-400">1000+ animes premium</p>
              </div>
              <div className="text-center p-4 bg-slate-800/30 rounded-lg">
                <Play className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <p className="font-semibold text-white">Qualidade Superior</p>
                <p className="text-sm text-gray-400">Streaming em 4K/8K</p>
              </div>
              <div className="text-center p-4 bg-slate-800/30 rounded-lg">
                <Download className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="font-semibold text-white">Offline</p>
                <p className="text-sm text-gray-400">Downloads ilimitados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}