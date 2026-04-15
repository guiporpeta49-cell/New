import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api, { API_BASE_URL } from "../services/api";

function fmtCurrency(value) {
  if (value === null || value === undefined || value === "") return "-";
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function valorOuTraco(value) {
  return value !== null && value !== undefined && value !== "" ? value : "-";
}

function fmtNumber(value, suffix = "") {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return `${number.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}${suffix}`;
}

function formatAlqueireDetalhe(hectares, alqueiresPaulista) {
  const ha = Number(hectares);
  if (!Number.isFinite(ha) || ha <= 0) return valorOuTraco(alqueiresPaulista);
  return `${(ha / 2.42).toFixed(2)} / ${(ha / 4.84).toFixed(2)} / ${(ha / 2.72).toFixed(2)}`;
}

function enderecoCompleto(imovel) {
  return [
    imovel?.rua,
    imovel?.numero,
    imovel?.complemento,
    imovel?.bairro,
    imovel?.cidade,
    imovel?.estado,
    imovel?.cep,
  ]
    .filter(Boolean)
    .join(", ");
}

function isTipoFazenda(imovel) {
  const tipo = String(imovel?.tipo || "").trim().toLowerCase();
  return ["fazenda", "sitio", "sítio", "chacara", "chácara", "rural"].includes(tipo);
}

function getMapaSrc(imovel) {
  const isFazenda = isTipoFazenda(imovel);

  if (isFazenda && imovel?.link_maps) {
    const link = String(imovel.link_maps).trim();
    if (link.includes("/maps/embed")) return link;
    return `https://www.google.com/maps?q=${encodeURIComponent(link)}&output=embed`;
  }

  if (imovel?.latitude && imovel?.longitude) {
    return `https://www.google.com/maps?q=${imovel.latitude},${imovel.longitude}&z=14&output=embed`;
  }

  const endereco = enderecoCompleto(imovel);

  if (isFazenda) {
    return `https://www.google.com/maps?q=${encodeURIComponent(imovel?.municipio || imovel?.cidade || "Brasil")}&output=embed`;
  }

  return `https://www.google.com/maps?q=${encodeURIComponent(endereco || imovel?.cidade || "Brasil")}&output=embed`;
}

function getMapaLink(imovel) {
  const isFazenda = isTipoFazenda(imovel);

  if (isFazenda && imovel?.link_maps) return imovel.link_maps;
  if (imovel?.latitude && imovel?.longitude) return `https://www.google.com/maps?q=${imovel.latitude},${imovel.longitude}`;

  const endereco = enderecoCompleto(imovel);

  if (isFazenda) {
    return `https://www.google.com/maps?q=${encodeURIComponent(imovel?.municipio || imovel?.cidade || "Brasil")}`;
  }

  return `https://www.google.com/maps?q=${encodeURIComponent(endereco || imovel?.cidade || "Brasil")}`;
}

function StatusPill({ status }) {
  const isDisponivel = String(status || "").toLowerCase().includes("dispon") || String(status || "").toLowerCase().includes("venda");
  return (
    <span className={`inline-flex rounded-full border px-4 py-2 text-xs font-extrabold uppercase tracking-[0.2em] ${isDisponivel ? "border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]" : "border-white/10 bg-[var(--app-tone-2)] text-[var(--app-text)]"}`}>
      {valorOuTraco(status)}
    </span>
  );
}

function HeroMetric({ label, value }) {
  if (!value || value === "-") return null;
  return (
    <div className="rounded-[1.2rem] border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm">
      <div className="app-text-muted text-[11px] font-bold uppercase tracking-[0.18em]">{label}</div>
      <div className="app-text-primary mt-2 text-base font-extrabold">{value}</div>
    </div>
  );
}

function Campo({ label, value, destaque = false }) {
  if (value === null || value === undefined || value === "" || value === false) return null;

  return (
    <div className={`rounded-[1.4rem] border p-[18px] shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-md transition duration-200 hover:-translate-y-1 ${destaque ? "border-[var(--app-accent-border)] bg-[linear-gradient(135deg,rgba(200,169,106,0.16),rgba(15,23,34,0.94))]" : "border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.05),rgba(15,23,34,0.92))]"}`}>
      <div className={`mb-2 text-[12px] font-bold uppercase tracking-[0.18em] ${destaque ? "text-[var(--app-accent-text)]" : "app-text-muted"}`}>{label}</div>
      <div className="app-text-primary break-words whitespace-pre-wrap text-base font-bold leading-6">{valorOuTraco(value)}</div>
    </div>
  );
}

function Secao({ title, subtitle, children, destaque = false }) {
  return (
    <section className={`rounded-[1.8rem] border p-7 shadow-[0_24px_60px_rgba(0,0,0,0.22)] backdrop-blur-md ${destaque ? "border-[var(--app-accent-border)] bg-[linear-gradient(135deg,rgba(9,16,24,0.94),rgba(18,28,39,0.96))]" : "border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(15,23,42,0.78))]"}`}>
      <div className="mb-5">
        <h2 className="app-text-primary text-[25px] font-extrabold tracking-[-0.03em]">{title}</h2>
        {subtitle ? <p className="app-text-secondary mt-2 text-[15px] leading-7">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function ActionLink({ href, children, filled = false }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center justify-center rounded-2xl border px-4 py-3 text-sm font-semibold transition hover:-translate-y-0.5 ${filled ? "border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]" : "border-white/10 bg-white/[0.05] text-slate-100"}`}
    >
      {children}
    </a>
  );
}

export default function ImovelPublico() {
  const { token } = useParams();
  const [imovel, setImovel] = useState(null);
  const [midias, setMidias] = useState([]);
  const [selected, setSelected] = useState(null);
  const [erro, setErro] = useState("");
  const [openPreview, setOpenPreview] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res1 = await api.get(`/imoveis/publico/imovel/${token}`);
        const res2 = await api.get(`/imoveis/publico/imovel/${token}/midias`);
        setImovel(res1.data);
        setMidias(res2.data || []);
        if (res2.data?.length) setSelected(res2.data[0]);
      } catch (err) {
        setErro(err?.response?.data?.detail || "Erro ao carregar imóvel");
      }
    }

    load();
  }, [token]);

  const isFazenda = useMemo(() => isTipoFazenda(imovel), [imovel]);
  const tipoNormalizado = String(imovel?.tipo || "").trim().toLowerCase();
  const precoPrincipal = useMemo(() => {
    if (!imovel) return "-";
    if (imovel.finalidade === "aluguel" && imovel.valor_locacao) return fmtCurrency(imovel.valor_locacao);
    if (imovel.valor_venda) return fmtCurrency(imovel.valor_venda);
    if (imovel.valor_locacao) return fmtCurrency(imovel.valor_locacao);
    return "-";
  }, [imovel]);

  const linkAtual = typeof window !== "undefined" ? window.location.href : "";
  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(`Veja este imóvel: ${linkAtual}`)}`;
  const pdfLink = `${API_BASE_URL}/imoveis/publico/imovel/${token}/pdf`;
  const mapsLink = getMapaLink(imovel);

  const diferenciais = [
    imovel?.tem_piscina && "Piscina",
    imovel?.tem_churrasqueira && "Churrasqueira",
    imovel?.tem_portao_eletronico && "Portao eletronico",
    imovel?.tem_ar_condicionado && "Ar-condicionado",
    imovel?.tem_armarios && "Armarios planejados",
    imovel?.tem_cerca_eletrica && "Cerca eletrica",
    imovel?.aceita_permuta && "Aceita permuta",
    imovel?.aceita_financiamento && "Aceita financiamento",
  ].filter(Boolean);

  const ruralEstrutura = [
    imovel?.possui_rio && "Rio",
    imovel?.possui_nascente && "Nascente",
    imovel?.possui_poco_artesiano && "Poco artesiano",
    imovel?.possui_curral && "Curral",
    imovel?.possui_casa_caseiro && "Casa de caseiro",
    imovel?.possui_represa && "Represa",
    imovel?.possui_energia && "Energia",
    imovel?.possui_barracao && "Barracao",
    imovel?.casa_sede && "Casa sede",
    imovel?.estrada_interna && "Estrada interna",
    imovel?.silo_armazenamento && "Silo / armazenamento",
  ].filter(Boolean);

  if (erro) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#111913,#18251a)] px-6 py-10 text-white">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
          <h1 className="text-3xl font-black tracking-[-0.04em]">Erro</h1>
          <p className="mt-3 text-slate-300">{erro}</p>
        </div>
      </div>
    );
  }

  if (!imovel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#111913,#18251a)] px-6 text-white">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] px-8 py-6 text-lg shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
          Carregando imovel...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(76,110,55,0.34),transparent_28%),linear-gradient(180deg,#111913,#18251a_38%,#1f2e20)] text-white">
      <div className="relative overflow-hidden">
        {selected ? (
          selected.tipo === "foto" ? (
            <img
              src={`${API_BASE_URL}${selected.arquivo_url}`}
              alt={selected.nome_arquivo}
              onClick={() => setOpenPreview(true)}
              className="h-[320px] w-full cursor-pointer object-cover sm:h-[460px] xl:h-[620px]"
            />
          ) : (
            <video
              controls
              src={`${API_BASE_URL}${selected.arquivo_url}`}
              className="h-[320px] w-full bg-black object-cover sm:h-[460px] xl:h-[620px]"
            />
          )
        ) : (
          <div className="h-[320px] w-full bg-black/30 sm:h-[460px] xl:h-[620px]" />
        )}

        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,16,11,0.98),rgba(10,16,11,0.6),rgba(10,16,11,0.18))]" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-10 lg:pb-10">
          <div className="grid gap-5 xl:grid-cols-[1.4fr_0.7fr]">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <StatusPill status={imovel.status} />
                <span className={`inline-flex rounded-full border px-4 py-2 text-xs font-extrabold uppercase tracking-[0.2em] ${isFazenda ? "border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]" : "border-white/10 bg-[var(--app-tone-2)] text-[var(--app-text)]"}`}>
                  {isFazenda ? "Imovel Rural" : "Imovel"}
                </span>
              </div>

              <h1 className="max-w-5xl text-3xl font-black leading-[1.02] tracking-[-0.05em] sm:text-5xl xl:text-6xl">
                {valorOuTraco(imovel.titulo)}
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
                {isFazenda
                  ? valorOuTraco(imovel.nome_fazenda || imovel.municipio || imovel.cidade)
                  : `${valorOuTraco(imovel.cidade)}${imovel.bairro ? ` • ${imovel.bairro}` : ""}${imovel.rua ? ` • ${imovel.rua}` : ""}${imovel.numero ? `, ${imovel.numero}` : ""}`}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <HeroMetric label="Tipo" value={imovel.tipo} />
                <HeroMetric label="Finalidade" value={imovel.finalidade} />
                <HeroMetric label={isFazenda ? "Area total" : "Quartos"} value={isFazenda ? fmtNumber(imovel.area_total_hectares, " ha") : valorOuTraco(imovel.quartos)} />
                <HeroMetric label={isFazenda ? "Municipio" : "Banheiros"} value={isFazenda ? valorOuTraco(imovel.municipio || imovel.cidade) : valorOuTraco(imovel.banheiros)} />
              </div>
            </div>

            <div className="self-end rounded-[1.8rem] border border-white/10 bg-[linear-gradient(135deg,rgba(16,26,18,0.94),rgba(24,37,26,0.94))] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
              <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Valor do imovel</div>
              <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#d7f0bf] sm:text-4xl">
                {precoPrincipal}
              </div>
              {imovel.valor_iptu ? <div className="mt-4 text-sm text-slate-300">IPTU: <strong>{fmtCurrency(imovel.valor_iptu)}</strong></div> : null}
              {imovel.valor_condominio ? <div className="mt-2 text-sm text-slate-300">Condominio: <strong>{fmtCurrency(imovel.valor_condominio)}</strong></div> : null}

              <div className="mt-6 grid gap-3">
                <ActionLink href={whatsappLink} filled>
                  Compartilhar no WhatsApp
                </ActionLink>
                <ActionLink href={pdfLink}>Abrir PDF do imovel</ActionLink>
                <ActionLink href={mapsLink}>Ver no Google Maps</ActionLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {midias.length > 0 ? (
          <Secao title="Galeria do imovel" subtitle="Selecione uma midia para destacar no topo." destaque>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
              {midias.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelected(m);
                    if (m.tipo === "foto") setOpenPreview(true);
                  }}
                  className={`overflow-hidden rounded-[1.2rem] border transition ${selected?.id === m.id ? "border-[var(--app-accent-border)] shadow-[0_12px_30px_rgba(0,0,0,0.22)]" : "border-white/10 opacity-90"}`}
                >
                  {m.tipo === "foto" ? (
                    <img src={`${API_BASE_URL}${m.arquivo_url}`} alt={m.nome_arquivo} className="h-28 w-full object-cover" />
                  ) : (
                    <video src={`${API_BASE_URL}${m.arquivo_url}`} className="h-28 w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </Secao>
        ) : null}

        <div className="mt-6 grid gap-6">
          <Secao title="Descricao" subtitle="Resumo comercial e percepcao geral do imovel.">
            <p className="whitespace-pre-wrap text-base leading-8 text-slate-300">
              {valorOuTraco(imovel.descricao)}
            </p>
          </Secao>

          <Secao title="Informacoes do imovel" subtitle="Dados principais e caracteristicas gerais.">
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Tipo" value={imovel.tipo} />
              <Campo label="Finalidade" value={imovel.finalidade} />
              <Campo label="Status" value={imovel.status} />
              {!isFazenda ? <Campo label="Quartos" value={imovel.quartos} /> : null}
              {!isFazenda ? <Campo label="Suites" value={imovel.suites} /> : null}
              {!isFazenda ? <Campo label="Banheiros" value={imovel.banheiros} /> : null}
              {!isFazenda ? <Campo label="Vagas cobertas" value={imovel.vagas_cobertas} /> : null}
              {!isFazenda ? <Campo label="Vagas descobertas" value={imovel.vagas_descobertas} /> : null}
              {!isFazenda ? <Campo label="Area construida" value={imovel.area_construida ? `${imovel.area_construida} m²` : null} /> : null}
              {!isFazenda ? <Campo label="Area do terreno" value={imovel.area_terreno ? `${imovel.area_terreno} m²` : null} /> : null}
              {!isFazenda ? <Campo label="Endereco" value={enderecoCompleto(imovel)} /> : <Campo label="Link do Maps" value={imovel.link_maps} />}
              {isFazenda ? <Campo label="Area total" value={fmtNumber(imovel.area_total_hectares, " ha")} /> : null}
              {isFazenda ? <Campo label="Municipio" value={imovel.municipio || imovel.cidade} /> : null}
              {isFazenda ? <Campo label="Tipo de solo" value={imovel.tipo_solo} /> : null}
              <Campo label="Referencia" value={imovel.referencia_local} />
            </div>
          </Secao>

          {isFazenda ? (
            <Secao title="Destaques rurais" subtitle="Leitura rapida da area, estrutura e documentacao." destaque>
              <div className="grid gap-4 md:grid-cols-2">
                <Campo label="Nome da fazenda" value={imovel.nome_fazenda} destaque />
                <Campo label="Municipio" value={imovel.municipio} destaque />
                <Campo label="Aptidao" value={imovel.aptidao} destaque />
                <Campo label="Tipo de solo" value={imovel.tipo_solo} destaque />
                <Campo label="Area total em hectares" value={fmtNumber(imovel.area_total_hectares, " ha")} destaque />
                <Campo label="Alqueires (SP / MG / Norte)" value={formatAlqueireDetalhe(imovel.area_total_hectares, imovel.area_total_alqueires)} destaque />
                <Campo label="Area agricultavel" value={fmtNumber(imovel.area_agricultavel, " ha")} destaque />
                <Campo label="Area de pastagem" value={fmtNumber(imovel.area_pastagem, " ha")} destaque />
                <Campo label="Area de reserva" value={fmtNumber(imovel.area_reserva, " ha")} destaque />
                <Campo label="Area irrigada" value={fmtNumber(imovel.area_irrigada, " ha")} destaque />
                <Campo label="Area mecanizavel" value={fmtNumber(imovel.area_mecanizavel, " ha")} destaque />
                <Campo label="Area inaproveitavel" value={fmtNumber(imovel.area_inaproveitavel, " ha")} destaque />
                <Campo label="Uso atual da area" value={imovel.uso_atual_area} destaque />
                <Campo label="Topografia" value={imovel.topografia} destaque />
                <Campo label="Area plantada atual" value={fmtNumber(imovel.area_plantada_atual, " ha")} destaque />
                <Campo label="Percentual aproveitavel" value={fmtNumber(imovel.percentual_aproveitavel, "%")} destaque />
                <Campo label="Cultura / exploracao" value={imovel.cultura_principal} destaque />
                <Campo label="Distancia do asfalto" value={imovel.distancia_asfalto_km ? `${imovel.distancia_asfalto_km} km` : null} destaque />
                <Campo label="Distancia da cidade" value={imovel.distancia_cidade_km ? `${imovel.distancia_cidade_km} km` : null} destaque />
                <Campo label="Matricula" value={imovel.matricula} destaque />
                <Campo label="Codigo CAR" value={imovel.codigo_car} destaque />
                <Campo label="Codigo SIGEF" value={imovel.codigo_sigef} destaque />
              </div>
            </Secao>
          ) : null}

          {tipoNormalizado === "casa" ? (
            <Secao title="Detalhes da casa" subtitle="Caracteristicas especificas deste imovel.">
              <div className="grid gap-4 md:grid-cols-2">
                <Campo label="Tipo da casa" value={imovel.casa_tipo} />
                <Campo label="Sala de estar" value={imovel.sala_estar ? "Sim" : null} />
                <Campo label="Sala de jantar" value={imovel.sala_jantar ? "Sim" : null} />
                <Campo label="Copa" value={imovel.copa ? "Sim" : null} />
                <Campo label="Cozinha" value={imovel.cozinha ? "Sim" : null} />
                <Campo label="Area livre / quintal" value={imovel.area_livre ? `${imovel.area_livre} m²` : null} />
              </div>
            </Secao>
          ) : null}

          {tipoNormalizado === "apartamento" ? (
            <Secao title="Detalhes do apartamento" subtitle="Estrutura e itens do condominio.">
              <div className="grid gap-4 md:grid-cols-2">
                <Campo label="Numero do AP" value={imovel.ap_numero} />
                <Campo label="Bloco" value={imovel.ap_bloco} />
                <Campo label="Andar" value={imovel.ap_andar} />
                <Campo label="Condominio" value={imovel.valor_condominio ? fmtCurrency(imovel.valor_condominio) : null} />
                <Campo label="Elevador" value={imovel.tem_elevador ? "Sim" : null} />
                <Campo label="Vagas demarcadas" value={imovel.vagas_demarcadas ? "Sim" : null} />
                <Campo label="Academia" value={imovel.cond_academia ? "Sim" : null} />
                <Campo label="Salao de festas" value={imovel.cond_salao_festas ? "Sim" : null} />
                <Campo label="Piscina do condominio" value={imovel.cond_piscina ? "Sim" : null} />
                <Campo label="Portaria 24h" value={imovel.cond_portaria_24h ? "Sim" : null} />
              </div>
            </Secao>
          ) : null}

          {tipoNormalizado === "terreno" ? (
            <Secao title="Detalhes do terreno" subtitle="Topografia, dimensoes e infraestrutura.">
              <div className="grid gap-4 md:grid-cols-2">
                <Campo label="Topografia" value={imovel.topografia} />
                <Campo label="Frente" value={imovel.frente ? `${imovel.frente} m` : null} />
                <Campo label="Fundo" value={imovel.fundo ? `${imovel.fundo} m` : null} />
                <Campo label="Lateral esquerda" value={imovel.lateral_esquerda ? `${imovel.lateral_esquerda} m` : null} />
                <Campo label="Lateral direita" value={imovel.lateral_direita ? `${imovel.lateral_direita} m` : null} />
                <Campo label="Zoneamento" value={imovel.zoneamento} />
                <Campo label="Asfalto" value={imovel.possui_asfalto ? "Sim" : null} />
                <Campo label="Luz" value={imovel.possui_luz ? "Sim" : null} />
                <Campo label="Esgoto" value={imovel.possui_esgoto ? "Sim" : null} />
                <Campo label="Agua encanada" value={imovel.possui_agua_encanada ? "Sim" : null} />
              </div>
            </Secao>
          ) : null}

          {tipoNormalizado === "comercial" ? (
            <Secao title="Detalhes do imovel comercial" subtitle="Estrutura e recursos do imovel.">
              <div className="grid gap-4 md:grid-cols-2">
                <Campo label="Tipo comercial" value={imovel.comercio_tipo} />
                <Campo label="Pe-direito" value={imovel.pe_direito ? `${imovel.pe_direito} m` : null} />
                <Campo label="Tipo de piso" value={imovel.tipo_piso} />
                <Campo label="Vitrine" value={imovel.vitrine ? "Sim" : null} />
                <Campo label="Banheiro PNE" value={imovel.banheiro_pne ? "Sim" : null} />
                <Campo label="Rampas de acesso" value={imovel.rampas_acesso ? "Sim" : null} />
                <Campo label="Tipo de energia" value={imovel.tipo_energia} />
              </div>
            </Secao>
          ) : null}

          {(isFazenda ? ruralEstrutura : diferenciais).length > 0 ? (
            <Secao title={isFazenda ? "Estrutura rural" : "Diferenciais"} subtitle={isFazenda ? "Infraestrutura e recursos da fazenda." : "Recursos extras deste imovel."}>
              <div className="flex flex-wrap gap-3">
                {(isFazenda ? ruralEstrutura : diferenciais).map((item) => (
                  <span key={item} className="rounded-full border border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--app-accent-text)]">
                    {item}
                  </span>
                ))}
              </div>
            </Secao>
          ) : null}

          <Secao title="Mapa e localizacao" subtitle="Visualize a regiao e confira os pontos de referencia.">
            <div className="overflow-hidden rounded-[1.5rem] border border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.2)]">
              <iframe
                src={getMapaSrc(imovel)}
                className="h-[300px] w-full border-0 sm:h-[380px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Mapa do imóvel"
              />
            </div>

            <div className="mt-5">
              <ActionLink href={mapsLink}>Abrir no Google Maps</ActionLink>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {!isFazenda ? <Campo label="Endereco" value={enderecoCompleto(imovel)} /> : <Campo label="Link do Maps" value={imovel.link_maps} />}
              <Campo label="Bairro" value={imovel.bairro} />
              <Campo label="Cidade" value={imovel.cidade} />
              <Campo label="Municipio" value={imovel.municipio} />
              <Campo label="Estado" value={imovel.estado} />
              <Campo label="CEP" value={imovel.cep} />
              <Campo label="Referencia" value={imovel.referencia_local} />
            </div>
          </Secao>
        </div>
      </div>

      <a href={whatsappLink} target="_blank" rel="noreferrer" className="fixed bottom-5 right-5 z-[9999]">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4ebc7,#6d9550)] text-xl font-black text-[#122012] shadow-[0_16px_40px_rgba(0,0,0,0.42)] transition hover:scale-105">
          W
        </div>
      </a>

      {openPreview && selected && selected.tipo === "foto" ? (
        <div
          onClick={() => setOpenPreview(false)}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setOpenPreview(false)}
            className="absolute right-6 top-6 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white"
          >
            Fechar
          </button>
          <img
            src={`${API_BASE_URL}${selected.arquivo_url}`}
            alt={selected.nome_arquivo}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-[1.2rem] object-contain shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
          />
        </div>
      ) : null}
    </div>
  );
}
