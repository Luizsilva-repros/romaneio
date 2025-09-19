"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Upload, FileText, Truck, Database, Hash } from "lucide-react"
import UploadDialog from "./components/upload-dialog"
import SearchResults from "./components/search-results"
import MobileUpload from "./components/mobile-upload"
import RomaneioDetails from "./components/romaneio-details"

// Interface para os dados extraídos
interface OrdemServico {
  id: number
  os: string
  rep: string
  cliente: string
  endereco: string
  cep: string
  bairro: string
  cidade: string
  contato: string
  setor: string
  local: string
  volume: number
  produtos: Array<{ qtd: number; produto: string; nf: string; serie: string; observacao?: string }>
  entregue: boolean
  assinatura?: string
  dataEntrega?: string
  documentoRecebedor?: string
  posicao: number
}

interface RomaneioData {
  id: string
  numeroRomaneio: string
  data: string
  status: string
  pdfUrl: string
  pdfName: string
  uploadDate: string
  ordens: OrdemServico[]
  textoExtraido?: string
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRomaneio, setSelectedRomaneio] = useState<RomaneioData | null>(null)
  const [romaneios, setRomaneios] = useState<RomaneioData[]>([])
  const [filteredRomaneios, setFilteredRomaneios] = useState<RomaneioData[]>([])

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    const savedRomaneios = localStorage.getItem("romaneios-ged")
    if (savedRomaneios) {
      try {
        const parsed = JSON.parse(savedRomaneios)
        setRomaneios(parsed)
        setFilteredRomaneios(parsed)
      } catch (error) {
        console.error("Erro ao carregar dados:", error)
        setRomaneios([])
        setFilteredRomaneios([])
      }
    }
  }, [])

  // Salvar no localStorage sempre que romaneios mudarem
  useEffect(() => {
    localStorage.setItem("romaneios-ged", JSON.stringify(romaneios))
  }, [romaneios])

  // Função para atualizar status automaticamente baseado nas entregas
  const updateRomaneioStatus = (romaneio: RomaneioData): RomaneioData => {
    const ordensEntregues = romaneio.ordens.filter((ordem) => ordem.entregue).length
    const totalOrdens = romaneio.ordens.length

    let status = "Pendente"
    if (ordensEntregues === totalOrdens && totalOrdens > 0) {
      status = "Entregue"
    } else if (ordensEntregues > 0) {
      status = "Parcial"
    }

    return { ...romaneio, status }
  }

  const handleSearch = (term: string) => {
    setSearchTerm(term)
    if (!term) {
      setFilteredRomaneios(romaneios)
      return
    }

    const filtered = romaneios.filter((romaneio) => {
      const searchLower = term.toLowerCase()
      return (
        romaneio.numeroRomaneio.toLowerCase().includes(searchLower) ||
        romaneio.ordens.some(
          (ordem) =>
            ordem.os.toLowerCase().includes(searchLower) ||
            ordem.rep.toLowerCase().includes(searchLower) ||
            ordem.cliente.toLowerCase().includes(searchLower) ||
            ordem.contato.toLowerCase().includes(searchLower) ||
            ordem.endereco.toLowerCase().includes(searchLower) ||
            ordem.cidade.toLowerCase().includes(searchLower) ||
            ordem.setor.toLowerCase().includes(searchLower) ||
            ordem.produtos.some((produto) => produto.produto.toLowerCase().includes(searchLower)),
        )
      )
    })
    setFilteredRomaneios(filtered)
  }

  const handleNewRomaneio = (newRomaneio: RomaneioData) => {
    const romaneioWithStatus = updateRomaneioStatus(newRomaneio)
    const updatedRomaneios = [...romaneios, romaneioWithStatus]
    setRomaneios(updatedRomaneios)
    setFilteredRomaneios(updatedRomaneios)
  }

  const handleUpdateRomaneio = (updatedRomaneio: RomaneioData) => {
    const romaneioWithStatus = updateRomaneioStatus(updatedRomaneio)
    const updatedRomaneios = romaneios.map((r) => (r.id === romaneioWithStatus.id ? romaneioWithStatus : r))
    setRomaneios(updatedRomaneios)
    setFilteredRomaneios(updatedRomaneios)

    // Atualizar o romaneio selecionado se for o mesmo
    if (selectedRomaneio && selectedRomaneio.id === romaneioWithStatus.id) {
      setSelectedRomaneio(romaneioWithStatus)
    }
  }

  const handleDeleteRomaneio = (romaneioId: string) => {
    const updatedRomaneios = romaneios.filter((r) => r.id !== romaneioId)
    setRomaneios(updatedRomaneios)
    setFilteredRomaneios(updatedRomaneios)

    // Fechar detalhes se o romaneio excluído estava sendo visualizado
    if (selectedRomaneio && selectedRomaneio.id === romaneioId) {
      setSelectedRomaneio(null)
    }
  }

  const handleStatusChange = (romaneioId: string, newStatus: string) => {
    const updatedRomaneios = romaneios.map((r) => (r.id === romaneioId ? { ...r, status: newStatus } : r))
    setRomaneios(updatedRomaneios)
    setFilteredRomaneios(updatedRomaneios)

    // Atualizar o romaneio selecionado se for o mesmo
    if (selectedRomaneio && selectedRomaneio.id === romaneioId) {
      setSelectedRomaneio({ ...selectedRomaneio, status: newStatus })
    }
  }

  // Calcular estatísticas
  const totalOrdens = romaneios.reduce((acc, r) => acc + r.ordens.length, 0)
  const totalEntregues = romaneios.reduce((acc, r) => acc + r.ordens.filter((o) => o.entregue).length, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">GED Romaneios</h1>
                <p className="text-sm text-gray-600">Sistema Simplificado - Uma página por indexação</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-green-600 border-green-600">
                <Database className="h-3 w-3 mr-1" />
                {romaneios.length} Romaneios
              </Badge>
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                <Hash className="h-3 w-3 mr-1" />
                {totalOrdens} OS
              </Badge>
              <Badge variant="outline" className="text-purple-600 border-purple-600">
                ✅ {totalEntregues} Entregues
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="search" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="search" className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <span>Buscar</span>
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center space-x-2">
              <Upload className="h-4 w-4" />
              <span>Upload</span>
            </TabsTrigger>
            <TabsTrigger value="mobile" className="flex items-center space-x-2">
              <Truck className="h-4 w-4" />
              <span>Mobile</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="h-5 w-5" />
                  <span>Buscar Romaneios</span>
                </CardTitle>
                <CardDescription>
                  Pesquise por número do romaneio, OS, REP, cliente, endereço, contato, produto ou qualquer informação.
                  Sistema com indexação simples.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Digite qualquer informação do romaneio..."
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={() => handleSearch(searchTerm)}>
                    <Search className="h-4 w-4 mr-2" />
                    Buscar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <SearchResults
              romaneios={filteredRomaneios}
              onSelectRomaneio={setSelectedRomaneio}
              onDeleteRomaneio={handleDeleteRomaneio}
              onStatusChange={handleStatusChange}
            />
          </TabsContent>

          <TabsContent value="upload">
            <UploadDialog onNewRomaneio={handleNewRomaneio} />
          </TabsContent>

          <TabsContent value="mobile">
            <MobileUpload romaneios={romaneios} onUpdateRomaneio={handleUpdateRomaneio} />
          </TabsContent>
        </Tabs>

        {selectedRomaneio && (
          <RomaneioDetails
            romaneio={selectedRomaneio}
            onClose={() => setSelectedRomaneio(null)}
            onUpdate={handleUpdateRomaneio}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>
    </div>
  )
}
