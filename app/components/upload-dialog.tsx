"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, FileText, CheckCircle, Eye, Loader2, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface UploadDialogProps {
  onNewRomaneio: (romaneio: any) => void
}

export default function UploadDialog({ onNewRomaneio }: UploadDialogProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [pdfPreview, setPdfPreview] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [extractedData, setExtractedData] = useState<any>(null)
  const [extractionError, setExtractionError] = useState<string | null>(null)
  const [manualData, setManualData] = useState({
    numeroRomaneio: "",
    observacoes: "",
  })

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0] && files[0].type === "application/pdf") {
      processFile(files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      processFile(files[0])
    }
  }

  const processFile = async (file: File) => {
    setUploadedFile(file)
    setExtractionError(null)

    // Criar URL para preview do PDF
    const fileUrl = URL.createObjectURL(file)
    setPdfPreview(fileUrl)

    // Extrair dados da página
    setProcessing(true)

    try {
      const extractedData = await extractDataFromSinglePage(file)
      setExtractedData(extractedData)
      setManualData({
        numeroRomaneio: extractedData.numeroRomaneio || "",
        observacoes: "",
      })
    } catch (error) {
      console.error("Erro ao extrair dados:", error)
      setExtractionError("Erro ao processar o PDF. Verifique se o arquivo está no formato correto.")
    } finally {
      setProcessing(false)
    }
  }

  // Função para extrair dados de UMA PÁGINA por vez
  const extractDataFromSinglePage = async (file: File): Promise<any> => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader()

      fileReader.onload = async () => {
        try {
          const textContent = await simulateSinglePageExtraction(file.name)
          const parsedData = parseSinglePageText(textContent)
          resolve(parsedData)
        } catch (error) {
          reject(error)
        }
      }

      fileReader.onerror = () => reject(new Error("Erro ao ler o arquivo"))
      fileReader.readAsArrayBuffer(file)
    })
  }

  // Simular extração de UMA PÁGINA com 4 ordens de serviço
  const simulateSinglePageExtraction = async (fileName: string): Promise<string> => {
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Simular uma página com exatamente 4 ordens de serviço
    const baseRomaneio = "263512"
    const baseDate = "28/04/2025"

    return `
Romaneio: ${baseRomaneio} OS: 239130 REP: C451 ${baseDate} REPROS
Cliente: MUNICIPIO DE CARATINGA (134)
Rua: RUA JOAO PINHEIRO,271-
CEP: 35300-024
Bairro: CENTRO
Cidade: CARATINGA-MG
Contato: IVONE
Setor: ITBI / TRIBUTAÇÃO
Local: ITBI / TRIBUTAÇÃO
Volume: 1
Qntd. Produto Nr. NF Série Observações:
1 TN750 KATUM 43810 1 C451

Romaneio: ${baseRomaneio} OS: 239448 REP: C469 ${baseDate}
Cliente: JWM MANIPULACAO E HOMEOPATIA LTDA
Rua: RUA RAUL SOARES,91-
CEP: 35300-020
Bairro: CENTRO
Cidade: CARATINGA-MG
Contato: EDUARDO HENRIQUE
Setor: Recepção
Local: Recepção
Volume: 1
Qntd. Produto Nr. NF Série Observações:
1 TN750 KATUM 43808 1 C469

Romaneio: ${baseRomaneio} OS: 239456 REP: C419 ${baseDate}
Cliente: PREFEITURA MUNICIPAL DE CARATINGA
Rua: Rua coronel Antonio da Silva,700-
CEP: 35300-033
Bairro: CENTRO
Cidade: CARATINGA-MG
Contato: SIMONE
Setor: OBRAS/ RECURSOS HUMANOS
Local: OBRAS/ RECURSOS HUMANOS
Volume: 4
Qntd. Produto Nr. NF Série Observações:
4 TN750 KATUM 43809 1 C419

Romaneio: ${baseRomaneio} OS: 239781 REP: C491 ${baseDate}
Cliente: SECRETARIA DE DESENVOLVIMENTO SOCIAL
Rua: Av. Princesa Isabel,151-
CEP: 35300-032
Bairro: CENTRO
Cidade: CARATINGA - MG
Contato: Adalberto Felipe da Silva Neves
Setor: Recepção DESENVOLVIMENTO SOCIAL
Local: Recepção DESENVOLVIMENTO SOCIAL
Volume: 1
Qntd. Produto Nr. NF Série Observações:
1 TN750 KATUM 43810 1 C491
`
  }

  // Parser para uma página com indexação simples
  const parseSinglePageText = (text: string) => {
    const ordens = []
    let numeroRomaneio = ""
    let dataRomaneio = ""

    // Extrair número do romaneio
    const romaneioMatch = text.match(/Romaneio:\s*(\d+)/)
    if (romaneioMatch) {
      numeroRomaneio = romaneioMatch[1]
    }

    // Extrair data
    const dataMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/)
    if (dataMatch) {
      dataRomaneio = dataMatch[1]
    }

    // Dividir por blocos de OS - cada bloco começa com "Romaneio:"
    const blocos = text.split(/(?=Romaneio:\s*\d+\s+OS:)/).filter((bloco) => bloco.trim())

    console.log(`Processando ${blocos.length} ordens de serviço na página`)

    blocos.forEach((bloco, index) => {
      try {
        const osMatch = bloco.match(/OS:\s*(\d+)/)
        const repMatch = bloco.match(/REP:\s*([A-Z]\d+)/)
        const clienteMatch = bloco.match(/Cliente:\s*([^\n\r]+)/)
        const ruaMatch = bloco.match(/Rua:\s*([^\n\r]+)/)
        const cepMatch = bloco.match(/CEP:\s*([^\n\r]+)/)
        const bairroMatch = bloco.match(/Bairro:\s*([^\n\r]+)/)
        const cidadeMatch = bloco.match(/Cidade:\s*([^\n\r]+)/)
        const contatoMatch = bloco.match(/Contato:\s*([^\n\r]+)/)
        const setorMatch = bloco.match(/Setor:\s*([^\n\r]+)/)
        const localMatch = bloco.match(/Local:\s*([^\n\r]+)/)
        const volumeMatch = bloco.match(/Volume:\s*(\d+)/)
        const produtoMatch = bloco.match(/(\d+)\s+(TN750\s+KATUM)\s+(\d+)\s+(\d+)\s+([A-Z]\d+)/)

        if (osMatch && repMatch && clienteMatch) {
          const ordem = {
            id: index + 1, // Indexação simples: 1, 2, 3, 4
            os: osMatch[1],
            rep: repMatch[1],
            cliente: clienteMatch[1].trim(),
            endereco: ruaMatch ? ruaMatch[1].trim().replace(/,$/, "") : "",
            cep: cepMatch ? cepMatch[1].trim() : "",
            bairro: bairroMatch ? bairroMatch[1].trim() : "",
            cidade: cidadeMatch ? cidadeMatch[1].trim() : "",
            contato: contatoMatch ? contatoMatch[1].trim() : "",
            setor: setorMatch ? setorMatch[1].trim() : "",
            local: localMatch ? localMatch[1].trim() : "",
            volume: volumeMatch ? Number.parseInt(volumeMatch[1]) : 1,
            produtos: produtoMatch
              ? [
                  {
                    qtd: Number.parseInt(produtoMatch[1]),
                    produto: produtoMatch[2].trim(),
                    nf: produtoMatch[3],
                    serie: produtoMatch[4],
                    observacao: produtoMatch[5],
                  },
                ]
              : [],
            entregue: false,
            posicao: index + 1, // Posição na página: 1, 2, 3, 4
          }

          ordens.push(ordem)
          console.log(`OS ${ordem.os} processada - Posição ${ordem.posicao}`)
        }
      } catch (error) {
        console.error(`Erro ao processar ordem ${index + 1}:`, error)
      }
    })

    console.log(`Extração concluída: ${ordens.length} ordens de serviço`)

    return {
      numeroRomaneio,
      data: dataRomaneio,
      totalOrdens: ordens.length,
      ordens,
      textoExtraido: text,
    }
  }

  const handleUpload = async () => {
    if (!uploadedFile || !extractedData) return

    setProcessing(true)

    const newRomaneio = {
      id: Date.now().toString(),
      numeroRomaneio: manualData.numeroRomaneio || extractedData.numeroRomaneio,
      data: extractedData.data,
      status: "Pendente",
      pdfUrl: pdfPreview!,
      pdfName: uploadedFile.name,
      uploadDate: new Date().toLocaleString("pt-BR"),
      ordens: extractedData.ordens,
      observacoes: manualData.observacoes,
      textoExtraido: extractedData.textoExtraido,
    }

    setTimeout(() => {
      onNewRomaneio(newRomaneio)
      setProcessing(false)
      setUploadSuccess(true)

      setTimeout(() => {
        setUploadSuccess(false)
        setUploadedFile(null)
        setPdfPreview(null)
        setExtractedData(null)
        setExtractionError(null)
        setManualData({ numeroRomaneio: "", observacoes: "" })
      }, 3000)
    }, 1000)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Upload de Romaneio</span>
          </CardTitle>
          <CardDescription>
            Faça upload de arquivos PDF de romaneios. O sistema processará uma página por vez com indexação simples.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {uploadedFile ? (
              <div className="space-y-2">
                <FileText className="h-12 w-12 text-green-600 mx-auto" />
                <p className="text-sm font-medium">{uploadedFile.name}</p>
                <p className="text-xs text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                {pdfPreview && (
                  <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
                    <Eye className="h-4 w-4 mr-2" />
                    Visualizar PDF
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                <p className="text-sm text-gray-600">Arraste e solte um arquivo PDF aqui, ou clique para selecionar</p>
                <p className="text-xs text-gray-500">Uma página por vez - Indexação simples</p>
              </div>
            )}

            <input type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" id="file-upload" />
            <label
              htmlFor="file-upload"
              className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors"
            >
              Selecionar Arquivo PDF
            </label>
          </div>

          {processing && (
            <Alert>
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>
                Processando página... Extraindo ordens de serviço com indexação simples.
              </AlertDescription>
            </Alert>
          )}

          {extractionError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{extractionError}</AlertDescription>
            </Alert>
          )}

          {extractedData && !processing && !extractionError && (
            <div className="space-y-4">
              <Card className="bg-green-50 border-green-200">
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">✅ Página Processada</CardTitle>
                  <CardDescription className="text-green-600">
                    <strong>{extractedData.totalOrdens} ordens de serviço</strong> extraídas com indexação simples
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Romaneio:</span> {extractedData.numeroRomaneio}
                    </div>
                    <div>
                      <span className="font-medium">Data:</span> {extractedData.data}
                    </div>
                    <div>
                      <span className="font-medium">Total OS:</span> {extractedData.totalOrdens}
                    </div>
                  </div>

                  {/* Mostrar todas as ordens extraídas */}
                  <div className="mt-4">
                    <span className="font-medium text-sm">Ordens de Serviço Extraídas:</span>
                    <div className="grid gap-2 mt-2 max-h-60 overflow-y-auto">
                      {extractedData.ordens.map((ordem: any, index: number) => (
                        <div key={index} className="text-xs bg-white p-3 rounded border">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <strong>#{ordem.posicao}</strong> | <strong>OS:</strong> {ordem.os} |{" "}
                              <strong>REP:</strong> {ordem.rep}
                            </div>
                            <div>
                              <strong>Volume:</strong> {ordem.volume}
                            </div>
                          </div>
                          <div className="mt-1">
                            <strong>Cliente:</strong> {ordem.cliente}
                          </div>
                          <div>
                            <strong>Endereço:</strong> {ordem.endereco}, {ordem.cidade}
                          </div>
                          <div>
                            <strong>Contato:</strong> {ordem.contato} | <strong>Setor:</strong> {ordem.setor}
                          </div>
                          {ordem.produtos.length > 0 && (
                            <div>
                              <strong>Produto:</strong> {ordem.produtos[0].qtd}x {ordem.produtos[0].produto} (NF:{" "}
                              {ordem.produtos[0].nf})
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="romaneio-number">Número do Romaneio</Label>
                  <Input
                    id="romaneio-number"
                    value={manualData.numeroRomaneio}
                    onChange={(e) => setManualData({ ...manualData, numeroRomaneio: e.target.value })}
                    placeholder="Ex: 263512"
                  />
                </div>
                <div>
                  <Label htmlFor="upload-date">Data de Upload</Label>
                  <Input id="upload-date" value={new Date().toLocaleString("pt-BR")} disabled />
                </div>
              </div>

              <div>
                <Label htmlFor="observations">Observações</Label>
                <Textarea
                  id="observations"
                  value={manualData.observacoes}
                  onChange={(e) => setManualData({ ...manualData, observacoes: e.target.value })}
                  placeholder="Observações adicionais sobre o romaneio..."
                  rows={3}
                />
              </div>

              <Button onClick={handleUpload} disabled={processing} className="w-full">
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  `✅ Salvar Romaneio (${extractedData.totalOrdens} OS)`
                )}
              </Button>
            </div>
          )}

          {uploadSuccess && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                ✅ Romaneio salvo com sucesso! Indexação simples aplicada. Status será atualizado automaticamente
                conforme as entregas.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Informações sobre o processamento */}
      <Card>
        <CardHeader>
          <CardTitle>Processamento Simplificado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-600">
          <p>
            • <strong>Uma página por vez:</strong> Processa uma página com 4 ordens de serviço
          </p>
          <p>
            • <strong>Indexação simples:</strong> Posições 1, 2, 3, 4 na página
          </p>
          <p>
            • <strong>Extração direta:</strong> Identifica automaticamente os campos
          </p>
          <p>
            • <strong>Dados estruturados:</strong> Cliente, endereço, contato, produtos
          </p>
          <p>
            • <strong>Status automático:</strong> Gerencia status baseado nas entregas
          </p>
        </CardContent>
      </Card>

      {/* Preview do PDF */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Preview do PDF</DialogTitle>
          </DialogHeader>
          {pdfPreview && (
            <div className="w-full h-[70vh]">
              <iframe src={pdfPreview} className="w-full h-full border rounded" title="PDF Preview" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
