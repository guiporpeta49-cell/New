import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import UploadMidiaImovel from "../components/UploadMidiaImovel";
import GaleriaImovel from "../components/GaleriaImovel";
import MapaRural from "../components/MapaRural";
import BotoesMapa from "../components/BotoesMapa";
import { PageHeader, Button, Field, Input, Select, Textarea, Alert, StatusBadge } from "../components/ui";

function formatCurrencyInput(value) {
  const number = String(value || "").replace(/\D/g, "");
  const amount = Number(number) / 100;
  return amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function fmtCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function parseCurrency(value) {
  return Number(String(value || "").replace(/\D/g, "")) / 100;
}

function fmtNumber(value, suffix = "") {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return `${number.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}${suffix}`;
}

function buildAlqueireSummary(hectares) {
  const ha = Number(String(hectares || "").replace(",", "."));
  if (!Number.isFinite(ha) || ha <= 0) return "";

  const paulista = (ha / 2.42).toFixed(2);
  const mineiro = (ha / 4.84).toFixed(2);
  const norte = (ha / 2.72).toFixed(2);
  return `${paulista} / ${mineiro} / ${norte}`;
}

const checkboxFields = [];

const estruturaFields = [
  ["possui_rio", "Rio"],
  ["possui_nascente", "Nascente"],
  ["possui_poco_artesiano", "Poço artesiano"],
  ["possui_curral", "Curral"],
  ["possui_casa_caseiro", "Casa de caseiro"],
  ["possui_represa", "Represa"],
  ["possui_energia", "Energia"],
  ["possui_barracao", "Barracão"],
  ["casa_sede", "Casa sede"],
  ["estrada_interna", "Estrada interna"],
  ["silo_armazenamento", "Silo / armazenamento"],
];

const initialForm = {
  titulo: "",
  descricao: "",
  tipo: "fazenda",
  finalidade: "venda",
  status: "disponivel",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
  cep: "",
  referencia_local: "",
  link_maps: "",
  latitude: "",
  longitude: "",
  nome_fazenda: "",
  municipio: "",
  valor_venda: "",
  valor_locacao: "",
  valor_iptu: "",
  valor_condominio: "",
  link_video: "",
  observacao_geral: "",
  quartos: 0,
  suites: 0,
  banheiros: 0,
  corretor_id: "",
  proprietario_nome: "",
  proprietario_telefone: "",
  proprietario_cpf_cnpj: "",
  proprietario_data_nascimento: "",
  proprietario_email: "",
  topografia: "",
  area_total_hectares: "",
  area_total_alqueires: "",
  distancia_asfalto_km: "",
  distancia_cidade_km: "",
  area_agricultavel: "",
  area_pastagem: "",
  area_inaproveitavel: "",
  possui_rio: false,
  possui_nascente: false,
  possui_poco_artesiano: false,
  possui_curral: false,
  possui_casa_caseiro: false,
  possui_represa: false,
  possui_energia: false,
  possui_internet: false,
  possui_barracao: false,
  area_reserva: "",
  area_irrigada: "",
  area_mecanizavel: "",
  matricula: "",
  cartorio: "",
  ccir: "",
  codigo_car: "",
  codigo_sigef: "",
  aptidao: "",
  tipo_solo: "",
  uso_atual_area: "",
  area_plantada_atual: "",
  percentual_aproveitavel: "",
  capacidade_lotacao: "",
  quantidade_cabecas: "",
  tipo_pastagem: "",
  divisoes_pasto: "",
  cultura_principal: "",
  cultura_secundaria: "",
  solo_corrigido: false,
  quantidade_represas: "",
  quantidade_nascentes: "",
  outorga_agua: false,
  tipo_irrigacao: "",
  casa_sede: false,
  energia_trifasica: false,
  estrada_interna: false,
  condicao_cerca: "",
  silo_armazenamento: false,
  nirf: "",
  situacao_car: "",
  georreferenciado: false,
  reserva_averbada: false,
  valor_por_hectare: "",
  valor_por_alqueire: "",
  porteira_fechada: false,
  aceita_prazo: false,
  estuda_parceria: false,
  geojson: "",
  area_geo_hectares: "",
  comercio_tipo: "",
  pe_direito: "",
  tipo_piso: "",
  vitrine: false,
  banheiro_pne: false,
  rampas_acesso: false,
  tipo_energia: "",
  tem_piscina: false,
  tem_churrasqueira: false,
  tem_portao_eletronico: false,
  tem_ar_condicionado: false,
  tem_armarios: false,
  tem_cerca_eletrica: false,
  aceita_permuta: false,
  aceita_financiamento: false,
};

function InfoBox({ label, value }) {
  return (
    <div className="rounded-[1.15rem] border border-[rgba(129,144,121,0.18)] bg-[linear-gradient(180deg,rgba(23,31,27,0.86),rgba(17,24,21,0.9))] px-4 py-3.5 text-sm shadow-[0_12px_24px_rgba(5,8,7,0.18)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#93a08d]">{label}</div>
      <div className="mt-2 text-base font-semibold text-[#f2f4ee]">{value ?? "-"}</div>
    </div>
  );
}

function RuralTag({ children, tone = "default" }) {
  const tones = {
    default: "border-[var(--app-border)] bg-[var(--app-surface-soft)] text-[var(--app-text-soft)]",
    emerald: "border-[rgba(126,163,106,0.24)] bg-[rgba(71,108,63,0.18)] text-[#d7ebce]",
    cyan: "border-[rgba(181,151,110,0.18)] bg-[rgba(111,93,70,0.18)] text-[#e3d4bf]",
    amber: "border-[rgba(197,154,68,0.24)] bg-[rgba(197,154,68,0.16)] text-[#f0ddb0]",
  };

  return <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${tones[tone] || tones.default}`}>{children}</span>;
}

function PortfolioMetric({ title, value, hint, tone = "green" }) {
  const tones = {
    green: "border-[rgba(88,117,87,0.34)] bg-[radial-gradient(circle_at_top_left,rgba(31,88,53,0.20),transparent_38%),linear-gradient(180deg,rgba(19,26,24,0.98),rgba(16,22,20,0.98))] text-[#a7e6b1]",
    gold: "border-[rgba(180,143,70,0.34)] bg-[radial-gradient(circle_at_top_left,rgba(158,122,38,0.18),transparent_36%),linear-gradient(180deg,rgba(27,24,17,0.98),rgba(20,19,15,0.98))] text-[#f1cf7d]",
    earth: "border-[rgba(122,96,84,0.34)] bg-[radial-gradient(circle_at_top_left,rgba(109,76,65,0.18),transparent_38%),linear-gradient(180deg,rgba(24,24,21,0.98),rgba(19,19,17,0.98))] text-[#e0c3b7]",
  };
  const toneClass = tones[tone] || tones.green;

  return (
    <div className={`rounded-[1.6rem] border p-5 shadow-[0_18px_38px_rgba(6,10,8,0.18)] ${toneClass}`}>
      <div className="text-sm text-[#c2cbc0]">{title}</div>
      <div className="mt-3 text-4xl font-bold">{value}</div>
      <div className="mt-2 text-xs text-[#8f998b]">{hint}</div>
    </div>
  );
}

function Checkbox({ label, name, checked, onChange }) {
  return (
    <label className="app-text-secondary flex items-center gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-strong)] px-4 py-3 text-sm shadow-[0_6px_18px_rgba(20,42,35,0.03)]">
      <input type="checkbox" name={name} checked={!!checked} onChange={onChange} className="h-4 w-4 accent-[var(--app-accent)]" />
      <span>{label}</span>
    </label>
  );
}

function SectionCard({ title, subtitle, children, columns = "md:grid-cols-2 xl:grid-cols-4" }) {
  return (
    <div className="rounded-[1.75rem] border border-[var(--app-border-strong)] bg-[linear-gradient(180deg,rgba(30,36,35,0.98),rgba(22,27,26,0.99))] p-5 shadow-[0_18px_38px_rgba(0,0,0,0.24)]">
      <div className="mb-5 flex flex-col gap-1">
        <div className="app-text-primary text-base font-semibold tracking-tight">{title}</div>
        {subtitle ? <p className="app-text-secondary max-w-3xl text-sm leading-6">{subtitle}</p> : null}
      </div>
      <div className={`grid gap-4 ${columns}`}>{children}</div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? "border border-[var(--app-accent-border)] bg-[linear-gradient(180deg,#5a7d49,#47643b)] text-[#f7fbf2] shadow-[0_10px_24px_rgba(0,0,0,0.18)]"
          : "border border-[var(--app-border)] bg-[var(--app-surface-strong)] app-text-secondary hover:border-[var(--app-border-strong)] hover:bg-[var(--app-surface-soft)]"
      }`}
    >
      {children}
    </button>
  );
}

export default function ImoveisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [corretores, setCorretores] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [reloadMidiaKey, setReloadMidiaKey] = useState(0);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fetchingCep, setFetchingCep] = useState(false);
  const [activeTab, setActiveTab] = useState("principal");
  const [loadingSigef, setLoadingSigef] = useState(false);
  const { isAdmin, user } = useAuth();

  const tabs = [
    { key: "principal", label: "Identidade rural" },
    { key: "proprietario", label: "Proprietário" },
    { key: "endereco", label: "Localização rural" },
    { key: "financeiro", label: "Financeiro rural" },
    { key: "especifico", label: "Território e produção" },
    { key: "diferenciais", label: "Estrutura, mapa e mídia" },
  ];

  async function loadItems() {
    try {
      const response = await api.get("/imoveis/");
      setItems((response.data || []).filter((item) => String(item.tipo || "").toLowerCase() === "fazenda"));
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao carregar fazendas");
    }
  }

  async function loadCorretores() {
    try {
      const response = await api.get("/corretores/");
      setCorretores(response.data);
    } catch {}
  }

  useEffect(() => {
    loadItems();
    if (isAdmin) loadCorretores();
  }, [isAdmin]);

  useEffect(() => {
    async function openImportedImovel() {
      const openImovelId = location.state?.openImovelId;
      if (!openImovelId) return;

      try {
        const response = await api.get(`/imoveis/${openImovelId}`);
        handleEdit(response.data);
        if (location.state?.importedMessage) {
          setMessage(location.state.importedMessage);
        }
      } catch (err) {
        setError(err?.response?.data?.detail || "Não foi possível abrir o pré-cadastro importado.");
      } finally {
        navigate("/imoveis", { replace: true, state: null });
      }
    }

    openImportedImovel();
  }, [location.state, navigate]);

  async function handleBuscarMapaEDados() {
    if (!editingId) {
      setError("Salve o imóvel antes de buscar ou importar dados do mapa.");
      return;
    }

    try {
      setLoadingSigef(true);
      setError("");
      setMessage("");
      const response = await api.post("/fazendas/buscar", {
        imovel_id: editingId,
        codigo_car: form.codigo_car || null,
        codigo_sigef: form.codigo_sigef || null,
        matricula: form.matricula || null,
        cpf_cnpj: form.proprietario_cpf_cnpj || null,
      });

      setForm((prev) => ({ ...prev, ...hydrateForm(response.data.imovel || prev) }));
      setMessage(response.data.message || "Mapa e dados sincronizados com sucesso.");
      await loadItems();
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao buscar dados do mapa.");
    } finally {
      setLoadingSigef(false);
    }
  }

  async function handleImportarGeometria() {
    if (!editingId) {
      setError("Salve o imóvel antes de importar a geometria.");
      return;
    }

    if (!form.geojson) {
      setError("Cole um GeoJSON/KML no campo abaixo para importar a geometria.");
      return;
    }

    try {
      setLoadingSigef(true);
      setError("");
      const conteudo = String(form.geojson || "").trim();
      const pareceKml = conteudo.startsWith("<") || conteudo.toLowerCase().includes("<kml");
      const response = await api.post("/fazendas/importar-geometria", {
        imovel_id: editingId,
        geojson: pareceKml ? null : conteudo || null,
        kml: pareceKml ? conteudo : null,
      });

      setForm((prev) => ({ ...prev, ...hydrateForm(response.data.imovel || prev) }));
      setMessage(response.data.message || "Geometria importada com sucesso.");
      await loadItems();
    } catch (err) {
      setError(err?.response?.data?.detail || "Não foi possível importar a geometria.");
    } finally {
      setLoadingSigef(false);
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    const finalValue = type === "checkbox" ? checked : value;

      setForm((prev) => ({ ...prev, [name]: finalValue, tipo: "fazenda" }));
  }

  function handleCurrencyChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: formatCurrencyInput(value) }));
  }

  async function buscarCep(cep) {
    const cleanCep = String(cep || "").replace(/\D/g, "");
    if (cleanCep.length !== 8) return;
    try {
      setFetchingCep(true);
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();
      if (data?.erro) return;
      setForm((prev) => ({
        ...prev,
        rua: prev.rua || data.logradouro || "",
        bairro: prev.bairro || data.bairro || "",
        cidade: prev.cidade || data.localidade || "",
        estado: prev.estado || data.uf || "",
        complemento: prev.complemento || data.complemento || "",
      }));
    } finally {
      setFetchingCep(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setReloadMidiaKey(0);
    setActiveTab("principal");
  }

  function openNew() {
    resetForm();
    setError("");
    setMessage("");
    setOpenForm(true);
  }

  function closeModal() {
    setOpenForm(false);
    resetForm();
  }

  function handleUploadedMidia() {
    setReloadMidiaKey((prev) => prev + 1);
    loadItems();
  }

  function hydrateForm(item) {
    return {
      ...initialForm,
      ...item,
      descricao: item.descricao || "",
      observacao_geral: item.observacao_geral || "",
      geojson: item.geojson || "",
      link_video: item.link_video || "",
      proprietario_nome: item.proprietario_nome || "",
      proprietario_telefone: item.proprietario_telefone || "",
      proprietario_cpf_cnpj: item.proprietario_cpf_cnpj || "",
      proprietario_email: item.proprietario_email || "",
      nome_fazenda: item.nome_fazenda || "",
      municipio: item.municipio || "",
      matricula: item.matricula || "",
      cartorio: item.cartorio || "",
      ccir: item.ccir || "",
      codigo_car: item.codigo_car || "",
      codigo_sigef: item.codigo_sigef || "",
      aptidao: item.aptidao || "",
      tipo_solo: item.tipo_solo || "",
      uso_atual_area: item.uso_atual_area || "",
      tipo_pastagem: item.tipo_pastagem || "",
      cultura_principal: item.cultura_principal || "",
      cultura_secundaria: item.cultura_secundaria || "",
      tipo_irrigacao: item.tipo_irrigacao || "",
      condicao_cerca: item.condicao_cerca || "",
      nirf: item.nirf || "",
      situacao_car: item.situacao_car || "",
      valor_venda: item.valor_venda ? fmtCurrency(item.valor_venda) : "",
      valor_locacao: item.valor_locacao ? fmtCurrency(item.valor_locacao) : "",
      valor_iptu: item.valor_iptu ? fmtCurrency(item.valor_iptu) : "",
      valor_condominio: item.valor_condominio ? fmtCurrency(item.valor_condominio) : "",
      area_total_alqueires: item.area_total_alqueires ?? "",
      proprietario_data_nascimento: item.proprietario_data_nascimento || "",
      corretor_id: item.corretor_id ?? "",
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const areaTotalHectares = toNumberOrNull(form.area_total_hectares);

    const payload = {
      ...form,
      tipo: "fazenda",
      valor_venda: form.valor_venda ? parseCurrency(form.valor_venda) : null,
      valor_locacao: form.valor_locacao ? parseCurrency(form.valor_locacao) : null,
      valor_iptu: form.valor_iptu ? parseCurrency(form.valor_iptu) : null,
      valor_condominio: form.valor_condominio ? parseCurrency(form.valor_condominio) : null,
      quartos: Number(form.quartos || 0),
      suites: Number(form.suites || 0),
      banheiros: Number(form.banheiros || 0),
      corretor_id: form.corretor_id ? Number(form.corretor_id) : isAdmin ? null : user?.id || null,
      proprietario_data_nascimento: form.proprietario_data_nascimento || null,
      area_total_hectares: areaTotalHectares,
      area_total_alqueires: areaTotalHectares ? Number((areaTotalHectares / 2.42).toFixed(2)) : null,
      distancia_asfalto_km: toNumberOrNull(form.distancia_asfalto_km),
      distancia_cidade_km: toNumberOrNull(form.distancia_cidade_km),
      area_agricultavel: toNumberOrNull(form.area_agricultavel),
      area_pastagem: toNumberOrNull(form.area_pastagem),
      area_inaproveitavel: toNumberOrNull(form.area_inaproveitavel),
      area_reserva: toNumberOrNull(form.area_reserva),
      area_irrigada: toNumberOrNull(form.area_irrigada),
      area_mecanizavel: toNumberOrNull(form.area_mecanizavel),
      area_geo_hectares: toNumberOrNull(form.area_geo_hectares),
      area_plantada_atual: toNumberOrNull(form.area_plantada_atual),
      percentual_aproveitavel: toNumberOrNull(form.percentual_aproveitavel),
      capacidade_lotacao: toNumberOrNull(form.capacidade_lotacao),
      quantidade_cabecas: Number(form.quantidade_cabecas || 0),
      divisoes_pasto: Number(form.divisoes_pasto || 0),
      quantidade_represas: Number(form.quantidade_represas || 0),
      quantidade_nascentes: Number(form.quantidade_nascentes || 0),
      valor_por_hectare: toNumberOrNull(form.valor_por_hectare),
      valor_por_alqueire: toNumberOrNull(form.valor_por_alqueire),
      solo_corrigido: !!form.solo_corrigido,
      outorga_agua: !!form.outorga_agua,
      casa_sede: !!form.casa_sede,
      energia_trifasica: !!form.energia_trifasica,
      estrada_interna: !!form.estrada_interna,
      silo_armazenamento: !!form.silo_armazenamento,
      georreferenciado: !!form.georreferenciado,
      reserva_averbada: !!form.reserva_averbada,
      porteira_fechada: !!form.porteira_fechada,
      aceita_prazo: !!form.aceita_prazo,
      estuda_parceria: !!form.estuda_parceria,
      descricao: form.descricao || null,
      observacao_geral: form.observacao_geral || null,
      link_video: form.link_video || null,
      link_maps: form.link_maps || null,
      nome_fazenda: form.nome_fazenda || null,
      municipio: form.municipio || null,
      matricula: form.matricula || null,
      cartorio: form.cartorio || null,
      ccir: form.ccir || null,
      codigo_car: form.codigo_car || null,
      codigo_sigef: form.codigo_sigef || null,
      aptidao: form.aptidao || null,
      tipo_solo: form.tipo_solo || null,
      uso_atual_area: form.uso_atual_area || null,
      tipo_pastagem: form.tipo_pastagem || null,
      cultura_principal: form.cultura_principal || null,
      cultura_secundaria: form.cultura_secundaria || null,
      tipo_irrigacao: form.tipo_irrigacao || null,
      condicao_cerca: form.condicao_cerca || null,
      nirf: form.nirf || null,
      situacao_car: form.situacao_car || null,
      latitude: form.latitude || null,
      longitude: form.longitude || null,
      geojson: form.geojson || null,
    };

    try {
      if (editingId) {
        await api.put(`/imoveis/${editingId}`, payload);
        setMessage("Fazenda atualizada com sucesso");
        await loadItems();
        closeModal();
      } else {
        const response = await api.post("/imoveis/", payload);
        setMessage("Fazenda cadastrada com sucesso. Agora você já pode enviar mídias.");
        await loadItems();
        setEditingId(response.data.id);
        setForm(hydrateForm(response.data));
        setOpenForm(true);
      }
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao salvar fazenda");
    }
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm(hydrateForm(item));
    setActiveTab("principal");
    setError("");
    setMessage("");
    setReloadMidiaKey(0);
    setOpenForm(true);
  }

  async function handleDelete(id) {
    if (!window.confirm("Deseja excluir esta fazenda?")) return;
    try {
      await api.delete(`/imoveis/${id}`);
      setMessage("Fazenda removida com sucesso");
      loadItems();
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao excluir fazenda");
    }
  }

  const filteredItems = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return items;
    return items.filter((item) =>
      [item.titulo, item.finalidade, item.cidade, item.estado, item.status, item.proprietario_nome, item.nome_fazenda, item.municipio, item.codigo_car, item.codigo_sigef, item.aptidao, item.tipo_solo]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [items, search]);

  const ruralMetrics = useMemo(() => {
    const hectares = filteredItems.reduce((total, item) => total + Number(item.area_total_hectares || 0), 0);
    const disponiveis = filteredItems.filter((item) => item.status === "disponivel").length;
    const valorCarteira = filteredItems.reduce((total, item) => total + Number(item.valor_venda || 0), 0);

    return {
      total: filteredItems.length,
      disponiveis,
      hectares,
      valorCarteira,
    };
  }, [filteredItems]);

  const renderSpecificSection = () => {
    return (
      <div className="space-y-5">
        <SectionCard title="Caracterização da área" subtitle="Leitura rápida da vocação e do aproveitamento da fazenda." columns="md:grid-cols-2 xl:grid-cols-2">
          <Field label="Uso atual da área"><Input name="uso_atual_area" value={form.uso_atual_area || ""} onChange={handleChange} /></Field>
          <Field label="Tipo de solo"><Input name="tipo_solo" value={form.tipo_solo || ""} onChange={handleChange} /></Field>
          <Field label="Topografia"><Input name="topografia" value={form.topografia || ""} onChange={handleChange} /></Field>
          <Field label="Área plantada atual"><Input name="area_plantada_atual" value={form.area_plantada_atual || ""} onChange={handleChange} /></Field>
          <Field label="Percentual aproveitável"><Input name="percentual_aproveitavel" value={form.percentual_aproveitavel || ""} onChange={handleChange} placeholder="%" /></Field>
        </SectionCard>

        <SectionCard title="Medidas principais" subtitle="Comece pela área total e depois distribua o uso da fazenda." columns="md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <Field label="Área total da fazenda (ha)">
              <Input name="area_total_hectares" value={form.area_total_hectares || ""} onChange={handleChange} placeholder="Ex.: 1200" />
            </Field>
          </div>
          <div className="xl:col-span-2">
            <Field label="Equivalência em alqueires (SP / MG / Norte)">
              <Input value={buildAlqueireSummary(form.area_total_hectares)} readOnly />
            </Field>
          </div>
          <Field label="Área agricultável (ha)"><Input name="area_agricultavel" value={form.area_agricultavel || ""} onChange={handleChange} /></Field>
          <Field label="Área de pastagem (ha)"><Input name="area_pastagem" value={form.area_pastagem || ""} onChange={handleChange} /></Field>
          <Field label="Área de reserva (ha)"><Input name="area_reserva" value={form.area_reserva || ""} onChange={handleChange} /></Field>
          <Field label="Área irrigada (ha)"><Input name="area_irrigada" value={form.area_irrigada || ""} onChange={handleChange} /></Field>
          <Field label="Área mecanizável (ha)"><Input name="area_mecanizavel" value={form.area_mecanizavel || ""} onChange={handleChange} /></Field>
          <Field label="Área inaproveitável (ha)"><Input name="area_inaproveitavel" value={form.area_inaproveitavel || ""} onChange={handleChange} /></Field>
        </SectionCard>

        <SectionCard title="Produção rural" subtitle="Descreva de forma livre a vocação produtiva atual ou desejada." columns="md:grid-cols-2 xl:grid-cols-2">
          <div className="md:col-span-2 xl:col-span-2">
            <Field label="Cultura / exploração">
              <Textarea name="cultura_principal" rows="3" value={form.cultura_principal || ""} onChange={handleChange} placeholder="Ex.: soja e milho em rotação, pecuária de corte, integração lavoura-pecuária..." />
            </Field>
          </div>
        </SectionCard>

        <SectionCard title="Documentação e georreferenciamento" subtitle="Mantenha aqui apenas os identificadores mais úteis da fazenda." columns="md:grid-cols-2 xl:grid-cols-3">
          <Field label="Matrícula"><Input name="matricula" value={form.matricula || ""} onChange={handleChange} /></Field>
          <Field label="Código CAR"><Input name="codigo_car" value={form.codigo_car || ""} onChange={handleChange} /></Field>
          <Field label="Código SIGEF"><Input name="codigo_sigef" value={form.codigo_sigef || ""} onChange={handleChange} /></Field>
          <Field label="Área do polígono (ha)"><Input name="area_geo_hectares" value={form.area_geo_hectares || ""} readOnly /></Field>
            <div className="md:col-span-2 xl:col-span-3 flex flex-wrap gap-3">
              <Button type="button" onClick={handleBuscarMapaEDados} disabled={loadingSigef || !editingId}>
                {loadingSigef ? "Buscando..." : "Buscar mapa e dados"}
              </Button>
            <Button type="button" variant="secondary" onClick={handleImportarGeometria} disabled={loadingSigef || !editingId}>
              {loadingSigef ? "Importando..." : "Importar GeoJSON/KML"}
            </Button>
          </div>
        </SectionCard>

        <div className="rounded-[1.75rem] border border-[var(--app-border-strong)] bg-[linear-gradient(180deg,rgba(30,36,35,0.98),rgba(22,27,26,0.99))] p-4 shadow-[0_18px_38px_rgba(0,0,0,0.24)]">
          <div className="app-text-primary mb-3 text-sm font-semibold">Mapa da fazenda</div>
          <MapaRural
            latitude={form.latitude}
            longitude={form.longitude}
            geojson={form.geojson}
            setLatitude={(value) => setForm((prev) => ({ ...prev, latitude: value }))}
            setLongitude={(value) => setForm((prev) => ({ ...prev, longitude: value }))}
            setGeojson={(value) => setForm((prev) => ({ ...prev, geojson: value }))}
            setAreaGeoHectares={(value) => setForm((prev) => ({ ...prev, area_geo_hectares: value }))}
          />
          <BotoesMapa id={editingId} latitude={form.latitude} longitude={form.longitude} nomeArquivo={form.nome_fazenda || form.titulo} />
          <div className="mt-4">
            <Field label="GeoJSON ou KML do polígono"><Textarea name="geojson" rows="6" value={form.geojson || ""} onChange={handleChange} /></Field>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <PageHeader
        badge="Operação Rural"
        title="Portfólio de Fazendas"
        subtitle="Consulta rural padronizada para leitura rápida de área, aptidão, documentação, carteira e relacionamento."
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por fazenda, município, CAR, SIGEF..."
              className="w-full border-[rgba(51,65,85,0.14)] bg-[rgba(241,245,250,0.94)] shadow-[0_10px_24px_rgba(15,23,42,0.07)] sm:w-80"
            />
            <Button onClick={openNew}>Nova fazenda</Button>
          </div>
        }
      />

      {error ? <Alert>{error}</Alert> : null}
      {message ? <Alert type="success">{message}</Alert> : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PortfolioMetric title="Fazendas no radar" value={fmtNumber(ruralMetrics.total)} hint="Cadastros rurais visíveis com o filtro atual." tone="green" />
        <PortfolioMetric title="Disponíveis" value={fmtNumber(ruralMetrics.disponiveis)} hint="Prontas para apresentar ao comprador." tone="earth" />
        <PortfolioMetric title="Área total" value={fmtNumber(ruralMetrics.hectares, " ha")} hint="Soma dos hectares na listagem." tone="gold" />
        <PortfolioMetric title="Carteira em venda" value={fmtCurrency(ruralMetrics.valorCarteira)} hint="Somatório do valor de venda rural." tone="green" />
      </div>

      {!filteredItems.length ? (
        <div className="rounded-[1.75rem] border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface)] px-6 py-10 text-center shadow-[0_12px_28px_rgba(20,42,35,0.04)]">
          <div className="app-text-primary text-lg font-semibold">Nenhuma fazenda encontrada</div>
          <p className="app-text-secondary mx-auto mt-2 max-w-xl text-sm leading-6">
            Ajuste o filtro de busca ou crie um novo cadastro para começar a montar sua carteira rural.
          </p>
          <div className="mt-5">
            <Button onClick={openNew}>Cadastrar fazenda</Button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-[1.5rem] border border-[rgba(182,167,129,0.18)] bg-[radial-gradient(circle_at_top_left,rgba(71,108,63,0.12),transparent_36%),radial-gradient(circle_at_bottom_right,rgba(197,154,68,0.10),transparent_30%),linear-gradient(180deg,rgba(24,29,28,0.995),rgba(19,23,22,0.99))] shadow-[0_22px_44px_rgba(6,10,8,0.24)]"
          >
            <div className="p-6">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <RuralTag tone="emerald">{item.finalidade || "venda"}</RuralTag>
                    <RuralTag tone="cyan">{item.municipio || item.cidade || "Município não informado"}</RuralTag>
                    {item.codigo_car ? <RuralTag tone="amber">CAR {item.codigo_car}</RuralTag> : null}
                  </div>
                  <h3 className="app-text-primary text-2xl font-semibold">{item.nome_fazenda || item.titulo}</h3>
                  <p className="app-text-secondary mt-2 text-sm">
                    {item.titulo || "Cadastro rural"} • {item.aptidao || "Aptidão não informada"} • {item.tipo_solo || "Solo não informado"}
                  </p>
                </div>
                <StatusBadge value={item.status} />
              </div>

              <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="app-text-muted text-[11px] font-semibold uppercase tracking-[0.18em]">Valor de referência</div>
                  <div className="mt-2 text-4xl font-bold tracking-tight text-[#f2f4ee]">
                    {fmtCurrency(item.finalidade === "aluguel" ? item.valor_locacao : item.valor_venda)}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3 lg:w-[38rem]">
                  <InfoBox label="Município" value={item.municipio || item.cidade || "-"} />
                  <InfoBox label="Aptidão" value={item.aptidao || "-"} />
                  <InfoBox label="Solo" value={item.tipo_solo || "-"} />
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <InfoBox label="Área total" value={fmtNumber(item.area_total_hectares, " ha")} />
                <InfoBox label="Alqueires (SP / MG / Norte)" value={buildAlqueireSummary(item.area_total_hectares) || "-"} />
                <InfoBox label="Área agricultável" value={fmtNumber(item.area_agricultavel, " ha")} />
                <InfoBox label="Área de pastagem" value={fmtNumber(item.area_pastagem, " ha")} />
                <InfoBox label="Proprietário" value={item.proprietario_nome || "-"} />
                <InfoBox label="Telefone" value={item.proprietario_telefone || "-"} />
                <InfoBox label="Distância da cidade" value={fmtNumber(item.distancia_cidade_km, " km")} />
                <InfoBox label="Valor por hectare" value={item.valor_por_hectare ? fmtCurrency(item.valor_por_hectare) : "-"} />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {item.possui_rio ? <RuralTag tone="cyan">Rio</RuralTag> : null}
                {item.possui_nascente ? <RuralTag tone="cyan">Nascente</RuralTag> : null}
                {item.possui_represa ? <RuralTag tone="cyan">Represa</RuralTag> : null}
                {item.possui_curral ? <RuralTag tone="amber">Curral</RuralTag> : null}
                {item.casa_sede ? <RuralTag tone="emerald">Casa sede</RuralTag> : null}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button variant="secondary" className="min-w-[152px]" onClick={() => handleEdit(item)}>Editar fazenda</Button>
                <Button variant="success" className="min-w-[132px]" onClick={() => navigate(`/imoveis/${item.id}`)}>Ver dossiê</Button>
                {isAdmin ? <Button variant="danger" className="min-w-[116px]" onClick={() => handleDelete(item.id)}>Excluir</Button> : null}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={openForm} onClose={closeModal} title={editingId ? "Editar fazenda" : "Nova fazenda"} maxWidth="max-w-7xl">
        <div className="space-y-5">
          <div className="rounded-[1.35rem] border border-[rgba(197,154,68,0.16)] bg-[radial-gradient(circle_at_top_right,rgba(197,154,68,0.10),transparent_28%),radial-gradient(circle_at_top_left,rgba(71,108,63,0.16),transparent_32%),linear-gradient(135deg,rgba(31,38,33,0.99),rgba(24,30,27,0.99)_42%,rgba(21,26,24,0.99))] p-5 shadow-[0_18px_36px_rgba(0,0,0,0.24)]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d1b16b]">Cadastro Rural</div>
                <div className="mt-2 text-2xl font-bold text-[#f3f0e3]">{form.nome_fazenda || form.titulo || "Nova fazenda em preparação"}</div>
                <div className="mt-1 text-sm text-[#a4ae9f]">Território, produção, documentação e mapa centralizados em um único fluxo.</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <RuralTag tone="emerald">Tipo fixo: Fazenda / Rural</RuralTag>
                <RuralTag tone="cyan">{editingId ? "Modo edição" : "Novo cadastro"}</RuralTag>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 rounded-[1.5rem] border border-[var(--app-border)] bg-[var(--app-surface)] p-3 shadow-[0_10px_24px_rgba(20,42,35,0.04)]">
            {tabs.map((tab) => (
              <TabButton key={tab.key} active={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>
                {tab.label}
              </TabButton>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {activeTab === "principal" ? (
              <SectionCard title="Identidade da fazenda" subtitle="Os dados que posicionam a propriedade dentro da carteira rural.">
                <div className="xl:col-span-2"><Field label="Título"><Input name="titulo" value={form.titulo || ""} onChange={handleChange} required /></Field></div>
                <Field label="Tipo do cadastro"><Input value="Fazenda / Rural" readOnly /></Field>
                <Field label="Nome da fazenda"><Input name="nome_fazenda" value={form.nome_fazenda || ""} onChange={handleChange} /></Field>
                {isAdmin ? (
                  <Field label="Corretor responsável">
                    <Select name="corretor_id" value={form.corretor_id || ""} onChange={handleChange}>
                      <option value="">Meu usuário</option>
                      {corretores.map((corretor) => (
                        <option key={corretor.id} value={corretor.id}>
                          {corretor.nome}
                        </option>
                      ))}
                    </Select>
                  </Field>
                ) : null}
                <Field label="Finalidade">
                  <Select name="finalidade" value={form.finalidade || ""} onChange={handleChange}>
                    <option value="venda">Venda</option>
                    <option value="aluguel">Aluguel</option>
                  </Select>
                </Field>
                <Field label="Aptidão"><Input name="aptidao" value={form.aptidao || ""} onChange={handleChange} placeholder="Agricultura, pecuária, dupla aptidão..." /></Field>
                <Field label="Status"><Input name="status" value={form.status || ""} onChange={handleChange} /></Field>
                <div className="md:col-span-2 xl:col-span-4"><Field label="Descrição comercial"><Textarea name="descricao" rows="4" value={form.descricao || ""} onChange={handleChange} /></Field></div>
              </SectionCard>
            ) : null}

            {activeTab === "proprietario" ? (
              <SectionCard title="Proprietário" subtitle="Dados do proprietário da fazenda.">
                <Field label="Nome completo"><Input name="proprietario_nome" value={form.proprietario_nome || ""} onChange={handleChange} /></Field>
                <Field label="CPF / CNPJ"><Input name="proprietario_cpf_cnpj" value={form.proprietario_cpf_cnpj || ""} onChange={handleChange} /></Field>
                <Field label="Data de nascimento"><Input name="proprietario_data_nascimento" type="date" value={form.proprietario_data_nascimento || ""} onChange={handleChange} /></Field>
                <Field label="Telefone / WhatsApp"><Input name="proprietario_telefone" value={form.proprietario_telefone || ""} onChange={handleChange} /></Field>
                <div className="md:col-span-2 xl:col-span-2"><Field label="E-mail"><Input name="proprietario_email" value={form.proprietario_email || ""} onChange={handleChange} /></Field></div>
              </SectionCard>
            ) : null}

            {activeTab === "endereco" ? (
              <SectionCard title="Localização e acesso" subtitle="Posicione a fazenda na região e registre como chegar até ela.">
                <Field label={`CEP${fetchingCep ? " (buscando...)" : ""}`}><Input name="cep" value={form.cep || ""} onChange={handleChange} onBlur={(e) => buscarCep(e.target.value)} /></Field>
                <Field label="Rua / estrada"><Input name="rua" value={form.rua || ""} onChange={handleChange} /></Field>
                <Field label="Número / marco"><Input name="numero" value={form.numero || ""} onChange={handleChange} /></Field>
                <Field label="Complemento"><Input name="complemento" value={form.complemento || ""} onChange={handleChange} /></Field>
                <Field label="Bairro / distrito"><Input name="bairro" value={form.bairro || ""} onChange={handleChange} /></Field>
                <Field label="Município"><Input name="municipio" value={form.municipio || ""} onChange={handleChange} /></Field>
                <Field label="Cidade"><Input name="cidade" value={form.cidade || ""} onChange={handleChange} /></Field>
                <Field label="Estado"><Input name="estado" value={form.estado || ""} onChange={handleChange} maxLength={2} /></Field>
                <Field label="Latitude"><Input name="latitude" value={form.latitude || ""} onChange={handleChange} /></Field>
                <Field label="Longitude"><Input name="longitude" value={form.longitude || ""} onChange={handleChange} /></Field>
                <Field label="Distância do asfalto"><Input name="distancia_asfalto_km" value={form.distancia_asfalto_km || ""} onChange={handleChange} placeholder="km" /></Field>
                <Field label="Distância da cidade"><Input name="distancia_cidade_km" value={form.distancia_cidade_km || ""} onChange={handleChange} placeholder="km" /></Field>
                <div className="md:col-span-2 xl:col-span-4"><Field label="Referência local"><Input name="referencia_local" value={form.referencia_local || ""} onChange={handleChange} /></Field></div>
                <div className="md:col-span-2 xl:col-span-4"><Field label="Link do Google Maps"><Input name="link_maps" value={form.link_maps || ""} onChange={handleChange} placeholder="https://maps..." /></Field></div>
              </SectionCard>
            ) : null}

            {activeTab === "financeiro" ? (
              <SectionCard title="Financeiro rural" subtitle="Preencha os números-chave para avaliação e negociação." columns="md:grid-cols-2 xl:grid-cols-3">
                <Field label="Valor de venda"><Input name="valor_venda" type="text" value={form.valor_venda || ""} onChange={handleCurrencyChange} placeholder="R$ 0,00" /></Field>
                <Field label="Valor de locação"><Input name="valor_locacao" type="text" value={form.valor_locacao || ""} onChange={handleCurrencyChange} placeholder="R$ 0,00" /></Field>
                <Field label="Valor do IPTU"><Input name="valor_iptu" type="text" value={form.valor_iptu || ""} onChange={handleCurrencyChange} placeholder="R$ 0,00" /></Field>
                <Field label="Valor do condomínio"><Input name="valor_condominio" type="text" value={form.valor_condominio || ""} onChange={handleCurrencyChange} placeholder="R$ 0,00" /></Field>
                <Field label="Valor por hectare"><Input name="valor_por_hectare" value={form.valor_por_hectare || ""} onChange={handleChange} /></Field>
                <Field label="Valor por alqueire"><Input name="valor_por_alqueire" value={form.valor_por_alqueire || ""} onChange={handleChange} /></Field>
              </SectionCard>
            ) : null}

            {activeTab === "especifico" ? renderSpecificSection() : null}

            {activeTab === "diferenciais" ? (
              <SectionCard title="Estrutura, negociação e mídia" subtitle="Infraestrutura rural, condições comerciais e material visual da captação.">
                {estruturaFields.map(([name, label]) => <Checkbox key={name} name={name} label={label} checked={form[name]} onChange={handleChange} />)}
                {checkboxFields.map(([name, label]) => <Checkbox key={name} name={name} label={label} checked={form[name]} onChange={handleChange} />)}
                <div className="md:col-span-2 xl:col-span-2"><Field label="Link de vídeo"><Input name="link_video" value={form.link_video || ""} onChange={handleChange} /></Field></div>
                <div className="md:col-span-2 xl:col-span-4"><Field label="Observação geral"><Textarea name="observacao_geral" rows="3" value={form.observacao_geral || ""} onChange={handleChange} /></Field></div>
                <div className="md:col-span-2 xl:col-span-4">
                  {editingId ? (
                    <div className="grid gap-6 xl:grid-cols-2">
                      <div className="rounded-[1.5rem] border border-[var(--app-border)] bg-[var(--app-surface-strong)] p-4">
                        <div className="app-text-primary text-sm font-semibold">Upload de mídia</div>
                        <div className="app-text-secondary mt-4"><UploadMidiaImovel imovelId={editingId} onUpload={handleUploadedMidia} /></div>
                      </div>
                      <div className="rounded-[1.5rem] border border-[var(--app-border)] bg-[var(--app-surface-strong)] p-4">
                        <div className="app-text-primary text-sm font-semibold">Galeria do imóvel</div>
                        <div className="app-text-secondary mt-4"><GaleriaImovel key={reloadMidiaKey} imovelId={editingId} /></div>
                      </div>
                    </div>
                  ) : (
                    <div className="app-text-muted rounded-[1.5rem] border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface-strong)] p-5 text-sm">Salve a fazenda primeiro para liberar o envio de fotos e vídeos.</div>
                  )}
                </div>
              </SectionCard>
            ) : null}

            {error ? <Alert>{error}</Alert> : null}
            {message ? <Alert type="success">{message}</Alert> : null}

            <div className="sticky bottom-0 border-t border-[var(--app-border)] bg-[color:var(--app-surface-strong)]/95 pt-4 backdrop-blur-sm">
              <div className="flex flex-wrap justify-between gap-3">
                <div className="flex flex-wrap gap-3">
                  <Button type="button" variant="secondary" onClick={closeModal}>Cancelar</Button>
                  <Button type="submit">{editingId ? "Atualizar fazenda" : "Salvar fazenda"}</Button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </Modal>
    </Layout>
  );
}
