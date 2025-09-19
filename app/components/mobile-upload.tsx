"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Smartphone, Camera, CheckCircle, MapPin, User, FileText } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface MobileUploadProps {
  romaneios: any[]
  onUpdateRomaneio: (romaneio: any) => void
}

export default function MobileUpload({ romaneios, onUpdateRomaneio }: MobileUploadProps) {
  const [selectedOrdem, setSelectedOrdem] = useState("")
  const [uploadedPhoto, setUploadedPhoto] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [receiverData, setReceiverData] = useState({
    name: "",
    document: "",
  })

  // Buscar ordens pendentes de todos os romaneios
  const pendingOrdens = romaneios.flatMap((romaneio) =>
    romaneio.ordens
      .filter((ordem: any) => !ordem.entregue)
      .map((ordem: any) => ({
        ...ordem,
        romaneioId: romaneio.id,
        numeroRomaneio: romaneio.numeroRomaneio,
      })),
  )

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      setUploadedPhoto(files[0])
    }
  }

  const handleSubmit = async () => {
    if (!selectedOrdem || !uploadedPhoto || !receiverData.name) return

    setUploading(true)

    // Encontrar a ordem selecionada
    const selectedOrdemData = pendingOrdens.find((ordem) => ordem.os === selectedOrdem)
    if (!selectedOrdemData) return

    // Simular upload
    setTimeout(() => {
      // Atualizar o romaneio com a entrega confirmada
      const updatedRomaneio = romaneios.find((r) => r.id === selectedOrdemData.romaneioId)
      if (updatedRomaneio) {
        const updatedOrdens = updatedRomaneio.ordens.map((ordem: any) =>
          ordem.os === selectedOrdem
            ? {
                ...ordem,
                entregue: true,
                assinatura: receiverData.name,
                documentoRecebedor: receiverData.document,
                dataEntrega: new Date().toLocaleString("pt-BR"),
                fotoAssinatura: URL.createObjectURL(uploadedPhoto),
              }
            : ordem,
        )

        const updatedRomaneioData = {
          ...updatedRomaneio,
          ordens: updatedOrdens,
        }

        onUpdateRomaneio(updatedRomaneioData)
      }

      setUploading(false)
      setUploadSuccess(true)

      setTimeout(() => {
        setUploadSuccess(false)
        setSelectedOrdem("")
        setUploadedPhoto(null)
        setReceiverData({ name: "", document: "" })
      }, 3000)
    }, 2000)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5" />
            <span>Upload Mobile - Motorista</span>
          </CardTitle>
          <CardDescription>
            Interface otimizada para motoristas anexarem comprovantes de entrega via celular. Status será atualizado
            automaticamente quando houver assinatura.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {pendingOrdens.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Nenhuma ordem de serviço pendente</p>
              <p className="text-sm text-gray-400 mt-2">
                Todas as entregas foram confirmadas ou não há romaneios cadastrados
              </p>
            </div>
          ) : (
            <>
              <div>
                <Label className="text-base font-medium">
                  Selecione a Ordem de Serviço ({pendingOrdens.length} pendentes)
                </Label>
                <p className="text-sm text-gray-600 mb-3">Escolha a OS que foi entregue</p>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {pendingOrdens.map((ordem) => (
                    <div
                      key={ordem.os}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedOrdem === ordem.os
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedOrdem(ordem.os)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">OS: {ordem.os}</span>
                          <span className="font-mono text-sm bg-blue-100 px-2 py-1 rounded">REP: {ordem.rep}</span>
                          {ordem.pagina && (
                            <span className="font-mono text-sm bg-purple-100 px-2 py-1 rounded">P{ordem.pagina}</span>
                          )}
                        </div>
                        <Badge variant="outline">Romaneio #{ordem.numeroRomaneio}</Badge>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>{ordem.cliente}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>
                            {ordem.endereco}, {ordem.cidade}
                          </span>
                        </div>
                        <p className="text-xs">
                          Contato: {ordem.contato} | Setor: {ordem.setor}
                        </p>
                        <p className="text-xs">
                          Produtos: {ordem.produtos.map((p: any) => `${p.qtd}x ${p.produto}`).join(", ")}
                        </p>
                        {ordem.pagina && (
                          <p className="text-xs text-purple-600">
                            Página {ordem.pagina}, Posição {ordem.posicaoNaPagina}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrdem && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-base font-medium">Foto do Comprovante de Entrega</Label>
                    <p className="text-sm text-gray-600 mb-3">
                      Tire uma foto clara do romaneio com a assinatura do recebedor
                    </p>

                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        id="photo-upload"
                      />
                      <label
                        htmlFor="photo-upload"
                        className="flex items-center justify-center space-x-2 w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 cursor-pointer transition-colors"
                      >
                        <Camera className="h-6 w-6 text-gray-400" />
                        <span className="text-gray-600">
                          {uploadedPhoto ? uploadedPhoto.name : "Tirar Foto do Comprovante"}
                        </span>
                      </label>

                      {uploadedPhoto && (
                        <div className="text-center">
                          <img
                            src={URL.createObjectURL(uploadedPhoto) || "/placeholder.svg"}
                            alt="Preview"
                            className="max-w-full h-48 object-contain mx-auto rounded-lg border"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="receiver-name">Nome do Recebedor *</Label>
                      <Input
                        id="receiver-name"
                        placeholder="Nome legível"
                        value={receiverData.name}
                        onChange={(e) => setReceiverData({ ...receiverData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="document">Documento</Label>
                      <Input
                        id="document"
                        placeholder="RG/CPF"
                        value={receiverData.document}
                        onChange={(e) => setReceiverData({ ...receiverData, document: e.target.value })}
                      />
                    </div>
                  </div>

                  <Alert className="border-blue-200 bg-blue-50">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      Ao confirmar a entrega com assinatura, o status do romaneio será atualizado automaticamente.
                    </AlertDescription>
                  </Alert>

                  <Button
                    onClick={handleSubmit}
                    disabled={!uploadedPhoto || !receiverData.name || uploading}
                    className="w-full"
                    size="lg"
                  >
                    {uploading ? "Confirmando Entrega..." : "Confirmar Entrega"}
                  </Button>
                </div>
              )}
            </>
          )}

          {uploadSuccess && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Entrega confirmada com sucesso! O status do romaneio foi atualizado automaticamente.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dicas para Motoristas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-600">
          <p>• Certifique-se de que a assinatura está legível na foto</p>
          <p>• Tire a foto com boa iluminação, evite sombras</p>
          <p>• Confirme os dados do recebedor antes de enviar</p>
          <p>• O nome do recebedor é obrigatório</p>
          <p>• O status será atualizado automaticamente após confirmar</p>
        </CardContent>
      </Card>
    </div>
  )
}
