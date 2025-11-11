"use client"

import { useState } from 'react'
import { Play, Heart, Star, Clock, Search, Filter, Crown, Settings, BarChart3, AlertCircle, Plus, Eye, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import SubscriptionManager from '@/components/subscription-manager'
import PremiumFeatures from '@/components/premium-features'
import { type UserSubscription, type PlanType, PLANS, checkPlanLimit } from '@/lib/subscription'

interface Anime {
  id: string
  title: string
  genre: string[]
  year: number
  episodes: number
  currentEpisode: number
  rating: number
  status: 'watching' | 'completed' | 'plan-to-watch' | 'dropped'
  description: string
  image: string
  isPremium: boolean
}

const statusConfig = {
  watching: { label: 'Assistindo', color: 'bg-blue-500', icon: Play },
  completed: { label: 'Completo', color: 'bg-green-500', icon: Eye },
  'plan-to-watch': { label: 'Pretendo Ver', color: 'bg-orange-500', icon: BookOpen },
  dropped: { label: 'Dropado', color: 'bg-red-500', icon: Clock }
}

const sampleAnimes: Anime[] = [
  {
    id: '1',
    title: 'Attack on Titan',
    genre: ['Action', 'Drama', 'Fantasy'],
    year: 2013,
    episodes: 25,
    currentEpisode: 15,
    rating: 9.0,
    status: 'watching',
    description: 'A humanidade luta pela sobrevivência contra titãs gigantes.',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
    isPremium: false
  },
  {
    id: '2',
    title: 'Demon Slayer',
    genre: ['Action', 'Supernatural'],
    year: 2019,
    episodes: 26,
    currentEpisode: 26,
    rating: 8.7,
    status: 'completed',
    description: 'Tanjiro busca uma cura para sua irmã transformada em demônio.',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&h=600&fit=crop',
    isPremium: true
  },
  {
    id: '3',
    title: 'One Piece',
    genre: ['Adventure', 'Comedy', 'Action'],
    year: 1999,
    episodes: 1000,
    currentEpisode: 0,
    rating: 9.2,
    status: 'plan-to-watch',
    description: 'Monkey D. Luffy busca o tesouro One Piece para se tornar o Rei dos Piratas.',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
    isPremium: true
  },
  {
    id: '4',
    title: 'My Hero Academia',
    genre: ['Action', 'School', 'Superhero'],
    year: 2016,
    episodes: 25,
    currentEpisode: 12,
    rating: 8.5,
    status: 'watching',
    description: 'Em um mundo onde quase todos têm superpoderes, Izuku sonha em ser um herói.',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&h=600&fit=crop',
    isPremium: false
  },
  {
    id: '5',
    title: 'Jujutsu Kaisen',
    genre: ['Action', 'Supernatural', 'School'],
    year: 2020,
    episodes: 24,
    currentEpisode: 5,
    rating: 8.8,
    status: 'dropped',
    description: 'Yuji Itadori se junta a uma escola secreta de feiticeiros para combater maldições.',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
    isPremium: true
  }
]

export default function AnimeStreamingApp() {
  const [activeTab, setActiveTab] = useState('library')
  const [subscription, setSubscription] = useState<UserSubscription>({
    plan: 'free',
    status: 'active',
    currentPeriodEnd: '2024-12-31',
    tripsUsed: 2, // usando como animesWatched
    photosUsed: 5 // usando como episodesWatched
  })

  const [animes, setAnimes] = useState<Anime[]>(sampleAnimes)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterGenre, setFilterGenre] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null)
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null)
  const [isWatchingDialog, setIsWatchingDialog] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    year: '',
    episodes: '',
    currentEpisode: '',
    rating: '',
    status: 'plan-to-watch' as Anime['status'],
    description: '',
    image: '',
    isPremium: false
  })

  const resetForm = () => {
    setFormData({
      title: '',
      genre: '',
      year: '',
      episodes: '',
      currentEpisode: '',
      rating: '',
      status: 'plan-to-watch',
      description: '',
      image: '',
      isPremium: false
    })
    setEditingAnime(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Verificar limite de animes para plano gratuito
    if (!editingAnime && !checkPlanLimit(subscription, 'maxTrips')) {
      alert('Você atingiu o limite de animes do seu plano. Faça upgrade para adicionar mais animes!')
      return
    }
    
    const animeData: Anime = {
      id: editingAnime?.id || Date.now().toString(),
      title: formData.title,
      genre: formData.genre.split(',').map(g => g.trim()),
      year: parseInt(formData.year),
      episodes: parseInt(formData.episodes),
      currentEpisode: parseInt(formData.currentEpisode) || 0,
      rating: parseFloat(formData.rating) || 0,
      status: formData.status,
      description: formData.description,
      image: formData.image || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
      isPremium: formData.isPremium
    }

    if (editingAnime) {
      setAnimes(animes.map(anime => anime.id === editingAnime.id ? animeData : anime))
    } else {
      setAnimes([...animes, animeData])
      setSubscription(prev => ({ ...prev, tripsUsed: prev.tripsUsed + 1 }))
    }

    resetForm()
    setIsDialogOpen(false)
  }

  const handleEdit = (anime: Anime) => {
    setEditingAnime(anime)
    setFormData({
      title: anime.title,
      genre: anime.genre.join(', '),
      year: anime.year.toString(),
      episodes: anime.episodes.toString(),
      currentEpisode: anime.currentEpisode.toString(),
      rating: anime.rating.toString(),
      status: anime.status,
      description: anime.description,
      image: anime.image,
      isPremium: anime.isPremium
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setAnimes(animes.filter(anime => anime.id !== id))
    setSubscription(prev => ({ ...prev, tripsUsed: Math.max(0, prev.tripsUsed - 1) }))
  }

  const handleWatch = (anime: Anime) => {
    if (anime.isPremium && subscription.plan === 'free') {
      alert('Este anime é premium! Faça upgrade para assistir conteúdo premium.')
      return
    }
    setSelectedAnime(anime)
    setIsWatchingDialog(true)
  }

  const updateEpisodeProgress = (animeId: string, newEpisode: number) => {
    setAnimes(animes.map(anime => 
      anime.id === animeId 
        ? { ...anime, currentEpisode: newEpisode, status: newEpisode >= anime.episodes ? 'completed' : anime.status }
        : anime
    ))
    setSubscription(prev => ({ ...prev, photosUsed: prev.photosUsed + 1 }))
  }

  const handlePlanChange = (newPlan: PlanType) => {
    setSubscription(prev => ({
      ...prev,
      plan: newPlan,
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }))
    alert(`Parabéns! Você agora tem o plano ${PLANS[newPlan].name}! 🎉`)
  }

  const filteredAnimes = animes.filter(anime => {
    const matchesSearch = anime.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesGenre = filterGenre === 'all' || anime.genre.some(g => g.toLowerCase() === filterGenre.toLowerCase())
    const matchesStatus = filterStatus === 'all' || anime.status === filterStatus
    return matchesSearch && matchesGenre && matchesStatus
  })

  const canAddAnime = checkPlanLimit(subscription, 'maxTrips')
  const currentPlan = PLANS[subscription.plan]
  const allGenres = [...new Set(animes.flatMap(anime => anime.genre))]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Play className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">AniVibe Pro</h1>
            <div className="flex items-center gap-2 ml-4">
              <Crown className="w-5 h-5 text-purple-400" />
              <Badge className={`${
                subscription.plan === 'free' ? 'bg-gray-700 text-gray-200' :
                subscription.plan === 'premium' ? 'bg-purple-600 text-white' :
                'bg-blue-600 text-white'
              }`}>
                {currentPlan.name}
              </Badge>
            </div>
          </div>
          <p className="text-lg text-gray-300">Sua plataforma de streaming de animes favorita</p>
        </div>

        {/* Plan Limit Warning */}
        {subscription.plan === 'free' && animes.length >= currentPlan.limits.maxTrips && (
          <Alert className="mb-6 border-orange-500 bg-orange-900/20">
            <AlertCircle className="h-4 w-4 text-orange-400" />
            <AlertDescription className="text-orange-200">
              Você atingiu o limite de {currentPlan.limits.maxTrips} animes do plano gratuito. 
              <Button 
                variant="link" 
                className="p-0 h-auto ml-1 text-orange-400 font-medium"
                onClick={() => setActiveTab('subscription')}
              >
                Faça upgrade para adicionar mais animes!
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-slate-800 border-slate-700">
            <TabsTrigger value="library" className="flex items-center gap-2 data-[state=active]:bg-purple-600">
              <BookOpen className="w-4 h-4" />
              Minha Lista
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2 data-[state=active]:bg-purple-600">
              <BarChart3 className="w-4 h-4" />
              Funcionalidades
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center gap-2 data-[state=active]:bg-purple-600">
              <Crown className="w-4 h-4" />
              Planos
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-purple-600">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          {/* Library Tab */}
          <TabsContent value="library" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-500/20 rounded-full">
                      <Play className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {animes.filter(a => a.status === 'watching').length}
                      </p>
                      <p className="text-sm text-gray-400">Assistindo</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-green-500/20 rounded-full">
                      <Eye className="w-6 h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {animes.filter(a => a.status === 'completed').length}
                      </p>
                      <p className="text-sm text-gray-400">Completos</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-orange-500/20 rounded-full">
                      <BookOpen className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {animes.filter(a => a.status === 'plan-to-watch').length}
                      </p>
                      <p className="text-sm text-gray-400">Pretendo Ver</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-500/20 rounded-full">
                      <Crown className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {animes.filter(a => a.isPremium).length}
                      </p>
                      <p className="text-sm text-gray-400">Premium</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Input
                  placeholder="Buscar animes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-gray-400"
                />
              </div>
              <Select value={filterGenre} onValueChange={setFilterGenre}>
                <SelectTrigger className="w-full sm:w-48 bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Gênero" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">Todos os Gêneros</SelectItem>
                  {allGenres.map(genre => (
                    <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-48 bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="watching">Assistindo</SelectItem>
                  <SelectItem value="completed">Completo</SelectItem>
                  <SelectItem value="plan-to-watch">Pretendo Ver</SelectItem>
                  <SelectItem value="dropped">Dropado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Add Anime Button */}
            <div className="flex justify-end mb-6">
              <Dialog open={isDialogOpen} onOpenChange={(open) => {
                setIsDialogOpen(open)
                if (!open) resetForm()
              }}>
                <DialogTrigger asChild>
                  <Button 
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    disabled={!canAddAnime && !editingAnime}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Anime
                    {!canAddAnime && (
                      <Crown className="w-4 h-4 ml-2" />
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md bg-slate-800 border-slate-700 text-white">
                  <DialogHeader>
                    <DialogTitle>
                      {editingAnime ? 'Editar Anime' : 'Adicionar Anime'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="title">Título</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="Ex: Attack on Titan"
                        className="bg-slate-700 border-slate-600"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="genre">Gêneros (separados por vírgula)</Label>
                      <Input
                        id="genre"
                        value={formData.genre}
                        onChange={(e) => setFormData({...formData, genre: e.target.value})}
                        placeholder="Ex: Action, Drama, Fantasy"
                        className="bg-slate-700 border-slate-600"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="year">Ano</Label>
                        <Input
                          id="year"
                          type="number"
                          value={formData.year}
                          onChange={(e) => setFormData({...formData, year: e.target.value})}
                          placeholder="2023"
                          className="bg-slate-700 border-slate-600"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="episodes">Episódios</Label>
                        <Input
                          id="episodes"
                          type="number"
                          value={formData.episodes}
                          onChange={(e) => setFormData({...formData, episodes: e.target.value})}
                          placeholder="24"
                          className="bg-slate-700 border-slate-600"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="currentEpisode">Episódio Atual</Label>
                        <Input
                          id="currentEpisode"
                          type="number"
                          value={formData.currentEpisode}
                          onChange={(e) => setFormData({...formData, currentEpisode: e.target.value})}
                          placeholder="0"
                          className="bg-slate-700 border-slate-600"
                        />
                      </div>
                      <div>
                        <Label htmlFor="rating">Nota (0-10)</Label>
                        <Input
                          id="rating"
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          value={formData.rating}
                          onChange={(e) => setFormData({...formData, rating: e.target.value})}
                          placeholder="8.5"
                          className="bg-slate-700 border-slate-600"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select value={formData.status} onValueChange={(value: Anime['status']) => setFormData({...formData, status: value})}>
                        <SelectTrigger className="bg-slate-700 border-slate-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="plan-to-watch">Pretendo Ver</SelectItem>
                          <SelectItem value="watching">Assistindo</SelectItem>
                          <SelectItem value="completed">Completo</SelectItem>
                          <SelectItem value="dropped">Dropado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Breve descrição do anime..."
                        className="bg-slate-700 border-slate-600"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button type="submit" className="flex-1 bg-purple-600 hover:bg-purple-700">
                        {editingAnime ? 'Atualizar' : 'Adicionar'} Anime
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsDialogOpen(false)}
                        className="border-slate-600 text-white hover:bg-slate-700"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Animes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAnimes.map((anime) => {
                const StatusIcon = statusConfig[anime.status].icon
                const progress = anime.episodes > 0 ? (anime.currentEpisode / anime.episodes) * 100 : 0
                
                return (
                  <Card key={anime.id} className="bg-slate-800/90 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 border-slate-700 group">
                    <div className="relative">
                      <img 
                        src={anime.image} 
                        alt={anime.title}
                        className="w-full h-64 object-cover rounded-t-lg"
                      />
                      {anime.isPremium && (
                        <Badge className="absolute top-2 right-2 bg-purple-600 text-white">
                          <Crown className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-lg flex items-center justify-center">
                        <Button
                          onClick={() => handleWatch(anime)}
                          className="bg-purple-600 hover:bg-purple-700 text-white"
                          disabled={anime.isPremium && subscription.plan === 'free'}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          {anime.isPremium && subscription.plan === 'free' ? 'Premium' : 'Assistir'}
                        </Button>
                      </div>
                    </div>
                    
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg font-semibold text-white mb-2 line-clamp-1">
                            {anime.title}
                          </CardTitle>
                          <div className="flex items-center gap-2 text-gray-400 mb-2">
                            <span className="text-sm">{anime.year}</span>
                            <span>•</span>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-400" />
                              <span className="text-sm">{anime.rating}</span>
                            </div>
                          </div>
                        </div>
                        <Badge className={`${statusConfig[anime.status].color} text-white`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig[anime.status].label}
                        </Badge>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1">
                          {anime.genre.slice(0, 3).map(genre => (
                            <Badge key={genre} variant="outline" className="text-xs border-slate-600 text-gray-300">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm text-gray-400">
                            <span>Progresso</span>
                            <span>{anime.currentEpisode}/{anime.episodes}</span>
                          </div>
                          <Progress value={progress} className="h-2 bg-slate-700" />
                        </div>

                        <p className="text-sm text-gray-400 line-clamp-2">
                          {anime.description}
                        </p>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(anime)}
                            className="flex-1 border-slate-600 text-white hover:bg-slate-700"
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(anime.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-900/20 border-slate-600"
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {filteredAnimes.length === 0 && (
              <div className="text-center py-12">
                <Play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  {searchTerm || filterGenre !== 'all' || filterStatus !== 'all' 
                    ? 'Nenhum anime encontrado' 
                    : 'Nenhum anime na sua lista'
                  }
                </h3>
                <p className="text-gray-500 mb-6">
                  {searchTerm || filterGenre !== 'all' || filterStatus !== 'all'
                    ? 'Tente ajustar os filtros de busca'
                    : 'Comece adicionando seus animes favoritos!'
                  }
                </p>
                {!searchTerm && filterGenre === 'all' && filterStatus === 'all' && (
                  <Button 
                    onClick={() => setIsDialogOpen(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    disabled={!canAddAnime}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Primeiro Anime
                  </Button>
                )}
              </div>
            )}
          </TabsContent>

          {/* Premium Features Tab */}
          <TabsContent value="features">
            <PremiumFeatures 
              trips={animes}
              subscription={subscription}
              onUpgrade={() => setActiveTab('subscription')}
            />
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription">
            <SubscriptionManager 
              currentSubscription={subscription}
              onPlanChange={handlePlanChange}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Configurações</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2 text-white">Preferências de Reprodução</h3>
                    <p className="text-sm text-gray-400">
                      Configurações de qualidade, legendas e outras preferências estarão disponíveis em breve.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2 text-white">Dados</h3>
                    <p className="text-sm text-gray-400 mb-3">
                      Gerencie seus dados e privacidade.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="border-slate-600 text-white hover:bg-slate-700">
                        Exportar Lista
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-900/20 border-slate-600">
                        Excluir Conta
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Watch Dialog */}
        <Dialog open={isWatchingDialog} onOpenChange={setIsWatchingDialog}>
          <DialogContent className="max-w-4xl bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {selectedAnime?.title} - Episódio {(selectedAnime?.currentEpisode || 0) + 1}
              </DialogTitle>
            </DialogHeader>
            
            {selectedAnime && (
              <div className="space-y-4">
                <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                    <p className="text-gray-400">Player de vídeo seria implementado aqui</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Episódio {selectedAnime.currentEpisode + 1} de {selectedAnime.episodes}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedAnime.title}</h3>
                    <p className="text-gray-400">Episódio {selectedAnime.currentEpisode + 1}: Título do Episódio</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        updateEpisodeProgress(selectedAnime.id, selectedAnime.currentEpisode + 1)
                        setIsWatchingDialog(false)
                      }}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      Marcar como Assistido
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsWatchingDialog(false)}
                      className="border-slate-600 text-white hover:bg-slate-700"
                    >
                      Fechar
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}