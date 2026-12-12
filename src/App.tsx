
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Settings,
  Search,
  Clock,
  DollarSign,
  Menu,
  X,
  Check,
  Ban,
  CheckCircle,
} from 'lucide-react'
import './App.css'

type Pagina = 'Visão geral' | 'Agendamentos' | 'Clientes' | 'Relatórios' | 'Configurações'
type Status = 'Confirmado' | 'Pendente' | 'Concluído' | 'Cancelado'

type Agendamento = {
  id: string
  cliente: string
  servico: string
  horario: string
  status: Status
}

function App() {
  useState(() => {
  supabase
    .from('services')
    .select('*')
    .limit(1)
    .then(({ data, error }) => {
      if (error) {
        console.error('Erro no Supabase:', error.message)
      } else {
        console.log('Conexão com Supabase OK!', data)
      }
    })
})
  const [pagina, setPagina] = useState<Pagina>('Visão geral')
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('Todos')
  const [menuAberto, setMenuAberto] = useState(false)

 const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
 useEffect(() => {
  async function carregarAgendamentos() {
    const { data, error } = await supabase
      .from('appointments')
      .select('id, service_name, start_time, status, clients(name)')
      .order('appointment_date', { ascending: true })

    if (error) {
      console.error('Erro ao carregar agendamentos:', error.message)
      return
    }

    const lista: Agendamento[] = (data ?? []).map((item) => ({
      id: item.id,
     cliente: item.clients?.[0]?.name ?? 'Cliente',
      servico: item.service_name ?? '',
      horario: item.start_time?.slice(0, 5) ?? '',
      status: item.status as Status,
    }))

    setAgendamentos(lista)
  }

  carregarAgendamentos()
}, [])

  const menu = [
    { nome: 'Visão geral' as Pagina, icone: LayoutDashboard },
    { nome: 'Agendamentos' as Pagina, icone: CalendarDays },
    { nome: 'Clientes' as Pagina, icone: Users },
    { nome: 'Relatórios' as Pagina, icone: ChartNoAxesCombined },
    { nome: 'Configurações' as Pagina, icone: Settings },
  ]

  function mudarStatus(id: string, novoStatus: Status) {
    setAgendamentos((anterior) =>
      anterior.map((item) =>
        item.id === id ? { ...item, status: novoStatus } : item
      )
    )
  }

  const agendamentosFiltrados = agendamentos.filter((item) => {
    const correspondeBusca = item.cliente.toLowerCase().includes(busca.toLowerCase())
    const correspondeFiltro = filtro === 'Todos' || item.status === filtro
    return correspondeBusca && correspondeFiltro
  })

  function mudarPagina(nome: Pagina) {
    setPagina(nome)
    setMenuAberto(false)
  }

  return (
    <div className="app">
      <aside className={`sidebar ${menuAberto ? 'aberto' : ''}`}>
        <div className="logo">
          <img
  src="/afro-encanto-logo.png"
  alt="Afro Encanto"
  className="logo-imagem"
/>
          <div>
            <h1>SnakeFlow</h1>
            <p>Gestão do salão</p>
          </div>
          <button className="fechar-menu" onClick={() => setMenuAberto(false)}>
            <X />
          </button>
        </div>

        <p className="menu-titulo">MENU PRINCIPAL</p>

        <nav>
          {menu.map((item) => {
            const Icone = item.icone
            return (
              <button
                key={item.nome}
                className={`menu-item ${pagina === item.nome ? 'ativo' : ''}`}
                onClick={() => mudarPagina(item.nome)}
              >
                <Icone size={19} />
                <span>{item.nome}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-rodape">
          <span>SnakeFlow © 2026</span>
          <small>Gestão simples e inteligente.</small>
        </div>
      </aside>

      {menuAberto && (
        <div className="fundo-menu" onClick={() => setMenuAberto(false)} />
      )}

      <main className="conteudo">
        <header className="topo">
          <button className="abrir-menu" onClick={() => setMenuAberto(true)}>
            <Menu />
          </button>
          <div>
            <span className="topo-subtitulo">PAINEL ADMINISTRATIVO</span>
            <h2>{pagina}</h2>
          </div>
          <span className="usuario">Administradora</span>
        </header>

        {pagina === 'Visão geral' && (
          <>
            <section className="boas-vindas">
              <h2>Olá, seja bem-vinda! 👋</h2>
              <p>Acompanhe o movimento do seu salão hoje.</p>
            </section>

            <section className="resumo">
              <div className="card">
                <CalendarDays />
                <p>Agendamentos</p>
                <strong>{agendamentos.filter(a => a.status !== 'Cancelado').length}</strong>
              </div>
              <div className="card">
                <Users />
                <p>Clientes</p>
                <strong>3</strong>
              </div>
              <div className="card">
                <DollarSign />
                <p>Faturamento previsto</p>
                <strong>R$ 880,00</strong>
              </div>
            </section>

            <Agenda
              agendamentos={agendamentos}
              busca={busca}
              setBusca={setBusca}
              filtro={filtro}
              setFiltro={setFiltro}
              agendamentosFiltrados={agendamentosFiltrados}
              mudarStatus={mudarStatus}
            />
          </>
        )}

        {pagina === 'Agendamentos' && (
          <section className="secao">
            <h2>Agenda do salão</h2>
            <p>Consulte e gerencie os atendimentos.</p>
            <Agenda
              agendamentos={agendamentos}
              busca={busca}
              setBusca={setBusca}
              filtro={filtro}
              setFiltro={setFiltro}
              agendamentosFiltrados={agendamentosFiltrados}
              mudarStatus={mudarStatus}
            />
          </section>
        )}

        {pagina === 'Clientes' && (
          <section className="secao">
            <h2>Clientes</h2>
            <p>Clientes cadastradas no salão.</p>
            {['Mariana Silva', 'Ana Paula', 'Camila Souza'].map((cliente) => (
              <div className="linha-cliente" key={cliente}>
                <Users size={19} />
                <strong>{cliente}</strong>
              </div>
            ))}
          </section>
        )}

        {pagina === 'Relatórios' && (
          <section className="secao">
            <h2>Relatórios</h2>
            <p>Resumo dos números do salão.</p>
            <div className="resumo">
              <div className="card">
                <CalendarDays />
                <p>Total de atendimentos</p>
                <strong>{agendamentos.filter(a => a.status === 'Concluído').length}</strong>
              </div>
              <div className="card">
                <CheckCircle />
                <p>Agendamentos confirmados</p>
                <strong>{agendamentos.filter(a => a.status === 'Confirmado').length}</strong>
              </div>
              <div className="card">
                <Ban />
                <p>Cancelamentos</p>
                <strong>{agendamentos.filter(a => a.status === 'Cancelado').length}</strong>
              </div>
            </div>
            <p className="aviso">Dados demonstrativos desta versão.</p>
          </section>
        )}

        {pagina === 'Configurações' && (
          <section className="secao">
            <h2>Configurações</h2>
            <p>Área de configurações do SnakeFlow.</p>
            <div className="linha-cliente">
              <Settings size={19} />
              <span>As opções de configuração serão adicionadas aqui.</span>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

type AgendaProps = {
  agendamentos: Agendamento[]
  busca: string
  setBusca: (valor: string) => void
  filtro: string
  setFiltro: (valor: string) => void
  agendamentosFiltrados: Agendamento[]
  mudarStatus: (id: number, status: Status) => void
}

function Agenda({
  busca,
  setBusca,
  filtro,
  setFiltro,
  agendamentosFiltrados,
  mudarStatus,
}: AgendaProps) {
  return (
    <section className="agenda">
      <div className="agenda-titulo">
        <div>
          <h2>Próximos agendamentos</h2>
          <p>Confira os atendimentos.</p>
        </div>
        <Clock />
      </div>

      <div className="filtros">
        <div className="campo-busca">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="Todos">Todos os status</option>
          <option value="Confirmado">Confirmados</option>
          <option value="Pendente">Pendentes</option>
          <option value="Concluído">Concluídos</option>
          <option value="Cancelado">Cancelados</option>
        </select>
      </div>

      {agendamentosFiltrados.length === 0 ? (
        <p className="sem-resultados">Nenhum agendamento encontrado.</p>
      ) : (
        agendamentosFiltrados.map((item) => (
          <div className="agendamento" key={item.id}>
            <div className="horario">{item.horario}</div>

            <div className="cliente">
              <strong>{item.cliente}</strong>
              <span>{item.servico}</span>
            </div>

            <span className={`status ${item.status.toLowerCase().replace('í', 'i')}`}>
              {item.status}
            </span>

            <div className="acoes-agendamento">
              {item.status === 'Pendente' && (
                <button
                  className="acao confirmar"
                  onClick={() => mudarStatus(item.id, 'Confirmado')}
                  title="Confirmar"
                >
                  <Check size={16} />
                  Confirmar
                </button>
              )}

              {item.status === 'Confirmado' && (
                <button
                  className="acao concluir"
                  onClick={() => mudarStatus(item.id, 'Concluído')}
                  title="Concluir"
                >
                  <CheckCircle size={16} />
                  Concluir
                </button>
              )}

              {(item.status === 'Pendente' || item.status === 'Confirmado') && (
                <button
                  className="acao cancelar"
                  onClick={() => mudarStatus(item.id, 'Cancelado')}
                  title="Cancelar"
                >
                  <Ban size={16} />
                  Cancelar
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </section>
  )
}

export default App
