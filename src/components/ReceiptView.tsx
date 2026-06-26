import React, { useState, useRef, useEffect } from 'react';
import { Orcamento } from '../types';
import { formatCurrency, formatDateToBR } from '../data';
import { X, Printer, Share2, FileText, Send, Check } from 'lucide-react';

interface ReceiptViewProps {
  orcamento: Orcamento;
  onClose?: () => void;
  standalone?: boolean;
}

export default function ReceiptView({ orcamento, onClose, standalone = false }: ReceiptViewProps) {
  const [printMode, setPrintMode] = useState<'thermal' | 'a4'>('thermal');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [interactionStyle, setInteractionStyle] = useState<React.CSSProperties>({});
  const receiptRef = useRef<HTMLDivElement>(null);

  // Calcula o total geral e a quantidade total de itens (soma das quantidades)
  const totalGeral = orcamento.itens.reduce((acc, curr) => acc + (curr.qtd * curr.precoUnitario), 0);
  const totalQtdItens = orcamento.itens.reduce((acc, curr) => acc + curr.qtd, 0);

  // Cria um código numérico de formatação de quantidade (ex: 04, 12, etc)
  const totalQtdFormatada = totalQtdItens < 10 ? `0${totalQtdItens}` : totalQtdItens.toString();

  // Link para consulta online
  const getShareableUrl = () => {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?preview=${orcamento.id}`;
  };

  // Manipulação de efeito de perspectiva ao mover o mouse (efeito de papel fita)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!receiptRef.current) return;
    const rect = receiptRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 250;
    const rotateY = (centerX - x) / 250;

    setInteractionStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
      transition: 'none'
    });
  };

  const handleMouseLeave = () => {
    setInteractionStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
      transition: 'transform 0.5s ease-out'
    });
  };

  // Trata o botão de impressão utilizando a função nativa do sistema
  const handlePrint = () => {
    window.print();
  };

  // Simulação de geração de PDF com feedback
  const handleGeneratePDF = () => {
    setIsGeneratingPDF(true);
    setTimeout(() => {
      setIsGeneratingPDF(false);
      // Salva ou abre a janela de impressão, que por si só permite salvar como PDF
      window.print();
    }, 1500);
  };

  // Simula o Compartilhamento de link
  const handleShare = () => {
    const url = getShareableUrl();
    if (navigator.share) {
      navigator.share({
        title: `Orçamento #${orcamento.id} - ${orcamento.oficina.nome}`,
        text: `Veja os detalhes do orçamento de ${orcamento.clienteNome}.`,
        url: url,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  // Link do WhatsApp com mensagem pronta
  const getWhatsAppLink = () => {
    const textMsg = `Olá, *${orcamento.clienteNome}*! Segue o link com a via digital do orçamento *#${orcamento.id}* emitido para o seu veículo pela oficina *${orcamento.oficina.nome}*.\n\n*Total Geral:* ${formatCurrency(totalGeral)}\n\nConsulte o cupom completo clicando aqui:\n${getShareableUrl()}`;
    // Limpa caracteres não numéricos para o telefone, mantendo somente números
    const cleanPhone = orcamento.clienteFone.replace(/\D/g, '');
    const prefix = cleanPhone.startsWith('55') ? '' : '55';
    return `https://api.whatsapp.com/send?phone=${prefix}${cleanPhone}&text=${encodeURIComponent(textMsg)}`;
  };

  return (
    <div id="receipt-screen" className="flex-1 w-full flex flex-col bg-slate-100 min-h-screen text-slate-900 overflow-x-hidden">
      {/* Top Bar / Context Header */}
      {!standalone && (
        <header className="no-print bg-white shadow-sm flex items-center justify-between h-16 px-4 md:px-8 border-b border-slate-200 sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <span className="font-sans text-xl font-extrabold text-blue-900 tracking-tight">Mecânica Pro</span>
            <div className="h-6 w-px bg-slate-300"></div>
            <span className="font-mono text-xs text-slate-500 uppercase tracking-wider font-bold hidden sm:inline">Impressão</span>
          </div>

          {/* Print Mode Toggle Desktop */}
          <div className="hidden md:flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setPrintMode('thermal')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                printMode === 'thermal'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cupom 80mm</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('a4')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                printMode === 'a4'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Folha A4 (Windows)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onClose && (
              <button
                id="btn-close-receipt"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all rounded-lg font-medium"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Fechar</span>
              </button>
            )}
            <button
              id="btn-print-receipt"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-[#00236f] text-white hover:bg-blue-950 transition-all rounded-lg font-semibold shadow-sm active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{printMode === 'thermal' ? 'Imprimir Cupom' : 'Imprimir A4'}</span>
            </button>
          </div>
        </header>
      )}

      {/* Standalone Header (Caso seja carregado direto por link público) */}
      {standalone && (
        <header className="no-print bg-white shadow-xs flex items-center justify-between h-16 px-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mx-auto">
            <span className="font-sans text-lg font-extrabold text-blue-900">Mecânica Pro</span>
            <div className="h-4 w-px bg-slate-300"></div>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Via Digital do Cliente</span>
          </div>
        </header>
      )}

      {/* Main Preview Content */}
      <main className="flex-1 overflow-y-auto py-8 px-4 flex flex-col items-center">
        {/* Formato de Impressão (Mobile Toggle) */}
        <div className="no-print mb-6 flex md:hidden bg-slate-200 p-1 rounded-lg border border-slate-300 w-full max-w-sm justify-center">
          <button
            type="button"
            onClick={() => setPrintMode('thermal')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
              printMode === 'thermal'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cupom 80mm</span>
          </button>
          <button
            type="button"
            onClick={() => setPrintMode('a4')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-md transition-all cursor-pointer ${
              printMode === 'a4'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Folha A4</span>
          </button>
        </div>

        {printMode === 'thermal' ? (
          /* CUPOM TÉRMICO 80MM */
          <div
            id="receipt-roll-element"
            ref={receiptRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={interactionStyle}
            className="print-thermal receipt-roll thermal-font text-[12px] leading-tight text-black font-mono transition-shadow duration-300 hover:shadow-2xl select-text animate-fade-in"
          >
            {/* Workshop Header */}
            <div className="text-center mb-4">
              <div className="font-bold text-[16px] tracking-tight mb-1">{orcamento.oficina.nome}</div>
              <div className="text-[11px] font-medium tracking-wide">{orcamento.oficina.especialidade}</div>
              <div className="text-[10px] mt-1 opacity-90">{orcamento.oficina.endereco}</div>
              <div className="text-[10px] opacity-90">TEL: {orcamento.oficina.telefone}</div>
            </div>

            <div className="receipt-divider"></div>

            {/* Title */}
            <div className="text-center font-bold text-[13px] my-2">
              ORÇAMENTO DE SERVIÇOS #{orcamento.id}
            </div>

            <div className="receipt-divider"></div>

            {/* Customer Info */}
            <div className="space-y-1 my-3 text-[11px]">
              <div className="flex justify-between">
                <span>CLIENTE:</span>
                <span className="font-bold">{orcamento.clienteNome}</span>
              </div>
              {orcamento.clienteFone && (
                <div className="flex justify-between">
                  <span>FONE:</span>
                  <span>{orcamento.clienteFone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>DATA:</span>
                <span>{formatDateToBR(orcamento.dataEmissao)}</span>
              </div>
              <div className="flex justify-between">
                <span>VENDEDOR:</span>
                <span>{orcamento.vendedor || 'OFICINA'}</span>
              </div>
            </div>

            <div className="receipt-divider"></div>

            {/* Items Table */}
            <div className="my-3">
              <div className="flex justify-between font-bold border-b border-black pb-1 mb-2 text-[10px]">
                <span className="w-1/2">DESCRIÇÃO</span>
                <span className="w-1/4 text-center">QTD</span>
                <span className="w-1/4 text-right">TOTAL</span>
              </div>

              {/* List entries */}
              {orcamento.itens.map((item, idx) => (
                <div key={item.id || idx} className="mb-2">
                  <div className="text-[10px] break-words uppercase font-semibold">{item.descricao}</div>
                  <div className="flex justify-between text-[11px]">
                    <span className="w-1/2"></span>
                    <span className="w-1/4 text-center">
                      {item.qtd} x {item.precoUnitario.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="w-1/4 text-right font-bold">
                      {(item.qtd * item.precoUnitario).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="receipt-divider"></div>

            {/* Totals */}
            <div className="my-3 space-y-1">
              <div className="flex justify-between text-[11px]">
                <span>TOTAL ITENS:</span>
                <span className="font-bold">{totalQtdFormatada}</span>
              </div>
              <div className="flex justify-between font-extrabold text-[15px] border-t-2 border-black pt-1.5 mt-1">
                <span>TOTAL GERAL:</span>
                <span>{formatCurrency(totalGeral)}</span>
              </div>
            </div>

            <div className="receipt-divider"></div>

            {/* Footer */}
            <div className="text-center mt-6 space-y-2 text-[10px]">
              <p className="tracking-wide">VALIDADE DO ORÇAMENTO: {orcamento.validadeDias} DIAS.</p>
              {orcamento.observacoes && (
                <p className="font-bold text-[11px] my-1 uppercase">{orcamento.observacoes}</p>
              )}

              <div className="pt-4 text-[9px] text-zinc-500 italic font-sans normal-case">
                Sistema Mecânica Pro - {orcamento.oficina.website}
              </div>
            </div>
          </div>
        ) : (
          /* FOLHA A4 FORMAL (PADRÃO WINDOWS) */
          <div
            id="a4-document-element"
            className="print-a4 w-full max-w-4xl lg:w-[210mm] lg:min-h-[297mm] bg-white border border-slate-200/80 rounded-xl p-6 sm:p-10 lg:p-12 shadow-md select-text font-sans text-slate-800 flex flex-col justify-between animate-fade-in"
          >
            <div>
              {/* Header da Empresa e Dados do Orçamento */}
              <div className="flex flex-col md:flex-row md:justify-between md:items-start border-b-2 border-slate-900 pb-6 mb-6 gap-4">
                <div className="space-y-1">
                  <h1 className="text-2xl font-extrabold text-[#00236f] tracking-tight uppercase">
                    {orcamento.oficina.nome}
                  </h1>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {orcamento.oficina.especialidade}
                  </p>
                  <div className="text-xs text-slate-500 pt-2 space-y-0.5 font-medium leading-relaxed">
                    <p>{orcamento.oficina.endereco}</p>
                    <p>TEL: {orcamento.oficina.telefone} | SITE: {orcamento.oficina.website}</p>
                  </div>
                </div>
                
                <div className="md:text-right bg-slate-50 border border-slate-200 rounded-xl p-4 min-w-[200px]">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    ORÇAMENTO DE SERVIÇOS
                  </div>
                  <div className="text-xl font-black text-[#00236f] mt-1 font-mono">
                    #{orcamento.id}
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-2 space-y-0.5">
                    <p>Emissão: <span className="font-bold">{formatDateToBR(orcamento.dataEmissao)}</span></p>
                    <p>Validade: <span className="font-bold">{orcamento.validadeDias} dias</span></p>
                  </div>
                </div>
              </div>

              {/* Dados do Cliente e Emissor */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 mb-6">
                <h3 className="text-xs font-extrabold text-[#00236f] uppercase tracking-wider mb-3">
                  Dados de Identificação
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3.5 gap-x-6 text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase shrink-0 min-w-[70px]">Cliente:</span>
                    <span className="font-bold text-slate-800 uppercase">{orcamento.clienteNome}</span>
                  </div>
                  {orcamento.clienteFone && (
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5">
                      <span className="text-xs font-bold text-slate-400 uppercase shrink-0 min-w-[70px]">Contato:</span>
                      <span className="font-medium text-slate-700">{orcamento.clienteFone}</span>
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase shrink-0 min-w-[70px]">Emissor:</span>
                    <span className="font-medium text-slate-700 uppercase">{orcamento.vendedor || 'OFICINA'}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase shrink-0 min-w-[70px]">Status:</span>
                    <span className="font-bold text-blue-800 text-xs bg-blue-100 px-2 py-0.5 rounded-sm uppercase tracking-wide">
                      Aguardando Aprovação
                    </span>
                  </div>
                </div>
              </div>

              {/* Tabela de Itens (Peças e Serviços) */}
              <div className="mb-6 overflow-x-auto">
                <h3 className="text-xs font-extrabold text-[#00236f] uppercase tracking-wider mb-3">
                  Descrição de Peças & Serviços
                </h3>
                
                <div className="border border-slate-200 rounded-xl overflow-hidden min-w-[600px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white text-xs font-bold tracking-wider">
                        <th className="py-3 px-4 w-12 text-center">#</th>
                        <th className="py-3 px-4">DESCRIÇÃO DOS PRODUTOS / SERVIÇOS</th>
                        <th className="py-3 px-4 w-20 text-center">QTD</th>
                        <th className="py-3 px-4 w-32 text-right">VALOR UNIT.</th>
                        <th className="py-3 px-4 w-36 text-right">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {orcamento.itens.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                            {(idx + 1).toString().padStart(2, '0')}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 uppercase">
                            {item.descricao}
                          </td>
                          <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                            {item.qtd}
                          </td>
                          <td className="py-3.5 px-4 text-right font-medium text-slate-600">
                            {item.precoUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                            {(item.qtd * item.precoUnitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Rodapé Interno com Totais e Observações */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                {/* Observações / Informações Legais */}
                <div className="lg:col-span-7 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs space-y-2">
                  <h4 className="font-extrabold text-slate-600 uppercase tracking-wider text-[10px]">
                    Observações & Termos Gerais:
                  </h4>
                  <div className="text-slate-500 leading-relaxed font-medium space-y-1">
                    <p>• Orçamento prévio sujeito a alterações caso constatadas novas necessidades durante a execução.</p>
                    <p>• Validade dos preços propostos: <span className="font-bold text-slate-800">{orcamento.validadeDias} dias</span>.</p>
                    {orcamento.observacoes && (
                      <p className="border-t border-slate-200 pt-2 font-bold text-blue-900 uppercase">
                        NOTA: {orcamento.observacoes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Caixa de Totais */}
                <div className="lg:col-span-5 border border-slate-200 rounded-xl p-4 divide-y divide-slate-100 text-xs">
                  <div className="flex justify-between py-2 font-medium text-slate-500">
                    <span>Quantidade Total de Itens:</span>
                    <span className="font-bold text-slate-800">{totalQtdFormatada}</span>
                  </div>
                  <div className="flex justify-between py-2 font-medium text-slate-500">
                    <span>Subtotal Mão de Obra e Peças:</span>
                    <span className="font-bold text-slate-800">{formatCurrency(totalGeral)}</span>
                  </div>
                  <div className="flex justify-between py-2.5 font-black text-base text-blue-900 pt-3">
                    <span>TOTAL GERAL:</span>
                    <span className="font-mono">{formatCurrency(totalGeral)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Linhas de Assinatura e Rodapé do Documento */}
            <div className="mt-12 pt-6 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 text-center text-xs text-slate-500 mb-8 pt-6">
                <div className="flex flex-col items-center">
                  <div className="w-64 border-b border-slate-400 mb-2"></div>
                  <span className="font-bold uppercase tracking-wide text-[10px]">ASSINATURA DO CLIENTE (AUTORIZAÇÃO)</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-64 border-b border-slate-400 mb-2"></div>
                  <span className="font-bold uppercase tracking-wide text-[10px]">RESPONSÁVEL PELA OFICINA</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-400 font-medium">
                <div className="flex items-center gap-2">
                  <span>Mecânica Pro © 2026</span>
                  <span>•</span>
                  <span>{orcamento.oficina.website}</span>
                </div>
                <div className="text-right text-[9px] italic">
                  Acesse a via digital em: {getShareableUrl()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Widgets - Sticky or below paper */}
        <div className="no-print mt-6 flex flex-col items-center gap-4 text-center max-w-sm w-full px-4">
          <p className="font-sans text-xs text-slate-500 leading-relaxed max-w-xs">
            {printMode === 'thermal'
              ? 'Esta é uma prévia digital do cupom térmico de 80mm da sua oficina. Use o botão de imprimir no topo para enviar à sua impressora térmica de 80 colunas.'
              : 'Esta é uma prévia digital da folha A4 oficial para a sua oficina. Use o botão de imprimir no topo para imprimir em uma impressora convencional.'}
          </p>

          {/* Toast de Cópia / Sucesso */}
          {copiedLink && (
            <div id="toast-success" className="animate-fade-in bg-zinc-900 text-zinc-100 text-xs px-4 py-2 rounded-lg shadow-md flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-green-400" />
              <span>Link do orçamento copiado para a área de transferência!</span>
            </div>
          )}

          {isGeneratingPDF && (
            <div id="pdf-status" className="animate-pulse bg-blue-900 text-white text-xs px-4 py-2 rounded-lg shadow-md flex items-center gap-2">
              <FileText className="w-3.5 h-3.5" />
              <span>Processando e abrindo assistente de PDF...</span>
            </div>
          )}

          {/* Action buttons (COMPARTILHAR, GERAR PDF, WHATSAPP) */}
          <div className="grid grid-cols-3 gap-6 pt-3 border-t border-slate-200 w-full">
            {/* Share action */}
            <button
              id="action-btn-share"
              onClick={handleShare}
              className="flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-hidden"
            >
              <div className="p-3.5 rounded-full bg-slate-200 group-hover:bg-blue-100 group-hover:text-blue-900 transition-all text-slate-700 active:scale-90">
                <Share2 className="w-5 h-5 text-[#00236f]" />
              </div>
              <span className="font-sans font-bold text-[10px] tracking-wider text-slate-600 group-hover:text-blue-900">
                COMPARTILHAR
              </span>
            </button>

            {/* Simulated/Native PDF view */}
            <button
              id="action-btn-pdf"
              onClick={handleGeneratePDF}
              className="flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-hidden"
            >
              <div className="p-3.5 rounded-full bg-slate-200 group-hover:bg-blue-100 group-hover:text-blue-900 transition-all text-slate-700 active:scale-90">
                <FileText className="w-5 h-5 text-[#00236f]" />
              </div>
              <span className="font-sans font-bold text-[10px] tracking-wider text-slate-600 group-hover:text-blue-900">
                GERAR PDF
              </span>
            </button>

            {/* Direct WhatsApp Message Link */}
            <a
              id="action-btn-whatsapp"
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 group focus:outline-hidden"
            >
              <div className="p-3.5 rounded-full bg-slate-200 group-hover:bg-green-100 group-hover:text-green-800 transition-all text-slate-700 active:scale-90">
                <Send className="w-5 h-5 text-[#00236f] group-hover:text-green-600" />
              </div>
              <span className="font-sans font-bold text-[10px] tracking-wider text-slate-600 group-hover:text-green-700">
                WHATSAPP
              </span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
