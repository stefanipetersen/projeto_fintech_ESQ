'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import Alert from '../../../components/Alert'
import ConfirmDialog from '../../../components/ConfirmDialog'
import FormModal from '../../../components/FormModal'
import PageHeader from '../../../components/PageHeader'
import Toggle from '../../../components/Toggle'
import { useAuth } from '../../../context/AuthContext'
import { usePreferencias } from '../../../context/PreferenciasContext'
import {
  categoriasApi,
  contasApi,
  doUsuario,
  investimentosApi,
  perfilApi,
  usuariosApi,
} from '../../../services/recursos'
import type { Campo, Usuario } from '../../../types'

const camposSenha: Campo[] = [
  { nome: 'senhaAtual', rotulo: 'Senha atual', tipo: 'password' },
  { nome: 'novaSenha', rotulo: 'Nova senha', tipo: 'password' },
  { nome: 'confirmacao', rotulo: 'Confirmar nova senha', tipo: 'password' },
]

const SECOES = [
  { id: 'perfil', rotulo: 'Perfil', icone: 'ph-user' },
  { id: 'seguranca', rotulo: 'Segurança', icone: 'ph-lock-simple' },
  { id: 'preferencias', rotulo: 'Preferências', icone: 'ph-sliders-horizontal' },
  { id: 'conta', rotulo: 'Ações da conta', icone: 'ph-download-simple' },
]

function iniciais(nome: string) {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

export default function ConfiguracoesPage() {
  const { usuario, logout, atualizarUsuario } = useAuth()
  const { preferencias, salvar } = usePreferencias()
  const router = useRouter()
  const idUsuario = usuario?.idUsuario
  const [perfil, setPerfil] = useState<Usuario | null>(null)
  const [editando, setEditando] = useState(false)
  const [form, setForm] = useState({ nmUsuario: '', dsEmail: '', nrTelefone: '', dtNascimento: '' })
  const [salvandoPerfil, setSalvandoPerfil] = useState(false)
  const [trocandoSenha, setTrocandoSenha] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  useEffect(() => {
    if (idUsuario === undefined) return
    usuariosApi
      .buscar(idUsuario)
      .then(setPerfil)
      .catch((e: Error) => setErro(e.message))
  }, [idUsuario])

  function iniciarEdicao() {
    if (!perfil) return
    setForm({
      nmUsuario: perfil.nmUsuario,
      dsEmail: perfil.dsEmail,
      nrTelefone: perfil.nrTelefone ?? '',
      dtNascimento: perfil.dtNascimento ?? '',
    })
    setSucesso('')
    setErro('')
    setEditando(true)
  }

  async function salvarPerfil(evento: FormEvent) {
    evento.preventDefault()
    if (idUsuario === undefined) return
    setSalvandoPerfil(true)
    setErro('')
    try {
      const atualizado = await perfilApi.atualizar(idUsuario, {
        nmUsuario: form.nmUsuario,
        dsEmail: form.dsEmail,
        nrTelefone: form.nrTelefone || null,
        dtNascimento: form.dtNascimento || null,
      })
      setPerfil(atualizado)
      atualizarUsuario(atualizado)
      setEditando(false)
      setSucesso('Perfil atualizado com sucesso')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setSalvandoPerfil(false)
    }
  }

  async function alterarSenha(valores: Record<string, unknown>) {
    if (idUsuario === undefined) return
    if (valores.novaSenha !== valores.confirmacao) throw new Error('A confirmação não confere com a nova senha')
    const resposta = await perfilApi.alterarSenha(idUsuario, String(valores.senhaAtual), String(valores.novaSenha))
    setTrocandoSenha(false)
    setSucesso(resposta.mensagem)
  }

  async function mudarPreferencia(mudanca: Parameters<typeof salvar>[0]) {
    setErro('')
    try {
      await salvar(mudanca)
      setSucesso('Preferências atualizadas')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  async function exportarDados() {
    if (idUsuario === undefined) return
    try {
      const [contas, investimentos, categorias, transacoes, metas, contribuicoes] = await Promise.all([
        contasApi.listar().then((l) => l.filter((c) => c.idUsuario === idUsuario)),
        investimentosApi.listar().then((l) => l.filter((i) => i.idUsuario === idUsuario)),
        doUsuario.categorias(idUsuario),
        doUsuario.transacoes(idUsuario),
        doUsuario.metas(idUsuario),
        doUsuario.contribuicoes(idUsuario),
      ])
      const dados = { perfil, preferencias, contas, investimentos, categorias, transacoes, metas, contribuicoes }
      const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'meus-dados-esq.json'
      link.click()
      URL.revokeObjectURL(url)
      setSucesso('Dados exportados com sucesso')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  async function excluirConta() {
    if (idUsuario === undefined) return
    setExcluindo(false)
    try {
      await usuariosApi.remover(idUsuario)
      logout()
      router.push('/login')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  if (!perfil) return erro ? <Alert tipo="erro">{erro}</Alert> : <p className="text-textSecondary">Carregando...</p>

  return (
    <div>
      <PageHeader titulo="Configurações" />

      {sucesso && <Alert tipo="sucesso" onFechar={() => setSucesso('')}>{sucesso}</Alert>}
      {erro && <Alert tipo="erro" onFechar={() => setErro('')}>{erro}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 items-start">
        <nav className="card p-3 hidden lg:block sticky top-0" aria-label="Seções das configurações">
          {SECOES.map((s) => (
            <button
              key={s.id}
              onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-textSecondary hover:bg-soft hover:text-primary transition-colors"
            >
              <i className={`ph ${s.icone} text-xl`}></i>
              {s.rotulo}
            </button>
          ))}
        </nav>

        <div className="space-y-6">
          <section id="perfil" className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Informações do perfil</h3>
              {!editando && (
                <button onClick={iniciarEdicao} className="btn-outline text-primary py-2">
                  Editar perfil
                </button>
              )}
            </div>
            <form onSubmit={salvarPerfil} className="flex flex-col sm:flex-row gap-6">
              <span className="w-28 h-28 shrink-0 rounded-full bg-soft text-primary text-3xl font-semibold flex items-center justify-center">
                {iniciais(perfil.nmUsuario)}
              </span>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm text-textSecondary mb-1.5">Nome completo</span>
                  <input
                    className="input"
                    disabled={!editando}
                    required
                    value={editando ? form.nmUsuario : perfil.nmUsuario}
                    onChange={(e) => setForm({ ...form, nmUsuario: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="block text-sm text-textSecondary mb-1.5">E-mail</span>
                  <input
                    className="input"
                    type="email"
                    disabled={!editando}
                    required
                    value={editando ? form.dsEmail : perfil.dsEmail}
                    onChange={(e) => setForm({ ...form, dsEmail: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="block text-sm text-textSecondary mb-1.5">Telefone</span>
                  <input
                    className="input"
                    disabled={!editando}
                    placeholder="(00) 00000-0000"
                    autoComplete="off"
                    value={editando ? form.nrTelefone : perfil.nrTelefone ?? ''}
                    onChange={(e) => setForm({ ...form, nrTelefone: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="block text-sm text-textSecondary mb-1.5">Data de nascimento</span>
                  <input
                    className="input"
                    type="date"
                    disabled={!editando}
                    value={editando ? form.dtNascimento : perfil.dtNascimento ?? ''}
                    onChange={(e) => setForm({ ...form, dtNascimento: e.target.value })}
                  />
                </label>
                {editando && (
                  <div className="md:col-span-2 flex justify-end gap-3">
                    <button type="button" onClick={() => setEditando(false)} className="btn-outline">
                      Cancelar
                    </button>
                    <button type="submit" disabled={salvandoPerfil} className="btn-primary">
                      {salvandoPerfil ? 'Salvando...' : 'Salvar'}
                    </button>
                  </div>
                )}
              </div>
            </form>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <section id="seguranca" className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Segurança da conta</h3>
              <div className="flex items-center gap-4">
                <span className="w-11 h-11 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
                  <i className="ph ph-lock-simple text-xl"></i>
                </span>
                <div className="flex-1">
                  <p className="font-medium">Senha</p>
                  <p className="text-xs text-textSecondary">Altere sua senha regularmente para manter sua conta segura.</p>
                </div>
                <button onClick={() => { setSucesso(''); setTrocandoSenha(true) }} className="btn-outline py-2 text-sm">
                  Alterar senha
                </button>
              </div>
            </section>

            <section id="preferencias" className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Preferências</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Moeda padrão</p>
                    <p className="text-xs text-textSecondary">Defina a moeda padrão do sistema.</p>
                  </div>
                  <select
                    className="input w-auto py-2"
                    aria-label="Moeda padrão"
                    value={preferencias.cdMoeda}
                    onChange={(e) => mudarPreferencia({ cdMoeda: e.target.value })}
                  >
                    <option value="BRL">BRL (R$)</option>
                    <option value="USD">USD (US$)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Data padrão</p>
                    <p className="text-xs text-textSecondary">Escolha o formato de data que preferir.</p>
                  </div>
                  <select
                    className="input w-auto py-2"
                    aria-label="Data padrão"
                    value={preferencias.cdFormatoData}
                    onChange={(e) => mudarPreferencia({ cdFormatoData: e.target.value })}
                  >
                    <option value="DD/MM/AAAA">DD/MM/AAAA</option>
                    <option value="MM/DD/AAAA">MM/DD/AAAA</option>
                    <option value="AAAA-MM-DD">AAAA-MM-DD</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Tema claro</p>
                    <p className="text-xs text-textSecondary">Desligue para usar o tema escuro.</p>
                  </div>
                  <Toggle rotulo="Tema claro" ligado={preferencias.flTemaClaro} onChange={(v) => mudarPreferencia({ flTemaClaro: v })} />
                </div>
              </div>
            </section>
          </div>

          <section id="conta" className="card p-6">
            <h3 className="text-lg font-semibold mb-4">Ações da conta</h3>
            <div className="divide-y divide-cardBorder">
              <div className="flex items-center gap-4 py-4">
                <span className="w-11 h-11 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
                  <i className="ph ph-trash text-xl"></i>
                </span>
                <div className="flex-1">
                  <p className="font-medium">Excluir conta</p>
                  <p className="text-xs text-textSecondary">Esta ação é permanente e não pode ser desfeita.</p>
                </div>
                <button onClick={() => setExcluindo(true)} className="btn border border-error text-error hover:bg-error/10 py-2 text-sm">
                  Excluir
                </button>
              </div>
              <div className="flex items-center gap-4 py-4">
                <span className="w-11 h-11 rounded-xl bg-soft text-primary flex items-center justify-center shrink-0">
                  <i className="ph ph-download-simple text-xl"></i>
                </span>
                <div className="flex-1">
                  <p className="font-medium">Exportar meus dados</p>
                  <p className="text-xs text-textSecondary">Baixe um arquivo com todos os seus dados financeiros.</p>
                </div>
                <button onClick={exportarDados} className="btn-outline py-2 text-sm">
                  Exportar
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {trocandoSenha && (
        <FormModal
          titulo="Alterar senha"
          campos={camposSenha}
          valoresIniciais={{}}
          onSalvar={alterarSenha}
          onCancelar={() => setTrocandoSenha(false)}
          rotuloSalvar="Alterar senha"
        />
      )}

      {excluindo && (
        <ConfirmDialog
          titulo="Excluir conta"
          texto="Deseja realmente excluir a sua conta? Esta ação é permanente. Se você ainda tiver contas ou investimentos cadastrados, exclua-os antes."
          rotuloConfirmar="Excluir conta"
          onConfirmar={excluirConta}
          onCancelar={() => setExcluindo(false)}
        />
      )}
    </div>
  )
}
