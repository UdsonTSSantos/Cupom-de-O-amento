import React, { useState, useEffect } from 'react';
import { ViewMode, Orcamento, OficinaConfig, Usuario } from './types';
import { DEFAULT_OFICINA, INITIAL_ORCAMENTOS } from './data';
import Dashboard from './components/Dashboard';
import OrcamentoForm from './components/OrcamentoForm';
import ReceiptView from './components/ReceiptView';
import LoginScreen from './components/LoginScreen';
import UsersManage from './components/UsersManage';
import { Wrench, ChevronLeft } from 'lucide-react';

export default function App() {
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [oficinaConfig, setOficinaConfig] = useState<OficinaConfig>(DEFAULT_OFICINA);
  const [viewMode, setViewMode] = useState<ViewMode>('LIST');
  const [activeOrcamento, setActiveOrcamento] = useState<Orcamento | null>(null);

  // Controle especial para visualização pública e compartilhamento direto
  const [isStandalonePreview, setIsStandalonePreview] = useState(false);
  const [standaloneError, setStandaloneError] = useState(false);

  // Carrega ou inicializa a lista de usuários
  const [usuarios, setUsuarios] = useState<Usuario[]>(() => {
    const saved = localStorage.getItem('mecanicapro_usuarios');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erro ao ler mecanicapro_usuarios', e);
      }
    }
    // Administrador padrão solicitado
    const defaultUsers: Usuario[] = [
      {
        email: 'suporte@ast7.com.br',
        senha: '26843831',
        nome: 'Suporte AST7',
        isAdmin: true
      }
    ];
    localStorage.setItem('mecanicapro_usuarios', JSON.stringify(defaultUsers));
    return defaultUsers;
  });

  // Carrega o usuário logado atualmente na sessão
  const [currentUser, setCurrentUser] = useState<Usuario | null>(() => {
    const saved = localStorage.getItem('mecanicapro_sessao');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erro ao ler mecanicapro_sessao', e);
      }
    }
    return null;
  });

  const handleLogin = (user: Usuario) => {
    setCurrentUser(user);
    localStorage.setItem('mecanicapro_sessao', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mecanicapro_sessao');
    setViewMode('LIST');
  };

  const handleAddUsuario = (user: Usuario) => {
    const updated = [...usuarios, user];
    setUsuarios(updated);
    localStorage.setItem('mecanicapro_usuarios', JSON.stringify(updated));
  };

  const handleDeleteUsuario = (email: string) => {
    const updated = usuarios.filter(u => u.email.toLowerCase() !== email.toLowerCase());
    setUsuarios(updated);
    localStorage.setItem('mecanicapro_usuarios', JSON.stringify(updated));
  };


  // Inicializa dados e verifica parâmetros URL para linkagem direta
  useEffect(() => {
    // 1. Carrega dados salvos da oficina ou define padrões
    const savedOficina = localStorage.getItem('mecanicapro_oficina');
    let currentOficina = DEFAULT_OFICINA;
    if (savedOficina) {
      try {
        currentOficina = JSON.parse(savedOficina);
        setOficinaConfig(currentOficina);
      } catch (e) {
        console.error('Erro ao ler mecanicapro_oficina', e);
      }
    } else {
      localStorage.setItem('mecanicapro_oficina', JSON.stringify(DEFAULT_OFICINA));
    }

    // 2. Carrega lista de orçamentos ou define iniciais
    const savedOrcamentos = localStorage.getItem('mecanicapro_orcamentos');
    let loadedOrcamentos: Orcamento[] = [];
    if (savedOrcamentos) {
      try {
        loadedOrcamentos = JSON.parse(savedOrcamentos);
        setOrcamentos(loadedOrcamentos);
      } catch (e) {
        console.error('Erro ao ler mecanicapro_orcamentos', e);
        loadedOrcamentos = INITIAL_ORCAMENTOS;
        setOrcamentos(INITIAL_ORCAMENTOS);
        localStorage.setItem('mecanicapro_orcamentos', JSON.stringify(INITIAL_ORCAMENTOS));
      }
    } else {
      loadedOrcamentos = INITIAL_ORCAMENTOS;
      setOrcamentos(INITIAL_ORCAMENTOS);
      localStorage.setItem('mecanicapro_orcamentos', JSON.stringify(INITIAL_ORCAMENTOS));
    }

    // 3. Verifica rota de Preview compartilhada (?preview=ID_ORCAMENTO)
    const urlParams = new URLSearchParams(window.location.search);
    const previewId = urlParams.get('preview');

    if (previewId) {
      const match = loadedOrcamentos.find(o => o.id === previewId);
      if (match) {
        setActiveOrcamento(match);
        setIsStandalonePreview(true);
        setViewMode('PREVIEW');
      } else {
        // Tenta buscar nos padrões estáticos como contingência rápida
        const fallbackMatch = INITIAL_ORCAMENTOS.find(o => o.id === previewId);
        if (fallbackMatch) {
          setActiveOrcamento(fallbackMatch);
          setIsStandalonePreview(true);
          setViewMode('PREVIEW');
        } else {
          setIsStandalonePreview(true);
          setStandaloneError(true);
        }
      }
    }
  }, []);

  // Persiste a lista de orçamentos se alterada
  const saveOrcamentosToStorage = (updatedList: Orcamento[]) => {
    setOrcamentos(updatedList);
    localStorage.setItem('mecanicapro_orcamentos', JSON.stringify(updatedList));
  };

  // Salva novos dados de oficina no LocalStorage e atualiza o estado
  const handleUpdateOficina = (newConfig: OficinaConfig) => {
    setOficinaConfig(newConfig);
    localStorage.setItem('mecanicapro_oficina', JSON.stringify(newConfig));

    // Propaga novas informações de oficina para os orçamentos que usam a oficina original
    const updatedOrcamentos = orcamentos.map(orc => ({
      ...orc,
      oficina: newConfig
    }));
    saveOrcamentosToStorage(updatedOrcamentos);
  };

  // Trata criação / edição de novos orçamentos
  const handleSaveOrcamento = (savedOrcamento: Orcamento) => {
    let updated: Orcamento[];
    const exists = orcamentos.some(o => o.id === savedOrcamento.id);

    if (exists) {
      // Editar orçamento existente
      updated = orcamentos.map(o => o.id === savedOrcamento.id ? savedOrcamento : o);
    } else {
      // Adicionar novo orçamento no topo da lista
      updated = [savedOrcamento, ...orcamentos];
    }

    saveOrcamentosToStorage(updated);
    setActiveOrcamento(savedOrcamento);
    setViewMode('PREVIEW');
  };

  // Trata exclusão de orçamentos
  const handleDeleteOrcamento = (id: string) => {
    const updated = orcamentos.filter(o => o.id !== id);
    saveOrcamentosToStorage(updated);
    if (activeOrcamento?.id === id) {
      setActiveOrcamento(null);
    }
  };

  const handleEditTrigger = (orcamento: Orcamento) => {
    setActiveOrcamento(orcamento);
    setViewMode('EDIT');
  };

  const handlePreviewTrigger = (orcamento: Orcamento) => {
    setActiveOrcamento(orcamento);
    setViewMode('PREVIEW');
  };

  const handleAddNewTrigger = () => {
    setActiveOrcamento(null);
    setViewMode('CREATE');
  };

  const handleGoBackToList = () => {
    setActiveOrcamento(null);
    setViewMode('LIST');
  };

  // Se houver um erro de link compartilhado que não existe
  if (isStandalonePreview && standaloneError) {
    return (
      <div id="standalone-error-screen" className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md border border-slate-200">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-sans">Orçamento Não Encontrado</h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            O documento solicitado não pôde ser localizado em nossa base de dados. Verifique a URL ou solicite uma nova via.
          </p>
          <a
            href={window.location.origin + window.location.pathname}
            className="inline-flex items-center gap-2 mt-6 px-5 py-2 bg-[#00236f] hover:bg-blue-950 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition-all shadow-md active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Painel Mecânica Pro</span>
          </a>
        </div>
      </div>
    );
  }

  // Se estiver carregando standalone de cliente sem erros
  if (isStandalonePreview && activeOrcamento) {
    return (
      <div className="bg-slate-100 min-h-screen">
        <ReceiptView orcamento={activeOrcamento} standalone={true} />
        {/* Link flutuante pequeno caso queira abrir o software administrativo */}
        <div className="no-print fixed bottom-4 right-4 z-50">
          <a
            href={window.location.origin + window.location.pathname}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#00236f] hover:bg-blue-950 text-white font-sans text-xs font-bold rounded-full shadow-lg transition-all border border-blue-900 active:scale-95"
            title="Ir para o painel de faturamento"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Acessar Painel Central</span>
          </a>
        </div>
      </div>
    );
  }

  // Intercepta se o usuário administrativo não estiver autenticado
  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        usuariosList={usuarios}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* View routing router */}
      {viewMode === 'LIST' && (
        <Dashboard
          orcamentos={orcamentos}
          oficinaConfig={oficinaConfig}
          currentUser={currentUser}
          onSelectOrcamento={handlePreviewTrigger}
          onEditOrcamento={handleEditTrigger}
          onDeleteOrcamento={handleDeleteOrcamento}
          onAddNew={handleAddNewTrigger}
          onUpdateOficina={handleUpdateOficina}
          onLogout={handleLogout}
          onManageUsers={() => setViewMode('USERS_MANAGE')}
        />
      )}

      {(viewMode === 'CREATE' || viewMode === 'EDIT') && (
        <OrcamentoForm
          initialOrcamento={viewMode === 'EDIT' && activeOrcamento ? activeOrcamento : undefined}
          oficinaConfig={oficinaConfig}
          usuarios={usuarios}
          currentUser={currentUser}
          onSave={handleSaveOrcamento}
          onCancel={handleGoBackToList}
        />
      )}

      {viewMode === 'PREVIEW' && activeOrcamento && (
        <ReceiptView
          orcamento={activeOrcamento}
          onClose={handleGoBackToList}
        />
      )}

      {viewMode === 'USERS_MANAGE' && (
        <UsersManage
          usuarios={usuarios}
          currentUser={currentUser}
          onAddUsuario={handleAddUsuario}
          onDeleteUsuario={handleDeleteUsuario}
          onCancel={handleGoBackToList}
        />
      )}
    </div>
  );
}
