'use client'

import CrudPage from '../../../components/CrudPage'
import { useAuth } from '../../../context/AuthContext'
import { usuariosApi } from '../../../services/recursos'
import type { Campo, Coluna, Usuario } from '../../../types'
import { data } from '../../../utils/format'

const campos: Campo[] = [
  { nome: 'nmUsuario', rotulo: 'Nome' },
  { nome: 'dsEmail', rotulo: 'E-mail', tipo: 'email' },
  { nome: 'hashSenha', rotulo: 'Senha', tipo: 'password' },
]

const colunas: Coluna<Usuario>[] = [
  { chave: 'idUsuario', rotulo: 'ID' },
  { chave: 'nmUsuario', rotulo: 'Nome' },
  { chave: 'dsEmail', rotulo: 'E-mail' },
  { chave: 'dtCadastro', rotulo: 'Cadastro', formatar: data },
]

export default function UsuariosPage() {
  const { usuario, logout } = useAuth()

  return (
    <CrudPage<Usuario>
      titulo="Usuários"
      subtitulo="Consulte, cadastre, atualize e remova usuários"
      rotuloSingular="Usuário"
      recurso={usuariosApi}
      campos={campos}
      colunas={colunas}
      chaveId="idUsuario"
      // se o usuário excluir a própria conta, volta para o login
      aposExcluir={(item) => {
        if (item.idUsuario === usuario?.idUsuario) logout()
      }}
    />
  )
}
