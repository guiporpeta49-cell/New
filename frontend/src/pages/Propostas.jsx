import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Alert, Button, DataTable, Field, Input, MetricCard, PageHeader, Select, StatusBadge } from "../components/ui";

const initialForm = { cliente_id: "", imovel_id: "", valor_ofertado: "", status: "pendente" };

function currency(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PropostasPage() {
  const [items, setItems] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [imoveis, setImoveis] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openForm, setOpenForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const { isAdmin } = useAuth();

  async function loadAll() {
    try {
      const [p, c, i] = await Promise.all([api.get("/propostas/"), api.get("/clientes/"), api.get("/imoveis/")]);
      setItems(p.data || []);
      setClientes(c.data || []);
      setImoveis(i.data || []);
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao carregar propostas");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function openNew() {
    resetForm();
    setError("");
    setOpenForm(true);
  }

  function closeModal() {
    setOpenForm(false);
    resetForm();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      cliente_id: Number(form.cliente_id),
      imovel_id: Number(form.imovel_id),
      valor_ofertado: Number(form.valor_ofertado),
    };

    try {
      if (editingId) {
        await api.put(`/propostas/${editingId}`, payload);
        setMessage("Proposta atualizada com sucesso");
      } else {
        await api.post("/propostas/", payload);
        setMessage("Proposta cadastrada com sucesso");
      }
      closeModal();
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao salvar proposta");
    }
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      cliente_id: item.cliente_id ?? "",
      imovel_id: item.imovel_id ?? "",
      valor_ofertado: item.valor_ofertado ?? "",
      status: item.status ?? "pendente",
    });
    setError("");
    setOpenForm(true);
  }

  async function handleDelete(id) {
    if (!window.confirm("Deseja excluir esta proposta?")) return;
    try {
      await api.delete(`/propostas/${id}`);
      setMessage("Proposta removida com sucesso");
      loadAll();
    } catch (err) {
      setError(err?.response?.data?.detail || "Erro ao excluir proposta");
    }
  }

  const filteredItems = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return items;

    return items.filter((item) =>
      [
        clientes.find((x) => x.id === item.cliente_id)?.nome,
        imoveis.find((x) => x.id === item.imovel_id)?.titulo,
        item.status,
        item.valor_ofertado,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [clientes, imoveis, items, search]);

  const valorTotal = useMemo(
    () => filteredItems.reduce((acc, item) => acc + Number(item.valor_ofertado || 0), 0),
    [filteredItems]
  );
  const pendentes = useMemo(
    () => filteredItems.filter((item) => String(item.status).toLowerCase() === "pendente").length,
    [filteredItems]
  );
  const aceitas = useMemo(
    () => filteredItems.filter((item) => String(item.status).toLowerCase() === "aceita").length,
    [filteredItems]
  );

  return (
    <Layout>
      <PageHeader
        title="Propostas"
        subtitle="Organize ofertas recebidas, acompanhe o avanço comercial e mantenha cada proposta com leitura rápida e contexto."
        badge="pipeline comercial"
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar proposta..." className="w-full sm:w-72" />
            <Button onClick={openNew}>Nova proposta</Button>
          </div>
        }
      />

      {error ? <Alert>{error}</Alert> : null}
      {message ? <Alert type="success">{message}</Alert> : null}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <MetricCard title="Propostas visíveis" value={filteredItems.length} hint="Quantidade com o filtro atual." tone="cyan" />
        <MetricCard title="Pendentes" value={pendentes} hint="Aguardando decisão do cliente ou vendedor." tone="amber" />
        <MetricCard title="Volume financeiro" value={currency(valorTotal)} hint={`${aceitas} proposta(s) aceita(s).`} tone="emerald" />
      </div>

      <DataTable columns={["ID", "Cliente", "Imóvel", "Valor ofertado", "Status", "Criado em", "Ações"]}>
        {filteredItems.map((item) => (
          <tr key={item.id} className="transition hover:bg-[var(--app-surface-soft)]">
            <td className="app-text-secondary px-4 py-4">{item.id}</td>
            <td className="app-text-primary px-4 py-4 font-medium">{clientes.find((x) => x.id === item.cliente_id)?.nome || item.cliente_id}</td>
            <td className="app-text-secondary px-4 py-4">{imoveis.find((x) => x.id === item.imovel_id)?.titulo || item.imovel_id}</td>
            <td className="app-text-primary px-4 py-4">{currency(item.valor_ofertado)}</td>
            <td className="px-4 py-4"><StatusBadge value={item.status} /></td>
            <td className="app-text-muted px-4 py-4">{item.criado_em ? new Date(item.criado_em).toLocaleString("pt-BR") : "-"}</td>
            <td className="px-4 py-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => handleEdit(item)}>Editar</Button>
                {isAdmin ? <Button variant="danger" onClick={() => handleDelete(item.id)}>Excluir</Button> : null}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      {!filteredItems.length ? (
        <div className="app-text-muted mt-4 rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6 text-center text-sm">
          Nenhuma proposta encontrada.
        </div>
      ) : null}

      <Modal open={openForm} onClose={closeModal} title={editingId ? "Editar proposta" : "Nova proposta"} maxWidth="max-w-4xl">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
          <Field label="Cliente">
            <Select name="cliente_id" value={form.cliente_id} onChange={handleChange} required>
              <option value="">Selecione</option>
              {clientes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nome}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Imóvel">
            <Select name="imovel_id" value={form.imovel_id} onChange={handleChange} required>
              <option value="">Selecione</option>
              {imoveis.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.titulo}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Valor ofertado">
            <Input name="valor_ofertado" type="number" step="0.01" value={form.valor_ofertado} onChange={handleChange} required />
          </Field>

          <Field label="Status">
            <Select name="status" value={form.status} onChange={handleChange}>
              <option value="pendente">Pendente</option>
              <option value="aceita">Aceita</option>
              <option value="recusada">Recusada</option>
            </Select>
          </Field>

          {error ? <div className="md:col-span-2"><Alert>{error}</Alert></div> : null}

          <div className="md:col-span-2 flex flex-wrap gap-3 pt-2">
            <Button type="submit">{editingId ? "Atualizar proposta" : "Salvar proposta"}</Button>
            <Button type="button" variant="secondary" onClick={closeModal}>Cancelar</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
