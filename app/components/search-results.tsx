"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, User, FileText, Eye, Trash2, Edit } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

interface SearchResultsProps {
  romaneios: any[]
  onSelectRomaneio: (romaneio: any) => void
  onDeleteRomaneio?: (romaneioId: string) => void
  onStatusChange?: (romaneioId: string, newStatus: string) => void
}

export default function SearchResults({
  romaneios,
  onSelectRomaneio,
  onDeleteRomaneio,
  onStatusChange,
}: SearchResultsProps) {
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; romaneio: any }>({ open: false, romaneio: null })
  const [statusDialog, setStatusDialog] = useState<{ open: boolean; romaneio: any }>({ open: false, romaneio: null })
  const [newStatus, setNewStatus] = useState("")

  const handleDeleteClick = (romaneio: any, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeleteDialog({ open: true, romaneio })
  }

  const handleStatusClick = (romaneio: any, e: React.MouseEvent) => {
    e.stopPropagation()
    setStatusDialog({ open: true, romaneio })
    setNewStatus(romaneio.status)
  }

  const confirmDelete = () => {
    if (deleteDialog.romaneio && onDeleteRomaneio) {
      onDeleteRomaneio(deleteDialog.romaneio.id)
      setDeleteDialog({ open: false, romaneio: null })
    }
  }

  const confirmStatusChange = () => {
    if (statusDialog.romaneio && onStatusChange && newStatus) {
      onStatusChange(statusDialog.romaneio.id, newStatus)
      setStatusDialog({ open: false, romaneio: null })
      setNewStatus("")
    }
  }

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

  if (romaneios.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500 text-center">Nenhum romaneio encontrado</p>
          <p className="text-sm text-gray-400 text-center mt-2">Faça upload de PDFs na aba "Upload" para começar</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">{romaneios.length} romaneio(s) encontrado(s)</h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {romaneios.map((romaneio) => (
          <Card key={romaneio.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">#{romaneio.numeroRomaneio}</CardTitle>
                <div className="flex items-center space-x-1">
                  <Badge className={getStatusColor(romaneio.status)}>{romaneio.status}</Badge>
                  {onStatusChange && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleStatusClick(romaneio, e)}
                      className="h-8 w-8 p-0 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  {onDeleteRomaneio && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDeleteClick(romaneio, e)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500">Upload: {romaneio.uploadDate}</div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>{romaneio.data}</span>
                <span className="mx-2">•</span>
                <FileText className="h-4 w-4" />
                <span className="truncate">{romaneio.pdfName}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{romaneio.ordens.length} ordem(s) de serviço</p>
                  {romaneio.totalPaginas && (
                    <Badge variant="outline" className="text-xs">
                      {romaneio.totalPaginas} páginas
                    </Badge>
                  )}
                </div>
                {romaneio.ordens.slice(0, 3).map((ordem: any, index: number) => (
                  <div key={index} className="text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <span className="font-mono text-xs bg-gray-100 px-1 rounded">OS: {ordem.os}</span>
                      <span className="font-mono text-xs bg-blue-100 px-1 rounded">REP: {ordem.rep}</span>
                      {ordem.pagina && (
                        <span className="font-mono text-xs bg-purple-100 px-1 rounded">P{ordem.pagina}</span>
                      )}
                      {ordem.entregue && <span className="font-mono text-xs bg-green-100 px-1 rounded">✓</span>}
                    </div>
                    <div className="flex items-center space-x-1 mt-1">
                      <User className="h-3 w-3" />
                      <span className="truncate">{ordem.cliente}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{ordem.cidade}</span>
                    </div>
                  </div>
                ))}
                {romaneio.ordens.length > 3 && (
                  <p className="text-xs text-gray-500">+{romaneio.ordens.length - 3} mais...</p>
                )}
              </div>

              <div className="flex space-x-2">
                <Button onClick={() => onSelectRomaneio(romaneio)} className="flex-1" variant="outline">
                  Ver Detalhes
                </Button>
                <Button onClick={() => window.open(romaneio.pdfUrl, "_blank")} size="sm" variant="outline">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dialog de Confirmação de Exclusão */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, romaneio: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o romaneio #{deleteDialog.romaneio?.numeroRomaneio}?
              <br />
              Esta ação não pode ser desfeita e todos os dados serão perdidos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, romaneio: null })}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de Alteração de Status */}
      <Dialog open={statusDialog.open} onOpenChange={(open) => setStatusDialog({ open, romaneio: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alterar Status</DialogTitle>
            <DialogDescription>Alterar o status do romaneio #{statusDialog.romaneio?.numeroRomaneio}</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o novo status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pendente">Pendente</SelectItem>
                <SelectItem value="Parcial">Parcial</SelectItem>
                <SelectItem value="Entregue">Entregue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialog({ open: false, romaneio: null })}>
              Cancelar
            </Button>
            <Button onClick={confirmStatusChange} disabled={!newStatus}>
              <Edit className="h-4 w-4 mr-2" />
              Alterar Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
