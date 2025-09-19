"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Calendar, MapPin, User, Package, FileText, CheckCircle, Clock, Eye, ImageIcon, Edit } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface RomaneioDetailsProps {
  romaneio: any
  onClose: () => void
  onUpdate: (romaneio: any) => void
  onStatusChange?: (romaneioId: string, newStatus: string) => void
}

export default function RomaneioDetails({ romaneio, onClose, onUpdate, onStatusChange }: RomaneioDetailsProps) {
  const [editingStatus, setEditingStatus] = useState(false)
  const [newStatus, setNewStatus] = useState(romaneio.status)

  const entregasCompletas = romaneio.ordens.filter((ordem: any) => ordem.entregue).length
  const totalOrdens = romaneio.ordens.length

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Entregue":
        return "bg-green-100 text-green-800 border-green-200"
      case "Parcial":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "Pendente":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleStatusChange = () => {
    if (onStatusChange && newStatus !== romaneio.status) {
      onStatusChange(romaneio.id, newStatus)
    }
    setEditingStatus(false)
  }

  return (
    <Dialog open={!!romaneio} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Romaneio #{romaneio.numeroRomaneio}</span>
            </span>
            <div className="flex items-center space-x-2">
              {editingStatus ? (
                <div className="flex items-center space-x-2">
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendente">Pendente</SelectItem>
                      <SelectItem value="Parcial">Parcial</SelectItem>
                      <SelectItem value="Entregue">Entregue</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={handleStatusChange}>
                    Salvar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingStatus(false)}>
                    Cancelar
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(romaneio.status)}>{romaneio.status}</Badge>
                  {onStatusChange && (
                    <Button size="sm" variant="ghost" onClick={() => setEditingStatus(true)} className="h-8 w-8 p-0">
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
              <Button variant="outline" size="sm" onClick={() => window.open(romaneio.pdfUrl, "_blank")}>
                <Eye className="h-4 w-4 mr-2" />
                Ver PDF
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações Gerais */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações Gerais</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Data</p>
                  <p className="font-medium">{romaneio.data}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Arquivo</p>
                  <p className="font-medium text-xs">{romaneio.pdfName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Package className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Total OS</p>
                  <p className="font-medium">{totalOrdens}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Entregues</p>
                  <p className="font-medium">
                    {entregasCompletas}/{totalOrdens}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Ordens de Serviço */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ordens de Serviço - Indexação Simples</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {romaneio.ordens.map((ordem: any, index: number) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-sm bg-purple-100 px-2 py-1 rounded">
                        #{ordem.posicao || index + 1}
                      </span>
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">OS: {ordem.os}</span>
                      <span className="font-mono text-sm bg-blue-100 px-2 py-1 rounded">REP: {ordem.rep}</span>
                      <span className="font-mono text-sm bg-orange-100 px-2 py-1 rounded">
                        Vol: {ordem.volume || 1}
                      </span>
                      {ordem.produtos.map((produto: any, pIndex: number) => (
                        <Badge key={pIndex} variant="outline">
                          NF: {produto.nf}
                        </Badge>
                      ))}
                    </div>
                    {ordem.entregue ? (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Entregue
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Clock className="h-3 w-3 mr-1" />
                        Pendente
                      </Badge>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <User className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-600">Cliente</p>
                          <p className="font-medium">{ordem.cliente}</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-2">
                        <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-600">Endereço</p>
                          <p className="font-medium">{ordem.endereco}</p>
                          <p className="text-sm text-gray-600">
                            {ordem.bairro} - {ordem.cidade}
                          </p>
                          <p className="text-sm text-gray-600">CEP: {ordem.cep}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-600">Contato</p>
                        <p className="font-medium">{ordem.contato}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600">Setor</p>
                        <p className="font-medium">{ordem.setor}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600">Local</p>
                        <p className="font-medium">{ordem.local}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600">Produtos</p>
                        {ordem.produtos.map((produto: any, pIndex: number) => (
                          <p key={pIndex} className="font-medium">
                            {produto.qtd}x {produto.produto}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>

                  {ordem.entregue && (
                    <>
                      <Separator className="my-3" />
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Recebido por</p>
                          <p className="font-medium">{ordem.assinatura}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Documento</p>
                          <p className="font-medium">{ordem.documentoRecebedor || "Não informado"}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Data/Hora da Entrega</p>
                          <p className="font-medium">{ordem.dataEntrega}</p>
                        </div>
                      </div>
                      {ordem.fotoAssinatura && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 mb-2">Comprovante de Entrega:</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(ordem.fotoAssinatura, "_blank")}
                          >
                            <ImageIcon className="h-4 w-4 mr-2" />
                            Ver Foto
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {romaneio.observacoes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Observações</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{romaneio.observacoes}</p>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button onClick={() => window.open(romaneio.pdfUrl, "_blank")}>
              <FileText className="h-4 w-4 mr-2" />
              Abrir PDF Original
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
