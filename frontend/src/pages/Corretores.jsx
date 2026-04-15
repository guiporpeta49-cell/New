import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { PageHeader, Button, Field, Input, Select, Alert, DataTable, StatusBadge, MetricCard } from "../components/ui";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = { nome: "", email: "", telefone: "", creci: "", senha: "", ativo: true, perfil: "corretor" };

function TeamPill({ children, tone = "default" }) {
  const tones = {
    default: "border-[rgba(129,144,121,0.18)] bg-[rgba(246,243,233,0.96)] text-[#5d654f]",
    green: "border-[rgba(47,107,61,0.18)] bg-[rgba(47,107,61,0.12)] text-[#2f6b3d]",
    gold: "border-[rgba(201,152,50,0.20)] bg-[rgba(201,152,50,0.12)] text-[#8b6620]",
  };

  return <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${tones[tone] || tones.default}`}>{children}</span>;
}

export default function CorretoresPage() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  async function loadItems() {
    try { const response = await api.get("/corretores/"); setItems(response.data); }
    catch (err) { setError(err?.response?.data?.detail || "Erro ao carregar corretores"); }
  }

  useEffect(() => { loadItems(); }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function resetForm() { setForm(initialForm); setEditingId(null); }
  function openNew() { resetForm(); setError(""); setOpenForm(true); }
  function closeModal() { setOpenForm(false); resetForm(); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      if (editingId) {
        await api.put(`/corretores/${editingId}`, form);
        setMessage("Corretor atualizado com sucesso");
      } else {
        await api.post("/corretores/", form);
        setMessage("Corretor cadastrado com sucesso");
      }
      closeModal(); loadItems();
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao salvar corretor");
    }
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({ nome: item.nome ?? "", email: item.email ?? "", telefone: item.telefone ?? "", creci: item.creci ?? "", senha: "", ativo: item.ativo ?? true, perfil: item.perfil ?? "corretor" });
    setError(""); setOpenForm(true);
  }

  async function handleDelete(id) {
    if (!window.confirm("Deseja excluir este corretor?")) return;
    try { await api.delete(`/corretores/${id}`); setMessage("Corretor removido com sucesso"); loadItems(); }
    catch (err) { setError(err?.response?.data?.detail || "Erro ao excluir corretor"); }
  }

  const filteredItems = useMemo(() => {
    const term = String(search || "").trim().toLowerCase();
    if (!term) return items;

    return items.filter((item) =>
      [item.nome, item.email, item.telefone, item.creci, item.perfil]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [items, search]);

  const totalAtivos = useMemo(
    () => filteredItems.filter((item) => Boolean(item.ativo)).length,
    [filteredItems]
  );
  const totalAdmins = useMemo(
    () => filteredItems.filter((item) => String(item.perfil).toLowerCase() === "admin").length,
    [filteredItems]
  );
  const totalAtendentes = useMemo(
    () => filteredItems.filter((item) => String(item.perfil).toLowerCase() === "atendente").length,
    [filteredItems]
  );
  const totalCorretores = useMemo(
    () => filteredItems.filter((item) => String(item.perfil).toLowerCase() === "corretor").length,
    [filteredItems]
  );

  return (
    <Layout>
      <PageHeader
        badge="gestao da equipe"
        title="Corretores"
        subtitle="Organize a equipe comercial rural com leitura rápida de perfil, status e composição operacional do time."
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, CRECI, email..."
              className="w-full sm:w-80"
            />
            <Button className="w-full sm:w-auto" onClick={openNew}>Novo corretor</Button>
          </div>
        }
      />
      {error ? <Alert>{error}</Alert> : null}
      {message ? <Alert type="success">{message}</Alert> : null}

      {loading ? <Alert>Carregando...</Alert> : null}
      {(!loading && user?.perfil !== "admin") ? <Navigate to="/clientes" replace /> : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Equipe visível" value={filteredItems.length} hint="Profissionais no recorte atual." tone="cyan" />
        <MetricCard title="Usuários ativos" value={totalAtivos} hint="Prontos para operar a carteira." tone="emerald" />
        <MetricCard title="Corretores" value={totalCorretores} hint={`${totalAtendentes} atendente(s) e ${totalAdmins} admin(s).`} tone="amber" />
        <MetricCard title="Gestão" value={totalAdmins} hint="Perfis com controle administrativo." tone="violet" />
      </div>

      <div className="overflow-hidden rounded-[1.7rem] border border-[rgba(88,107,74,0.22)] bg-[radial-gradient(circle_at_top_left,rgba(47,107,61,0.12),transparent_34%),linear-gradient(180deg,rgba(248,246,239,0.98),rgba(238,234,224,0.97))] shadow-[0_18px_36px_rgba(44,52,39,0.08)]">
        <div className="flex flex-col gap-3 border-b border-[var(--app-border)] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8b6620]">Base comercial</div>
            <h2 className="app-text-primary mt-1 text-xl font-semibold">Time de corretores e operação</h2>
            <p className="app-text-secondary mt-1 text-sm">Acompanhe quem está ativo, quais perfis compõem a equipe e abra o cadastro em um clique.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <TeamPill tone="green">{totalAtivos} ativos</TeamPill>
            <TeamPill>{totalCorretores} corretores</TeamPill>
            <TeamPill tone="gold">{totalAdmins} admins</TeamPill>
          </div>
        </div>

        <DataTable columns={["ID", "Nome", "Contato", "CRECI", "Perfil", "Status", "Ações"]}>
          {filteredItems.map((item) => (
            <tr key={item.id} className="border-b border-[var(--app-border)] hover:bg-[var(--app-surface-soft)]">
              <td className="app-text-secondary px-4 py-4">{item.id}</td>
              <td className="px-4 py-4">
                <div className="app-text-primary font-medium">{item.nome}</div>
                <div className="app-text-muted mt-1 text-xs">{item.email || "Email não informado"}</div>
              </td>
              <td className="app-text-secondary px-4 py-4">{item.telefone || "-"}</td>
              <td className="app-text-secondary px-4 py-4">{item.creci || "-"}</td>
              <td className="px-4 py-4"><TeamPill>{item.perfil}</TeamPill></td>
              <td className="px-4 py-4"><StatusBadge value={item.ativo ? "ativa" : "inativa"} /></td>
              <td className="px-4 py-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => handleEdit(item)}>Editar</Button>
                  <Button variant="danger" onClick={() => handleDelete(item.id)}>Excluir</Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {!filteredItems.length ? (
          <div className="app-text-muted px-6 py-8 text-center text-sm">
            Nenhum corretor encontrado com esse filtro.
          </div>
        ) : null}
      </div>

      <Modal open={openForm} onClose={closeModal} title={editingId ? "Editar corretor" : "Novo corretor"}>
        <div className="space-y-5">
          <div className="rounded-[1.35rem] border border-[rgba(116,128,98,0.18)] bg-[linear-gradient(135deg,rgba(244,241,231,0.98),rgba(236,232,219,0.98)_42%,rgba(232,225,206,0.94))] p-5 shadow-[0_18px_36px_rgba(44,52,39,0.08)]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b6620]">Equipe rural</div>
                <div className="mt-2 text-2xl font-bold text-[#243021]">{form.nome || "Novo profissional da operação"}</div>
                <div className="mt-1 text-sm text-[#6f7864]">Cadastre responsáveis pela carteira, atendimento e gestão comercial da fazenda.</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <TeamPill tone="green">{editingId ? "Modo edição" : "Novo cadastro"}</TeamPill>
                <TeamPill>{form.perfil || "corretor"}</TeamPill>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Nome"><Input name="nome" value={form.nome} onChange={handleChange} required /></Field>
            <Field label="Email"><Input name="email" type="email" value={form.email} onChange={handleChange} required /></Field>
            <Field label="Telefone"><Input name="telefone" value={form.telefone} onChange={handleChange} /></Field>
            <Field label="CRECI"><Input name="creci" value={form.creci} onChange={handleChange} required /></Field>
            <Field label="Senha"><Input name="senha" type="password" value={form.senha} onChange={handleChange} required /></Field>
            <Field label="Perfil">
              <Select name="perfil" value={form.perfil} onChange={handleChange}>
                <option value="corretor">Corretor</option>
                <option value="atendente">Atendente</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>

            <div className="md:col-span-2 xl:col-span-3 rounded-[1.15rem] border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-4 py-3">
              <label className="flex items-center gap-3">
                <input name="ativo" type="checkbox" checked={form.ativo} onChange={handleChange} />
                <span className="app-text-secondary text-sm">Usuário ativo</span>
              </label>
            </div>

            {error ? <div className="md:col-span-2 xl:col-span-3"><Alert>{error}</Alert></div> : null}

            <div className="md:col-span-2 xl:col-span-3 flex flex-wrap justify-end gap-3 border-t border-[var(--app-border)] pt-4">
              <Button type="button" variant="secondary" onClick={closeModal}>Cancelar</Button>
              <Button type="submit">{editingId ? "Atualizar corretor" : "Cadastrar corretor"}</Button>
            </div>
          </form>
        </div>
      </Modal>
    </Layout>
  );
}
