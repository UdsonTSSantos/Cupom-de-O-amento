import React, { useState } from 'react';
import { Orcamento, OficinaConfig, Usuario } from '../types';
import { formatCurrency, formatDateToBR } from '../data';
import { Search, Plus, Printer, Edit3, Trash2, Settings, Wrench, Calendar, DollarSign, Tag, Users, Shield, LogOut } from 'lucide-react';

interface DashboardProps {
  orcamentos: Orcamento[];
  oficinaConfig: OficinaConfig;
  currentUser: Usuario | null;
  onSelectOrcamento: (orcamento: Orcamento) => void;
  onEditOrcamento: (orcamento: Orcamento) => void;
  onDeleteOrcamento: (id: string) => void;
  onAddNew: () => void;
  onUpdateOficina: (config: OficinaConfig) => void;
  onLogout: () => void;
  onManageUsers: () => void;
}

export default function Dashboard({
  orcamentos,
  oficinaConfig,
  currentUser,
  onSelectOrcamento,
  onEditOrcamento,
  onDeleteOrcamento,
  onAddNew,
  onUpdateOficina,
  onLogout,
  onManageUsers
}: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // States para edição temporária dos dados da Oficina
  const [nomeOficina, setNomeOficina] = useState(oficinaConfig.nome);
  const [especialidadeOficina, setEspecialidadeOficina] = useState(oficinaConfig.especialidade);
  const [enderecoOficina, setEnderecoOficina] = useState(oficinaConfig.endereco);
  const [telefoneOficina, setTelefoneOficina] = useState(oficinaConfig.telefone);
  const [websiteOficina, setWebsiteOficina] = useState(oficinaConfig.website);

  // Calcula estatísticas reais a partir da lista
  const totalOrcamentos = orcamentos.length;
  const faturamentoTotal = orcamentos.reduce((acc, curr) => {
    const totalItens = curr.itens.reduce((sum, item) => sum + (item.qtd * item.precoUnitario), 0);
    return acc + totalItens;
  }, 0);
  
  const ticketMedio = totalOrcamentos > 0 ? faturamentoTotal / totalOrcamentos : 0;
  
  const totalProdutosServicos = orcamentos.reduce((acc, curr) => {
    return acc + curr.itens.reduce((sum, item) => sum + item.qtd, 0);
  }, 0);

  // Filtra orçamentos de acordo com o termo de busca
  const filteredOrcamentos = orcamentos.filter(orc => {
    const matchCliente = orc.clienteNome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchId = orc.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchVendedor = orc.vendedor.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCliente || matchId || matchVendedor;
  });

  // Salva novos dados de cabeçalho da oficina
  const handleSaveOficina = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeOficina.trim()) {
      alert("O nome da oficina não pode ser vazio.");
      return;
    }
    onUpdateOficina({
      nome: nomeOficina.trim(),
      especialidade: especialidadeOficina.trim(),
      endereco: enderecoOficina.trim(),
      telefone: telefoneOficina.trim(),
      website: websiteOficina.trim()
    });
    setIsConfigOpen(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Top User Session Bar */}
      {currentUser && (
        <div className="no-print bg-slate-100/80 border border-slate-200/50 rounded-xl px-4 py-3 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${currentUser.isAdmin ? 'bg-blue-100 text-blue-900' : 'bg-slate-200 text-slate-700'}`}>
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800 flex items-center gap-1.5 uppercase">
                <span>{currentUser.nome}</span>
                {currentUser.isAdmin && (
                  <span className="bg-blue-200/60 text-blue-900 font-sans font-extrabold text-[9px] px-1.5 py-0.5 rounded-sm tracking-wider">
                    ADMIN
                  </span>
                )}
              </div>
              <div className="text-slate-500 font-medium mt-0.5">{currentUser.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {currentUser.isAdmin && (
              <button
                id="btn-manage-users"
                onClick={onManageUsers}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-700 hover:text-blue-900 border border-slate-300 rounded-lg font-bold transition-all hover:bg-blue-50/50 cursor-pointer text-[11px]"
              >
                <Users className="w-3.5 h-3.5" />
                <span>GERENCIAR OPERADORES</span>
              </button>
            )}
            <button
              id="btn-logout"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100/70 rounded-lg font-bold transition-all cursor-pointer text-[11px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>SAIR</span>
            </button>
          </div>
        </div>
      )}

      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="bg-[#00236f] p-2 rounded-lg text-white">
              <Wrench className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 font-sans tracking-tight">
              Mecânica Pro <span className="font-normal text-slate-500">| ERP</span>
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Painel Geral de Emissão de Orçamentos e Cupons Térmicos para Impressoras de 80mm.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Botão Configuração da Oficina */}
          <button
            onClick={() => {
              // Sincroniza states temporários com a config atual
              setNomeOficina(oficinaConfig.nome);
              setEspecialidadeOficina(oficinaConfig.especialidade);
              setEnderecoOficina(oficinaConfig.endereco);
              setTelefoneOficina(oficinaConfig.telefone);
              setWebsiteOficina(oficinaConfig.website);
              setIsConfigOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 rounded-lg text-sm font-semibold shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Dados da Oficina</span>
          </button>

          {/* Botão Novo Orçamento */}
          <button
            onClick={onAddNew}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#00236f] hover:bg-blue-950 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Novo Orçamento</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Stat 1: Total Faturado */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Potencial Faturado</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1 font-mono">
              {formatCurrency(faturamentoTotal)}
            </span>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-green-700">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 2: Total Emitidos */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block font-sans">Orçamentos</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1 font-mono">
              {totalOrcamentos} emitidos
            </span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-[#00236f]">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 3: Ticket Médio */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Ticket Médio</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1 font-mono">
              {formatCurrency(ticketMedio)}
            </span>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-700">
            <Tag className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 4: Itens Movimentados */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Serviços e Peças</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1 font-mono">
              {totalProdutosServicos} un. total
            </span>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-purple-700">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Workspace Controls (Search, Filtration) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs mb-6 p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar orçamento por cliente, número ou vendedor do serviço..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-hidden focus:border-blue-800 transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Main Table Listing */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-6">Código / N°</th>
                <th className="py-3.5 px-6">Cliente</th>
                <th className="py-3.5 px-6">Data de Venda</th>
                <th className="py-3.5 px-6">Responsável</th>
                <th className="py-3.5 px-6 text-center">Itens Qtd</th>
                <th className="py-3.5 px-6 text-right">Valor Líquido</th>
                <th className="py-3.5 px-6 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700 font-sans">
              {filteredOrcamentos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    Nenhum orçamento encontrado correspondendo ao termo de busca.
                  </td>
                </tr>
              ) : (
                filteredOrcamentos.map((orc) => {
                  const orcTotal = orc.itens.reduce((sum, i) => sum + (i.qtd * i.precoUnitario), 0);
                  const totalQtd = orc.itens.reduce((sum, i) => sum + i.qtd, 0);

                  return (
                    <tr key={orc.id} className="hover:bg-slate-50/55 transition-colors">
                      {/* ID */}
                      <td className="py-4.5 id-col px-6 font-mono font-bold text-blue-900">
                        #{orc.id}
                      </td>
                      
                      {/* Cliente */}
                      <td className="py-4.5 px-6">
                        <div>
                          <div className="font-semibold text-slate-900">{orc.clienteNome}</div>
                          <div className="text-xs text-slate-400 font-medium mt-0.5">{orc.clienteFone}</div>
                        </div>
                      </td>

                      {/* Data */}
                      <td className="py-4.5 px-6 text-slate-500 font-medium">
                        {formatDateToBR(orc.dataEmissao)}
                      </td>

                      {/* Vendedor */}
                      <td className="py-4.5 px-6">
                        <span className="text-xs bg-slate-100 border border-slate-200 text-slate-600 font-semibold px-2.5 py-1 rounded-md">
                          {orc.vendedor}
                        </span>
                      </td>

                      {/* Itens Quantidade */}
                      <td className="py-4.5 px-6 text-center font-bold text-slate-600">
                        {totalQtd}
                      </td>

                      {/* Valor total */}
                      <td className="py-4.5 px-6 text-right font-mono font-extrabold text-slate-900">
                        {formatCurrency(orcTotal)}
                      </td>

                      {/* Ações */}
                      <td className="py-4.5 px-6">
                        <div className="flex items-center justify-center gap-1.5 no-print">
                          {/* Ver Cupom */}
                          <button
                            id={`btn-view-${orc.id}`}
                            onClick={() => onSelectOrcamento(orc)}
                            className="p-1 px-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100/80 rounded-md font-bold text-xs flex items-center gap-1 transition-all"
                            title="Ver Cupom Térmico"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Ver Cupom</span>
                          </button>

                          {/* Editar */}
                          <button
                            id={`btn-edit-${orc.id}`}
                            onClick={() => onEditOrcamento(orc)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-all"
                            title="Editar Dados"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Excluir */}
                          <button
                            id={`btn-delete-${orc.id}`}
                            onClick={() => {
                              if (confirm(`Tem certeza de que deseja permanentemente excluir o orçamento #${orc.id}?`)) {
                                onDeleteOrcamento(orc.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                            title="Excluir Orçamento"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workshop Configuration Dialog/Modal */}
      {isConfigOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in no-print">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all scale-100 animate-scale-up">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Settings className="w-4.5 h-4.5 text-blue-900" />
                <span>Dados de Identificação da Oficina</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Altere os campos abaixo para personalizar as vias impressas.
              </p>
            </div>

            <form onSubmit={handleSaveOficina} className="p-6 space-y-4">
              {/* Nome */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Nome Fantasia</label>
                <input
                  type="text"
                  required
                  value={nomeOficina}
                  onChange={(e) => setNomeOficina(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all uppercase"
                />
              </div>

              {/* Especialidade */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Subtítulo / Especialidade</label>
                <input
                  type="text"
                  value={especialidadeOficina}
                  onChange={(e) => setEspecialidadeOficina(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all uppercase"
                />
              </div>

              {/* Endereço */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Endereço Completo</label>
                <input
                  type="text"
                  value={enderecoOficina}
                  onChange={(e) => setEnderecoOficina(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all uppercase"
                />
              </div>

              {/* Contato fone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Telefone / Fixo de Contato</label>
                <input
                  type="text"
                  value={telefoneOficina}
                  onChange={(e) => setTelefoneOficina(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all"
                />
              </div>

              {/* Site */}
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">E-commerce / Website</label>
                <input
                  type="text"
                  value={websiteOficina}
                  onChange={(e) => setWebsiteOficina(e.target.value)}
                  className="w-full bg-slate-50 text-slate-950 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all"
                />
              </div>

              {/* Botões do Modal */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsConfigOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-all"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  id="btn-save-oficina"
                  className="px-5 py-2 bg-[#00236f] text-white hover:bg-blue-950 text-sm font-bold rounded-lg shadow-md active:scale-95 transition-all"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
