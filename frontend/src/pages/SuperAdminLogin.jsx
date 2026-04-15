import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Field, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export default function SuperAdminLogin() {
  const { loginSuperAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      await loginSuperAdmin(email, senha);
      navigate("/super-admin/empresas");
    } catch (error) {
      setErro(error?.response?.data?.detail || "Erro ao fazer login como super admin");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell relative min-h-screen overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(71,108,63,0.18),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(197,154,68,0.14),transparent_26%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[2.2rem] border border-[var(--app-border-strong)] bg-[linear-gradient(135deg,rgba(20,26,25,0.97),rgba(16,21,20,0.99))] shadow-[0_30px_90px_rgba(0,0,0,0.42)] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="hidden border-r border-[var(--app-border)] p-10 lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="inline-flex rounded-full border border-[rgba(197,154,68,0.24)] bg-[rgba(197,154,68,0.12)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#f0ddb0]">
                controle central
              </div>
              <div className="mt-10 max-w-xl">
                <h1 className="app-text-primary text-5xl font-black leading-[1.02] tracking-[-0.05em]">
                  Gestão global com a mesma identidade sólida da operação.
                </h1>
                <p className="app-text-secondary mt-5 text-base leading-7">
                  Acesso único para empresas, licenças e governança da plataforma sem quebrar o padrão visual do restante do sistema.
                </p>
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-6">
              <div className="app-text-primary text-base font-semibold">Supervisão central</div>
              <div className="app-text-secondary mt-2 text-sm leading-6">
                Visual consistente com a camada operacional e foco em leitura rápida de empresas, acesso e administração.
              </div>
            </div>
          </section>

          <section className="flex items-center p-6 sm:p-10 lg:p-14">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8 text-center">
                <div className="mx-auto inline-flex rounded-[1.6rem] border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#f0ddb0]">
                  Super Admin
                </div>
                <h2 className="app-text-primary mt-8 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  Entrar no painel mestre
                </h2>
                <p className="app-text-secondary mt-3 text-sm leading-6">
                  Acesse a camada de gestão global da plataforma.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="card-premium space-y-5 p-6 sm:p-7">
                <Field label="Email">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>

                <Field label="Senha">
                  <Input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                  />
                </Field>

                {erro ? <Alert>{erro}</Alert> : null}

                <Button className="w-full justify-center py-3" type="submit" disabled={loading}>
                  {loading ? "Entrando..." : "Entrar"}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm">
                <Link to="/login" className="app-text-secondary font-semibold transition hover:text-[var(--app-accent-text)]">
                  Voltar para login da empresa
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
