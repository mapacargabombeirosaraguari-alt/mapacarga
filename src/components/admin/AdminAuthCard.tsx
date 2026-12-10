import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  auth,
  registerAdminPassword,
  sendAdminPasswordReset,
  sendAdminVerification,
  signInAdminWithEmail,
  signInAdminWithGoogle,
  signOutAdminSession,
} from '../../lib/firebase';
import { BOOT_ADMIN_EMAIL } from '../../services/adminService';

interface AdminAuthCardProps {
  currentEmail: string | null;
  emailVerified: boolean;
  motivo?: string;
  onAuthenticated: () => Promise<void> | void;
}

type EmailMode = 'login' | 'criar' | 'reset';

export function AdminAuthCard({
  currentEmail,
  emailVerified,
  motivo,
  onAuthenticated,
}: AdminAuthCardProps) {
  const [mode, setMode] = useState<EmailMode>('login');
  const [email, setEmail] = useState(currentEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      return 'Habilite o provedor "E-mail/senha" ou "Google" no Console do Firebase (Authentication -> Sign-in method).';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'E-mail ou senha inválidos. Se for seu primeiro acesso por senha, clique na aba "Criar Senha".';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Este e-mail já possui senha cadastrada. Utilize a aba "Entrar" ou "Redefinir".';
    }
    if (code === 'auth/weak-password') {
      return 'A senha deve possuir pelo menos 6 caracteres.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Janela de login do Google fechada antes de concluir.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.';
    }
    return err instanceof Error ? err.message : 'Falha na autenticação administrativa.';
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    setInfo('');
    try {
      await signInAdminWithGoogle();
      await onAuthenticated();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const mail = email.trim().toLowerCase();
    if (!mail || !mail.includes('@')) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        if (!password) throw new Error('Informe sua senha.');
        await signInAdminWithEmail(mail, password);
        await onAuthenticated();
      } else if (mode === 'criar') {
        if (password.length < 6) throw new Error('A senha deve ter no mínimo 6 caracteres.');
        if (password !== confirmPassword) throw new Error('A confirmação de senha não confere.');
        await registerAdminPassword(mail, password);
        setInfo(
          'Senha criada! Enviamos um link de confirmação para o seu e-mail. Abra o link e depois clique em "Já verifiquei meu e-mail".'
        );
        await onAuthenticated();
      } else {
        await sendAdminPasswordReset(mail);
        setInfo('Enviamos as instruções de redefinição de senha para o seu e-mail.');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReloadVerification = async () => {
    setLoading(true);
    setError('');
    setInfo('');
    try {
      if (auth.currentUser) {
        await auth.currentUser.reload();
      }
      await onAuthenticated();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setError('');
    try {
      await sendAdminVerification(auth.currentUser);
      setInfo('Link de confirmação reenviado para sua caixa de entrada e spam.');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white border border-[#d4deda] rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#14221f]">Acesso Administrativo</h2>
          <p className="text-sm text-[#556b65] leading-relaxed">
            Entre com a conta oficial{' '}
            <strong className="font-mono-num text-[#14221f]">{BOOT_ADMIN_EMAIL}</strong> ou com um
            e-mail pessoal previamente autorizado no diretório de administradores.
          </p>
        </div>
      </div>

      {currentEmail && !emailVerified && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-3 text-sm text-[#14221f]">
          <p className="font-semibold text-[#9e5a08]">
            E-mail autenticado aguardando confirmação: {currentEmail}
          </p>
          <p className="text-xs text-[#556b65]">
            Confirme seu endereço clicando no link enviado ao seu e-mail antes de acessar o painel.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleReloadVerification}
              disabled={loading}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-3.5 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Já verifiquei meu e-mail
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-[#14221f] text-xs font-medium px-3.5 transition-colors"
            >
              Reenviar link
            </button>
            <button
              type="button"
              onClick={() => signOutAdminSession().then(() => onAuthenticated())}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-[#556b65] text-xs font-medium px-3.5 transition-colors"
            >
              Trocar conta
            </button>
          </div>
        </div>
      )}

      {currentEmail && emailVerified && motivo && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2 text-sm text-[#a62626]">
          <p className="font-semibold">Acesso não autorizado para {currentEmail}</p>
          <p className="text-xs">{motivo}</p>
          <button
            type="button"
            onClick={() => signOutAdminSession().then(() => onAuthenticated())}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-[#a62626] text-xs font-semibold px-3 transition-colors"
          >
            Sair desta conta
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {info && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#1b5e3d]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={loading}
        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 transition-colors disabled:opacity-60"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
        Entrar com Conta Google
      </button>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#d4deda]" />
        <span className="shrink mx-3 text-xs uppercase tracking-wider text-[#556b65] font-medium">
          ou acesso por e-mail e senha
        </span>
        <div className="flex-grow border-t border-[#d4deda]" />
      </div>

      <div className="flex rounded-lg bg-[#f4f7f5] p-1 border border-[#d4deda] gap-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`flex-1 min-h-[38px] rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
            mode === 'login' ? 'bg-white text-[#14221f] shadow-xs border border-[#d4deda]' : 'text-[#556b65]'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          Entrar
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('criar');
            setError('');
          }}
          className={`flex-1 min-h-[38px] rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
            mode === 'criar' ? 'bg-white text-[#14221f] shadow-xs border border-[#d4deda]' : 'text-[#556b65]'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          Criar Senha
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('reset');
            setError('');
          }}
          className={`flex-1 min-h-[38px] rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
            mode === 'reset' ? 'bg-white text-[#14221f] shadow-xs border border-[#d4deda]' : 'text-[#556b65]'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          Redefinir
        </button>
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-[#14221f] mb-1">
            E-mail administrativo
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={BOOT_ADMIN_EMAIL}
            className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f] focus:outline-none focus:border-[#27564d]"
          />
        </div>

        {mode !== 'reset' && (
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f] focus:outline-none focus:border-[#27564d]"
            />
          </div>
        )}

        {mode === 'criar' && (
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">
              Confirmar senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha escolhida"
              className="w-full min-h-[44px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm text-[#14221f] focus:outline-none focus:border-[#27564d]"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[44px] rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#1b3d37] text-sm font-semibold transition-colors disabled:opacity-60"
        >
          {mode === 'login'
            ? 'Entrar com E-mail e Senha'
            : mode === 'criar'
              ? 'Cadastrar Senha e Enviar Confirmação'
              : 'Enviar E-mail de Redefinição'}
        </button>
      </form>
    </div>
  );
}
