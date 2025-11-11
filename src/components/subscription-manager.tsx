"use client"

import { useState } from 'react'
import { Crown, Check, Zap, Users, Star, Play, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PLANS, type PlanType, type UserSubscription, formatPrice } from '@/lib/subscription'

interface SubscriptionManagerProps {
  currentSubscription: UserSubscription
  onPlanChange: (plan: PlanType) => void
}

export default function SubscriptionManager({ currentSubscription, onPlanChange }: SubscriptionManagerProps) {
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('premium')

  const handleUpgrade = () => {
    onPlanChange(selectedPlan)
    setShowUpgrade(false)
  }

  const getPlanIcon = (planId: PlanType) => {
    switch (planId) {
      case 'free':
        return <Star className="w-5 h-5" />
      case 'premium':
        return <Crown className="w-5 h-5" />
      case 'pro':
        return <Zap className="w-5 h-5" />
    }
  }

  const getPlanColor = (planId: PlanType) => {
    switch (planId) {
      case 'free':
        return 'text-gray-400'
      case 'premium':
        return 'text-purple-400'
      case 'pro':
        return 'text-blue-400'
    }
  }

  const currentPlan = PLANS[currentSubscription.plan]

  return (
    <>
      {/* Current Plan Status */}
      <Card className="bg-gradient-to-r from-slate-800/90 to-purple-900/50 border-slate-700 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-full bg-slate-700/50 ${getPlanColor(currentSubscription.plan)}`}>
                {getPlanIcon(currentSubscription.plan)}
              </div>
              <div>
                <CardTitle className="text-lg text-white">
                  Plano {currentPlan.name}
                  {currentSubscription.plan !== 'free' && (
                    <Badge className="ml-2 bg-green-600 text-white">
                      Ativo
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-sm text-gray-300">
                  {currentSubscription.plan === 'free' 
                    ? 'Aproveite os animes gratuitos disponíveis'
                    : `Renovação em ${new Date(currentSubscription.currentPeriodEnd).toLocaleDateString('pt-BR')}`
                  }
                </p>
              </div>
            </div>
            {currentSubscription.plan === 'free' && (
              <Button 
                onClick={() => setShowUpgrade(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              >
                <Crown className="w-4 h-4 mr-2" />
                Fazer Upgrade
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-slate-700/30 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Play className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-2xl font-bold text-white">
                {currentPlan.limits.maxTrips === -1 ? '∞' : `${currentSubscription.tripsUsed}/${currentPlan.limits.maxTrips}`}
              </p>
              <p className="text-xs text-gray-400">Animes na Lista</p>
            </div>
            
            <div className="text-center p-4 bg-slate-700/30 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Eye className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-white">
                {currentPlan.limits.maxPhotos === -1 ? '∞' : `${currentSubscription.photosUsed}/${currentPlan.limits.maxPhotos}`}
              </p>
              <p className="text-xs text-gray-400">Episódios/Mês</p>
            </div>
            
            <div className="text-center p-4 bg-slate-700/30 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-2xl font-bold text-white">
                {currentPlan.limits.collaborators === -1 ? '∞' : currentPlan.limits.collaborators}
              </p>
              <p className="text-xs text-gray-400">Contas Família</p>
            </div>
            
            <div className="text-center p-4 bg-slate-700/30 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-yellow-400" />
              </div>
              <p className="text-2xl font-bold text-white">
                {currentSubscription.plan === 'free' ? '0' : currentSubscription.plan === 'premium' ? '500+' : '1000+'}
              </p>
              <p className="text-xs text-gray-400">Animes Premium</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Dialog */}
      <Dialog open={showUpgrade} onOpenChange={setShowUpgrade}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-slate-900 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-3xl text-center mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Escolha seu Plano AnimeStream
            </DialogTitle>
            <p className="text-gray-400 text-center">
              Desbloqueie todo o catálogo de animes e funcionalidades premium
            </p>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {Object.values(PLANS).map((plan) => (
              <Card 
                key={plan.id}
                className={`relative cursor-pointer transition-all duration-300 hover:shadow-2xl border-slate-700 ${
                  selectedPlan === plan.id 
                    ? 'ring-2 ring-purple-500 shadow-2xl bg-slate-800/90' 
                    : 'hover:shadow-xl bg-slate-800/50'
                } ${
                  plan.popular ? 'border-purple-500 bg-gradient-to-b from-purple-900/20 to-slate-800/90' : ''
                }`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 text-sm font-medium">
                      ⭐ Mais Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto p-4 rounded-full bg-slate-700/50 ${getPlanColor(plan.id)} mb-4`}>
                    {getPlanIcon(plan.id)}
                  </div>
                  <CardTitle className="text-2xl text-white">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-white">
                      {plan.price === 0 ? 'Grátis' : formatPrice(plan.price)}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-gray-400 text-sm">/mês</span>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span className="text-sm text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="space-y-3 text-xs text-gray-400 mb-6 p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex justify-between">
                      <span>Animes na lista:</span>
                      <span className="font-medium text-white">
                        {plan.limits.maxTrips === -1 ? 'Ilimitados' : plan.limits.maxTrips}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Episódios/mês:</span>
                      <span className="font-medium text-white">
                        {plan.limits.maxPhotos === -1 ? 'Ilimitados' : plan.limits.maxPhotos}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conteúdo premium:</span>
                      <span className="font-medium text-white">
                        {plan.id === 'free' ? 'Não' : 'Sim'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Qualidade:</span>
                      <span className="font-medium text-white">
                        {plan.id === 'free' ? 'SD' : plan.id === 'premium' ? 'HD/4K' : 'HD/4K/8K'}
                      </span>
                    </div>
                  </div>
                  
                  {currentSubscription.plan === plan.id ? (
                    <Button disabled className="w-full bg-slate-600 text-gray-400">
                      Plano Atual
                    </Button>
                  ) : (
                    <Button 
                      variant={selectedPlan === plan.id ? "default" : "outline"}
                      className={`w-full ${
                        selectedPlan === plan.id 
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white'
                          : 'border-slate-600 text-white hover:bg-slate-700'
                      }`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {plan.price === 0 ? 'Manter Gratuito' : 'Selecionar Plano'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          
          {selectedPlan !== currentSubscription.plan && selectedPlan !== 'free' && (
            <div className="flex gap-3 mt-8 p-6 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="flex-1">
                <h3 className="font-semibold text-white mb-2">
                  Upgrade para {PLANS[selectedPlan].name}
                </h3>
                <p className="text-sm text-gray-400">
                  Acesso imediato a todo o catálogo premium e funcionalidades avançadas
                </p>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={handleUpgrade}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Confirmar Upgrade
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowUpgrade(false)}
                  className="border-slate-600 text-white hover:bg-slate-700"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}