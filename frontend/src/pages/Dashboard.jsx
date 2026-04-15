import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../services/api";
import { Alert, Button, Card, MetricCard, PageHeader, StatusBadge } from "../components/ui";
import { useAuth } from "../context/AuthContext";

function dateKey(dateLike) {
  const d = new Date(dateLike);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function money(v) {
  return Number(v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function includesNormalized(source, target) {
  const src = normalize(source);
  const tgt = normalize(target);
  if (!src || !tgt) return false;
  return src.includes(tgt) || tgt.includes(src);
}

function Calendar({ currentMonth, selectedDate, groupedDates, onSelectDate, onPrev, onNext }) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));

  return (
    <Card className="p-5">
      <div className="mb-5 flex items-center justify-between">
        <button onClick={onPrev} className="btn">‹</button>
        <div className="app-text-primary text-base font-semibold capitalize">
          {currentMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
        </div>
        <button onClick={onNext} className="btn">›</button>
      </div>

      <div className="app-text-muted mb-3 grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.18em]">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} className="h-12" />;

          const key = dateKey(cell);
          const has = groupedDates[key]?.length;
          const isSelected = dateKey(selectedDate) === key;

          return (
            <button
              key={key}
              onClick={() => onSelectDate(cell)}
              className={`relative h-12 rounded-2xl border text-sm transition ${
                isSelected
                  ? "border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]"
                  : "border-[var(--app-border)] bg-[var(--app-surface-soft)] app-text-primary hover:bg-[color-mix(in_srgb,var(--app-surface-soft)_85%,transparent)]"
              }`}
            >
              {cell.getDate()}
              {has ? <span className="absolute bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--app-accent-strong)]" /> : null}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [imoveis, setImoveis] = useState([]);
  const [visitas, setVisitas] = useState([]);
  const [negociacoes, setNegociacoes] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [month, setMonth] = useState(new Date());

  async function load() {
    try {
      const requests = [
        api.get("/imoveis/"),
        api.get("/visitas/"),
        api.get("/negociacoes/"),
        api.get("/clientes/"),
      ];

      const [i, v, n, c] = await Promise.all(requests);

      setImoveis(i.data || []);
      setVisitas(v.data || []);
      setNegociacoes(n.data || []);
      setClientes(c.data || []);
    } catch {
      setError("Erro ao carregar dados do dashboard");
    }
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => {
    return visitas.reduce((acc, v) => {
      const k = dateKey(v.data_visita);
      if (!acc[k]) acc[k] = [];
      acc[k].push(v);
      return acc;
    }, {});
  }, [visitas]);

  const hoje = dateKey(new Date());
  const hojeLista = grouped[hoje] || [];
  const diaSelecionado = grouped[dateKey(selectedDate)] || [];

  const totalImoveis = useMemo(
  () =>
    imoveis.reduce((a, i) => {
      const valor =
        String(i.finalidade || "").toLowerCase() === "aluguel"
          ? Number(i.valor_locacao || 0)
          : Number(i.valor_venda || i.valor_locacao || 0);

      return a + valor;
    }, 0),
  [imoveis]
  );
  const totalNegociacoes = useMemo(() => negociacoes.reduce((a, n) => a + Number(n.valor_negociado || 0), 0), [negociacoes]);
  const totalComissao = useMemo(() => negociacoes.reduce((a, n) => a + Number(n.valor_lucro || 0), 0), [negociacoes]);

  const imoveisDisponiveis = useMemo(() => imoveis.filter((i) => String(i.status).toLowerCase() === "disponivel").length, [imoveis]);
  const negociacoesFechadas = useMemo(() => negociacoes.filter((n) => String(n.status).toLowerCase() === "fechada").length, [negociacoes]);

  const proximosCompromissos = useMemo(() => {
    const agora = new Date();
    return [...visitas]
      .filter((item) => new Date(item.data_visita) >= agora)
      .sort((a, b) => new Date(a.data_visita) - new Date(b.data_visita))
      .slice(0, 5);
  }, [visitas]);

  const ultimosImoveis = useMemo(() => [...imoveis].slice(-5).reverse(), [imoveis]);

  const possiveisMatches = useMemo(() => {
    const oportunidades = [];

    clientes.forEach((cliente) => {
      imoveis.forEach((imovel) => {
        let score = 0;
        const motivos = [];

        const interesseCliente = String(cliente.interesse || "").toLowerCase();
        const finalidadeImovel = String(imovel.finalidade || "").toLowerCase();

        if (
          (interesseCliente === "compra" && finalidadeImovel === "venda") ||
          (interesseCliente === "aluguel" && finalidadeImovel === "aluguel")
        ) {
          score += 3;
          motivos.push("interesse compatível");
        } else {
          return;
        }

        if (
          cliente.cidade_interesse &&
          (includesNormalized(imovel.cidade, cliente.cidade_interesse) ||
            includesNormalized(imovel.municipio, cliente.cidade_interesse))
        ) {
          score += 2;
          motivos.push("cidade compatível");
        }

        const valorImovel =
          finalidadeImovel === "aluguel"
            ? Number(imovel.valor_locacao || 0)
            : Number(imovel.valor_venda || 0);

        const faixaCliente = Number(cliente.faixa_preco || 0);
        if (faixaCliente > 0 && valorImovel > 0 && valorImovel <= faixaCliente) {
          score += 2;
          motivos.push("dentro da faixa");
        }

        if (
          cliente.tipo_area_interesse &&
          [
            imovel.aptidao,
            imovel.tipo_solo,
            imovel.uso_atual_area,
            imovel.titulo,
            imovel.nome_fazenda,
          ].some((campo) => includesNormalized(campo, cliente.tipo_area_interesse))
        ) {
          score += 2;
          motivos.push("tipo de área relacionado");
        }

        const areaCliente = Number(cliente.area_plantada_atual_interesse || 0);
        const areaImovel = Number(imovel.area_plantada_atual || imovel.area_agricultavel || 0);
        if (areaCliente > 0 && areaImovel > 0) {
          const toleranciaMin = areaCliente * 0.7;
          if (areaImovel >= toleranciaMin) {
            score += 1;
            motivos.push("área próxima do interesse");
          }
        }

        if (score >= 4) {
          oportunidades.push({
            clienteId: cliente.id,
            clienteNome: cliente.nome,
            imovelId: imovel.id,
            imovelTitulo: imovel.nome_fazenda || imovel.titulo || `Imóvel #${imovel.id}`,
            cidade: imovel.municipio || imovel.cidade || "-",
            valor: valorImovel,
            score,
            motivos,
          });
        }
      });
    });

    return oportunidades
      .sort((a, b) => b.score - a.score || b.valor - a.valor)
      .slice(0, 6);
  }, [clientes, imoveis]);

  return (
    <Layout>
      <PageHeader
        title="Dashboard"
        subtitle="Resumo financeiro, agenda do dia e visão operacional da empresa em um painel mais claro e profissional."
        badge="visão geral"
        actions={
          <>
            <Button onClick={() => navigate("/visitas")}>Agenda</Button>
            {user?.perfil !== "atendente" ? <Button variant="success" onClick={() => navigate("/negociacoes")}>Negociações</Button> : null}
            {String(user?.perfil).toLowerCase() === "admin" ? <Button variant="secondary" onClick={() => navigate("/corretores")}>Corretores</Button> : null}
          </>
        }
      />

      <div className="mb-6 space-y-3">
        {error ? <Alert>{error}</Alert> : null}
        {hojeLista.length > 0 ? (
          <Alert type="warning">
            Você tem {hojeLista.length} compromisso(s) hoje. Abra a agenda para acompanhar os horários do dia.
          </Alert>
        ) : (
          <Alert type="success">Nenhum compromisso agendado para hoje.</Alert>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <MetricCard title="Carteira de imóveis" value={money(totalImoveis)} hint={`${imoveis.length} imóvel(is) cadastrado(s)`} tone="cyan" />
        <MetricCard title="Valor em negociação" value={money(totalNegociacoes)} hint={`${negociacoes.length} negociação(ões)`} tone="emerald" />
        <MetricCard title="Comissão prevista" value={money(totalComissao)} hint={`${negociacoesFechadas} negociação(ões) fechada(s)`} tone="amber" />
        <MetricCard title="Compromissos de hoje" value={hojeLista.length} hint="visitas e reuniões do dia" tone="violet" />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <MetricCard title="Imóveis disponíveis" value={imoveisDisponiveis} hint="prontos para oferta" tone="emerald" />
        <MetricCard title="Negociações fechadas" value={negociacoesFechadas} hint="histórico já concluído" tone="cyan" />
        <MetricCard title="Clientes cadastrados" value={clientes.length} hint="base comercial ativa" tone="violet" />
        <MetricCard title="Visitas registradas" value={visitas.length} hint="agenda consolidada" tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[430px_1fr]">
        <Calendar
          currentMonth={month}
          selectedDate={selectedDate}
          groupedDates={grouped}
          onSelectDate={setSelectedDate}
          onPrev={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          onNext={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        />

        <Card>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="app-text-primary text-xl font-semibold">Agenda do dia selecionado</h2>
              <p className="app-text-secondary mt-1 text-sm">
                {selectedDate.toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button variant="secondary" onClick={() => navigate("/visitas")}>Abrir agenda</Button>
          </div>

          <div className="space-y-3">
            {diaSelecionado.length ? diaSelecionado.map((v) => (
              <div key={v.id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="app-text-primary text-sm font-semibold">
                      {new Date(v.data_visita).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} • {v.tipo || "compromisso"}
                    </div>
                    <div className="app-text-secondary mt-1 text-sm">Cliente #{v.cliente_id || "-"}</div>
                    {v.imovel_id ? <div className="app-text-muted mt-1 text-sm">Imóvel #{v.imovel_id}</div> : null}
                  </div>
                  <StatusBadge value={v.status || "agendada"} />
                </div>
              </div>
            )) : (
              <div className="app-text-muted rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6 text-sm">
                Nenhum compromisso para esta data.
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="app-text-primary text-xl font-semibold">Próximos compromissos</h2>
              <p className="app-text-secondary mt-1 text-sm">Visão rápida das próximas visitas e reuniões.</p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/visitas")}>Ver tudo</Button>
          </div>

          <div className="space-y-3">
            {proximosCompromissos.length ? proximosCompromissos.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4">
                <div className="app-text-primary text-sm font-semibold">
                  {new Date(item.data_visita).toLocaleDateString("pt-BR")} às {new Date(item.data_visita).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="app-text-secondary mt-1 text-sm">
                  {item.tipo || "compromisso"} • Cliente #{item.cliente_id || "-"}
                </div>
                <div className="mt-2">
                  <StatusBadge value={item.status || "agendada"} />
                </div>
              </div>
            )) : (
              <div className="app-text-muted rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6 text-sm">
                Não há compromissos futuros no momento.
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="app-text-primary text-xl font-semibold">Últimos imóveis cadastrados</h2>
              <p className="app-text-secondary mt-1 text-sm">Acesso rápido aos imóveis adicionados recentemente.</p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/imoveis")}>Abrir imóveis</Button>
          </div>

          <div className="space-y-3">
            {ultimosImoveis.length ? ultimosImoveis.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="app-text-primary truncate text-sm font-semibold">{item.titulo}</div>
                    <div className="app-text-muted mt-1 text-sm">{item.cidade || "-"} • {item.tipo || "-"}</div>
                    <div className="app-text-secondary mt-2 text-sm">{money(item.valor)}</div>
                  </div>
                  <StatusBadge value={item.status || "disponivel"} />
                </div>
              </div>
            )) : (
              <div className="app-text-muted rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6 text-sm">
                Nenhum imóvel cadastrado ainda.
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="app-text-primary text-xl font-semibold">Possíveis imóveis para clientes</h2>
              <p className="app-text-secondary mt-1 text-sm">
                Sugestões com base em interesse, cidade, faixa de preço, tipo de área e área plantada.
              </p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/clientes")}>Abrir clientes</Button>
          </div>

          <div className="space-y-3">
            {possiveisMatches.length ? possiveisMatches.map((match, index) => (
              <div key={`${match.clienteId}-${match.imovelId}-${index}`} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="app-text-primary text-sm font-semibold">
                      {match.clienteNome} pode combinar com {match.imovelTitulo}
                    </div>
                    <div className="app-text-secondary mt-1 text-sm">
                      {match.cidade} • {money(match.valor)}
                    </div>
                    <div className="app-text-muted mt-2 text-sm">
                      {match.motivos.join(" • ")}
                    </div>
                  </div>
                  <StatusBadge value={match.score >= 7 ? "alta" : "ativa"} />
                </div>
              </div>
            )) : (
              <div className="app-text-muted rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6 text-sm">
                Ainda não encontramos combinações fortes entre clientes e imóveis com os dados atuais.
              </div>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
