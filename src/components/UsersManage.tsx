import React, { useState } from 'react';
import { Usuario } from '../types';
import { UserPlus, Trash2, ArrowLeft, Shield, ShieldAlert, Check, AlertCircle } from 'lucide-react';

interface UsersManageProps {
  usuarios: Usuario[];
  currentUser: Usuario | null;
  onAddUsuario: (usuario: Usuario) => void;
  onDeleteUsuario: (email: string) => void;
  onCancel: () => void;
}

export default function UsersManage({
  usuarios,
  currentUser,
  onAddUsuario,
  onDeleteUsuario,
  onCancel
}: UsersManageProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = email.trim().toLowerCase();

    if (!nome.trim() || !trimmedEmail || !senha) {
      setErrorMsg('Preencha todos os campos obrigatórios.');
      return;
    }

    // Verifica se já existe um usuário com esse email
    const emailExists = usuarios.some(u => u.email.toLowerCase() === trimmedEmail);
    if (emailExists) {
      setErrorMsg('Este e-mail de acesso já está cadastrado.');
      return;
    }

    const newUser: Usuario = {
      nome: nome.trim(),
      email: trimmedEmail,
      senha: senha,
      isAdmin: isAdmin
    };

    onAddUsuario(newUser);
    
    setSuccessMsg(`Usuário ${nome.trim()} criado com sucesso!`);
    
    // Limpa os campos
    setNome('');
    setEmail('');
    setSenha('');
    setIsAdmin(false);

    // Some com o feedback de sucesso depois de um tempo
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o Painel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Formulário de Criação (Coluna Esquerda) */}
        <div className="lg:col-span-5 bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden h-fit">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
            <h1 className="text-base font-bold text-slate-900 font-sans flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5 text-blue-900" />
              <span>Novo Operador / Login</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Somente Administradores podem registrar novos acessos ao sistema.
            </p>
          </div>

          <form onSubmit={handleAddUser} className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-red-50 text-red-700 text-xs font-semibold p-3 rounded-lg border border-red-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-green-50 text-green-700 text-xs font-semibold p-3 rounded-lg border border-green-100 flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Nome */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome do Operador
              </label>
              <input
                type="text"
                placeholder="EX: JOÃO CONSULTOR"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all uppercase font-medium"
              />
            </div>

            {/* E-mail */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                E-mail (Login)
              </label>
              <input
                type="email"
                placeholder="operador@oficina.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all font-medium"
              />
            </div>

            {/* Senha */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Senha de Acesso
              </label>
              <input
                type="text"
                placeholder="Senha numérica ou texto"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all font-mono font-bold"
              />
            </div>

            {/* Admin checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded-sm border-slate-300 text-blue-900 focus:ring-blue-900"
                />
                <div>
                  <span className="block text-xs font-bold text-slate-800 uppercase tracking-wide group-hover:text-slate-950 transition-colors">
                    Dar permissão de Administrador
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5 leading-normal">
                    Permite ao usuário gerenciar outros logins e dados cadastrais da oficina.
                  </span>
                </div>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              id="btn-add-user-submit"
              className="w-full py-2.5 bg-[#00236f] hover:bg-blue-950 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer mt-4"
            >
              CADASTRAR OPERADOR
            </button>
          </form>
        </div>

        {/* Listagem de Operadores (Coluna Direita) */}
        <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 font-sans">
                Controle de Acessos Ativos
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lista de funcionários que possuem login liberado nesta plataforma.
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-slate-200 px-2.5 py-1 rounded-md text-slate-600">
              {usuarios.length} operadores
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
            {usuarios.map((user) => {
              const isCurrentUser = currentUser?.email.toLowerCase() === user.email.toLowerCase();
              const isMasterUser = user.email.toLowerCase() === 'suporte@ast7.com.br';

              return (
                <div key={user.email} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full mt-0.5 ${
                      user.isAdmin ? 'bg-blue-50 text-blue-900' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {user.isAdmin ? <Shield className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                        <span>{user.nome}</span>
                        {isCurrentUser && (
                          <span className="text-[9px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded-full font-sans tracking-wide">
                            VOCÊ
                          </span>
                        )}
                        {isMasterUser && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full font-sans tracking-wide font-extrabold uppercase">
                            MASTER
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">{user.email}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Senha cadastrada: <span className="font-mono bg-slate-100 px-1 rounded-sm text-slate-600 font-bold">{user.senha}</span>
                      </div>
                    </div>
                  </div>

                  {/* Botão de Excluir */}
                  {!isMasterUser && !isCurrentUser && (
                    <button
                      onClick={() => {
                        if (confirm(`Tem certeza de que deseja revogar definitivamente o acesso de ${user.nome}?`)) {
                          onDeleteUsuario(user.email);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Excluir operador"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
