import React, { useState } from 'react';
import { Usuario } from '../types';
import { Wrench, Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (usuario: Usuario) => void;
  usuariosList: Usuario[];
}

export default function LoginScreen({ onLogin, usuariosList }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Por favor, preencha todos os campos.');
      return;
    }

    // Busca o usuário na lista correspondente
    const matchedUser = usuariosList.find(
      u => u.email.toLowerCase().trim() === email.toLowerCase().trim() && u.senha === password
    );

    if (matchedUser) {
      onLogin(matchedUser);
    } else {
      setErrorMsg('Login ou senha incorretos. Caso seja um operador, solicite as credenciais para o Administrador.');
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Header Visual */}
        <div className="bg-[#00236f] p-8 text-center text-white relative">
          <div className="absolute top-0 right-0 left-0 bottom-0 bg-[radial-gradient(circle_at_top_right,rgba(30,58,138,0.4),transparent)]"></div>
          
          <div className="w-14 h-14 bg-white/10 text-white rounded-full flex items-center justify-center mx-auto mb-3 border border-white/20 shadow-sm">
            <Wrench className="w-7 h-7" />
          </div>
          
          <h1 className="text-2xl font-black font-sans tracking-tight">Mecânica Pro</h1>
          <p className="text-xs text-blue-200/80 font-medium mt-1 uppercase tracking-wider">
            Painel Administrativo
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {errorMsg && (
            <div id="login-error-alert" className="bg-red-50 text-red-700 text-xs font-semibold p-3.5 rounded-lg border border-red-200 flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Email input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              E-mail de Acesso
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="EX: suporte@ast7.com.br"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full bg-slate-50 text-slate-900 border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all placeholder:text-slate-400 font-medium"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Senha de Segurança
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full bg-slate-50 text-slate-900 border border-slate-300 rounded-lg pl-10 pr-11 py-2.5 text-sm focus:outline-hidden focus:border-blue-800 focus:bg-white transition-all placeholder:text-slate-400 font-mono font-bold"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-hidden"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            id="btn-login-submit"
            className="w-full py-2.5 bg-[#00236f] hover:bg-blue-950 text-white font-bold rounded-lg text-sm transition-all shadow-md active:scale-[0.98] mt-2 cursor-pointer"
          >
            Entrar no Sistema
          </button>

          {/* Humility footer explaining authorization */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 font-medium leading-normal">
              Acesso restrito para operadores autorizados.<br />
              Seu acesso é controlado pelo Administrador da Oficina.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
