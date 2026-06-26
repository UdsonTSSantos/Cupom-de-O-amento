import React, { useState, useEffect } from 'react';
import { Orcamento, ItemOrcamento, OficinaConfig, Usuario } from '../types';
import { generateRandomId } from '../data';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

interface OrcamentoFormProps {
  initialOrcamento?: Orcamento;
  oficinaConfig: OficinaConfig;
  usuarios: Usuario[];
  currentUser?: Usuario | null;
  onSave: (orcamento: Orcamento) => void;
  onCancel: () => void;
}

// Lista de atalhos rápidos/sugestões comuns ordenada alfabeticamente
const SUGESTOES_SERVICOS = [
  { descricao: "ALINHAMENTO 3D + BALANCEAMENTO DE RODAS", precoUnitario: 180.00 },
  { descricao: "KIT DE EMBREAGEM LUK - GM ONIX 1.4", precoUnitario: 850.00 },
  { descricao: "MÃO DE OBRA - DIAGNÓSICO INJEÇÃO", precoUnitario: 150.00 },
  { descricao: "MÃO DE OBRA - SUBSTITUIÇÃO", precoUnitario: 450.00 },
  { descricao: "ÓLEO PARA CÂMBIO 75W80 (LITRO)", precoUnitario: 65.00 },
  { descricao: "PAR DE DISCO DE FREIO VENTILADO", precoUnitario: 340.00 },
  { descricao: "PASTILHA DE FREIO TRW / COBREQ", precoUnitario: 135.00 },
  { descricao: "TROCA DE ÓLEO 5W30 SINTÉTICO + FILTRO", precoUnitario: 280.00 }
];

export default function OrcamentoForm({
  initialOrcamento,
  oficinaConfig,
  usuarios = [],
  currentUser,
  onSave,
  onCancel
}: OrcamentoFormProps) {
  const [clienteNome, setClienteNome] = useState('');
  const [clienteFone, setClienteFone] = useState('');
  const [dataEmissao, setDataEmissao] = useState('');
  const [vendedor, setVendedor] = useState('');
  const [validadeDias, setValidadeDias] = useState(5);
  const [observacoes, setObservacoes] = useState('');
  const [itens, setItens] = useState<ItemOrcamento[]>([]);
  
  // States para novo item temporário do formulário
  const [itemDescricao, setItemDescricao] = useState('');
  const [itemQtd, setItemQtd] = useState(1);
  const [itemPreco, setItemPreco] = useState('');

  // Erros de validação
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialOrcamento) {
      setClienteNome(initialOrcamento.clienteNome);
      setClienteFone(initialOrcamento.clienteFone);
      setDataEmissao(initialOrcamento.dataEmissao);
      setVendedor(initialOrcamento.vendedor);
      setValidadeDias(initialOrcamento.validadeDias);
      setObservacoes(initialOrcamento.observacoes);
      const sortedItens = [...initialOrcamento.itens].sort((a, b) => a.descricao.localeCompare(b.descricao));
      setItens(sortedItens);
    } else {
      // Valor padrão para novos orçamentos: data de hoje
      const today = new Date().toISOString().split('T')[0];
      setDataEmissao(today);
      setVendedor(currentUser?.nome || '');
      setObservacoes('');
      setItens([]);
    }
  }, [initialOrcamento, currentUser]);

  // Formatação simples para o telefone brasileiro: (XX) XXXXX-XXXX
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // apenas números
    if (value.length > 11) value = value.slice(0, 11);
    
    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    setClienteFone(value);
  };

  // Adição manual de item da linha de rascunho
  const handleAddItem = (desc: string = itemDescricao, precoStr: string = itemPreco, qtdNum: number = itemQtd) => {
    const precoNum = parseFloat(precoStr.replace(',', '.'));
    if (!desc.trim()) {
      alert('Por favor, informe a descrição do item.');
      return;
    }
    if (isNaN(precoNum) || precoNum <= 0) {
      alert('Por favor, informe um valor de preço válido e maior que zero.');
      return;
    }
    if (qtdNum <= 0) {
      alert('A quantidade deve ser maior ou igual a 1.');
      return;
    }

    const newItem: ItemOrcamento = {
      id: `item-${Date.now()}`,
      descricao: desc.trim().toUpperCase(),
      qtd: qtdNum,
      precoUnitario: precoNum
    };

    const updated = [...itens, newItem].sort((a, b) => a.descricao.localeCompare(b.descricao));
    setItens(updated);
    
    // Limpa os campos temporários
    setItemDescricao('');
    setItemQtd(1);
    setItemPreco('');
  };

  // Aplica sugestão rápida clicável
  const handleApplySugestao = (sugestao: { descricao: string; precoUnitario: number }) => {
    const newItem: ItemOrcamento = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      descricao: sugestao.descricao,
      qtd: 1,
      precoUnitario: sugestao.precoUnitario
    };
    const updated = [...itens, newItem].sort((a, b) => a.descricao.localeCompare(b.descricao));
    setItens(updated);
  };

  // Remove item da lista por ID
  const handleRemoveItem = (id: string) => {
    setItens(itens.filter(item => item.id !== id));
  };

  // Atualiza um campo de um item diretamente na tabela principal
  const handleUpdateItemInline = (id: string, field: keyof ItemOrcamento, value: any) => {
    setItens(itens.map(item => {
      if (item.id === id) {
        let val = value;
        if (field === 'qtd') {
          val = parseInt(value, 10) || 1;
          if (val < 1) val = 1;
        } else if (field === 'precoUnitario') {
          val = parseFloat(value) || 0;
        }
        return { ...item, [field]: val };
      }
      return item;
    }));
  };

  // Validação e Salvamento
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!clienteNome.trim()) {
      newErrors.clienteNome = 'Nome do cliente é obrigatório.';
    }
    if (clienteFone.trim() && clienteFone.replace(/\D/g, '').length < 10) {
      newErrors.clienteFone = 'Informe um telefone de contato válido (mínimo 10 dígitos).';
    }
    if (!dataEmissao) {
      newErrors.dataEmissao = 'Informe a data de emissão.';
    }
    if (itens.length === 0) {
      newErrors.itens = 'É necessário adicionar pelo menos 1 serviço ou peça no orçamento.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Rola para o topo do formulário de erros para visualização
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const sortedItens = [...itens].sort((a, b) => a.descricao.localeCompare(b.descricao));

    // Monta o objeto completo para salvar
    const currentOrcamento: Orcamento = {
      id: initialOrcamento?.id || generateRandomId(),
      clienteNome: clienteNome.trim(),
      clienteFone: clienteFone,
      dataEmissao: dataEmissao,
      vendedor: vendedor.trim(),
      validadeDias: Number(validadeDias) || 5,
      observacoes: observacoes.trim(),
      itens: sortedItens,
      oficina: initialOrcamento?.oficina || { ...oficinaConfig }
    };

    onSave(currentOrcamento);
  };

  // Totalizadores em tempo real
  const totalGeral = itens.reduce((sum, item) => sum + (item.qtd * item.precoUnitario), 0);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Orçamentos</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        {/* Form Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 font-sans">
              {initialOrcamento ? `Editar Orçamento #${initialOrcamento.id}` : 'Novo Orçamento de Serviço'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Insira os dados do cliente e os serviços executados no cupom.
            </p>
          </div>
          <span className="text-xs bg-blue-100 text-[#00236f] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {initialOrcamento ? 'Edição' : 'Nova Via'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Sessão 1: Dados do Cliente */}
          <div>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              1. Identificação do Cliente & Informações Gerais
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Cliente Nome */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Nome do Cliente <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="EX: JOÃO DA SILVA"
                  value={clienteNome}
                  onChange={(e) => {
                    setClienteNome(e.target.value);
                    if (errors.clienteNome) setErrors({ ...errors, clienteNome: '' });
                  }}
                  className={`w-full bg-slate-50 text-slate-900 border ${
                    errors.clienteNome ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-blue-800'
                  } rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all`}
                />
                {errors.clienteNome && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.clienteNome}</p>
                )}
              </div>

              {/* Cliente Telefone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Telefone / WhatsApp <span className="text-slate-400 font-normal lowercase italic">(opcional)</span>
                </label>
                <input
                  type="text"
                  placeholder="(11) 99999-9999"
                  value={clienteFone}
                  onChange={(e) => {
                    handlePhoneChange(e);
                    if (errors.clienteFone) setErrors({ ...errors, clienteFone: '' });
                  }}
                  className={`w-full bg-slate-50 text-slate-900 border ${
                    errors.clienteFone ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-blue-800'
                  } rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all`}
                />
                {errors.clienteFone && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.clienteFone}</p>
                )}
              </div>

              {/* Data Emissão */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Data de Emissão <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={dataEmissao}
                  onChange={(e) => {
                    setDataEmissao(e.target.value);
                    if (errors.dataEmissao) setErrors({ ...errors, dataEmissao: '' });
                  }}
                  className={`w-full bg-slate-50 text-slate-900 border ${
                    errors.dataEmissao ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-blue-800'
                  } rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all`}
                />
                {errors.dataEmissao && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.dataEmissao}</p>
                )}
              </div>

              {/* Vendedor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Vendedor / Consultor <span className="text-slate-400 font-normal lowercase italic">(opcional)</span>
                </label>
                <select
                  value={vendedor}
                  onChange={(e) => {
                    setVendedor(e.target.value);
                    if (errors.vendedor) setErrors({ ...errors, vendedor: '' });
                  }}
                  className={`w-full bg-slate-50 text-slate-900 border ${
                    errors.vendedor ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-blue-800'
                  } rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all`}
                >
                  <option value="">Selecione o Vendedor...</option>
                  {[...usuarios]
                    .sort((a, b) => a.nome.localeCompare(b.nome))
                    .map((user) => (
                      <option key={user.email} value={user.nome}>
                        {user.nome}
                      </option>
                    ))}
                </select>
                {errors.vendedor && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.vendedor}</p>
                )}
              </div>

              {/* Validade Dias */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Validade do Orçamento (Dias)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={validadeDias}
                  onChange={(e) => setValidadeDias(Number(e.target.value) || 5)}
                  className="w-full bg-slate-50 text-slate-900 border border-slate-300 focus:border-blue-800 rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all"
                />
              </div>

              {/* Observação */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Mensagem no Rodapé (Obs)
                </label>
                <input
                  type="text"
                  placeholder="OBRIGADO PELA PREFERÊNCIA!"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 border border-slate-300 focus:border-blue-800 rounded-lg px-4 py-2 text-sm focus:outline-hidden transition-all"
                />
              </div>
            </div>
          </div>

          {/* Sessão 2: Itens do Orçamento */}
          <div className="border-t border-slate-100 pt-6">
            {/* Mensagem de Erro de itens */}
            {errors.itens && (
              <div className="mb-4">
                <span className="text-sm font-semibold bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-200 inline-block">
                  {errors.itens}
                </span>
              </div>
            )}



             {/* Manual item draft row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6 bg-slate-50 border border-slate-200/80 p-4 rounded-xl">
              <div className="md:col-span-6">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Peça ou Serviço</label>
                <input
                  type="text"
                  list="pecas-servicos-list"
                  placeholder="EX: JOGO DE VELAS BOSCH ORIGINAL"
                  value={itemDescricao}
                  onChange={(e) => {
                    const val = e.target.value;
                    setItemDescricao(val);
                    const matched = SUGESTOES_SERVICOS.find(
                      s => s.descricao.toUpperCase() === val.toUpperCase()
                    );
                    if (matched) {
                      setItemPreco(matched.precoUnitario.toFixed(2).replace('.', ','));
                    }
                  }}
                  className="w-full bg-white text-slate-900 border border-slate-300 rounded-lg px-3 py-1.5 text-sm uppercase focus:outline-hidden focus:border-blue-800"
                />
                <datalist id="pecas-servicos-list">
                  {[...SUGESTOES_SERVICOS]
                    .sort((a, b) => a.descricao.localeCompare(b.descricao))
                    .map((sug, i) => (
                      <option key={i} value={sug.descricao} />
                    ))}
                </datalist>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Qtd</label>
                <input
                  type="number"
                  min="1"
                  value={itemQtd}
                  onChange={(e) => setItemQtd(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-white text-slate-900 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-hidden focus:border-blue-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Preço Unit. (R$)</label>
                <input
                  type="text"
                  placeholder="0,00"
                  value={itemPreco}
                  onChange={(e) => setItemPreco(e.target.value)}
                  className="w-full bg-white text-slate-900 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-hidden focus:border-blue-800"
                />
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="button"
                  id="btn-add-item-draft"
                  onClick={() => handleAddItem()}
                  className="w-full h-[38px] bg-[#00236f] text-white hover:bg-blue-900 font-bold rounded-lg text-xs flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADICIONAR</span>
                </button>
              </div>
            </div>

            {/* List Table */}
            <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4 w-1/2">Item Descrição</th>
                    <th className="py-3 px-4 text-center w-1/6">Quantidade</th>
                    <th className="py-3 px-4 text-right w-1/6">Preço Unitário</th>
                    <th className="py-3 px-4 text-right w-1/6">Total</th>
                    <th className="py-3 px-4 text-center w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                  {itens.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        Nenhum item adicionado a este orçamento ainda. Use os atalhos acima ou preencha a linha de rascunho.
                      </td>
                    </tr>
                  ) : (
                    itens.map((item, index) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={item.descricao}
                            onChange={(e) => handleUpdateItemInline(item.id, 'descricao', e.target.value.toUpperCase())}
                            className="w-full bg-zinc-50 border border-slate-200 px-2.5 py-1 rounded-md text-xs font-semibold focus:outline-hidden focus:border-blue-800 uppercase"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input
                            type="number"
                            min="1"
                            value={item.qtd}
                            onChange={(e) => handleUpdateItemInline(item.id, 'qtd', e.target.value)}
                            className="w-20 text-center bg-zinc-50 border border-slate-200 px-2 py-1 rounded-md text-xs focus:outline-hidden focus:border-blue-800 font-bold"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={item.precoUnitario}
                            onChange={(e) => handleUpdateItemInline(item.id, 'precoUnitario', e.target.value)}
                            className="w-28 text-right bg-zinc-50 border border-slate-200 px-2.5 py-1 rounded-md text-xs font-mono focus:outline-hidden focus:border-blue-800 font-bold"
                          />
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          R$ {(item.qtd * item.precoUnitario).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-slate-100 transition-all"
                            title="Remover item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Indicator Block */}
            <div className="flex justify-end mt-4">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-6 py-4 flex items-center justify-between gap-12 w-full md:w-auto">
                <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Subtotal Geral:</span>
                <span className="text-2xl font-extrabold text-blue-900 font-mono">
                  {totalGeral.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="border-t border-slate-100 pt-6 flex justify-between items-center">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-save-submit"
              className="px-6 py-2.5 bg-[#00236f] text-white hover:bg-blue-950 font-bold rounded-lg text-sm flex items-center gap-2 shadow-md active:scale-95 hover:shadow-lg transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar e Ver Cupom</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
