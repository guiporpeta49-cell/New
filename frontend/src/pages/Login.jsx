import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Field, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";

function LoginInfo({ title, text }) {
  return (
    <div className="rounded-[1.5rem] border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-5 backdrop-blur-sm">
      <div className="app-text-primary text-base font-semibold">{title}</div>
      <div className="app-text-secondary mt-2 text-sm leading-6">{text}</div>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSenha, setShowSenha] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      await login(email, senha);
      navigate("/");
    } catch (error) {
      setErro(error?.response?.data?.detail || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(47,107,61,0.20),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(201,152,50,0.16),transparent_26%)]" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl overflow-hidden rounded-[2.2rem] border border-[var(--app-border-strong)] bg-[linear-gradient(135deg,rgba(20,26,32,0.96),rgba(17,22,29,0.98))] shadow-[0_30px_90px_rgba(0,0,0,0.42)] backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden border-r border-[var(--app-border)] p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex rounded-full border border-[var(--app-accent-border)] bg-[var(--app-accent-soft)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--app-accent-text)]">
              Plataforma imobiliária
            </div>
            <div className="mt-10 max-w-xl">
              <h1 className="app-text-primary text-5xl font-black leading-[1.02] tracking-[-0.05em]">
                Gestao imobiliaria com identidade mais sólida e profissional.
              </h1>
              <p className="app-text-secondary mt-5 text-base leading-7">
                Um acesso mais elegante para a mesma operacao: urbano, rural, atendimento, dossie e publicacao no mesmo ecossistema visual.
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            <LoginInfo
              title="Leitura rapida da carteira"
              text="Visual limpo para navegar por imoveis, propostas, mapa e informacoes comerciais sem cansar."
            />
            <LoginInfo
              title="Fluxo alinhado com o tema"
              text="Login, detalhe e pagina publica agora caminham na mesma identidade da plataforma."
            />
          </div>
        </section>

        <section className="flex items-center p-6 sm:p-10 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 text-center">
              <div className="mx-auto inline-flex rounded-[2rem] border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-6 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
                <img src={logo} alt="Zeus Sistema Imobiliario" className="h-auto w-52 sm:w-60" />
              </div>
              <h2 className="app-text-primary mt-8 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                Entrar na plataforma
              </h2>
              <p className="app-text-secondary mt-3 text-sm leading-6">
                Acesse sua conta para continuar o atendimento e a gestao da carteira.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="card-premium space-y-5 border-[var(--app-border)] bg-[linear-gradient(180deg,rgba(30,36,45,0.98),rgba(24,30,38,0.98))] p-6 sm:p-7"
            >
              <Field label="E-mail">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@empresa.com"
                  required
                />
              </Field>

              <Field label="Senha">
                <div className="relative">
                  <Input
                    type={showSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                    className="pr-20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSenha((prev) => !prev)}
                    className="app-text-secondary absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-semibold uppercase tracking-[0.18em] transition hover:text-[var(--app-accent-text)]"
                  >
                    {showSenha ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </Field>

              {erro ? <Alert>{erro}</Alert> : null}

              <Button type="submit" className="w-full justify-center py-3" disabled={loading}>
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/super-admin/login"
                className="app-text-secondary text-sm font-semibold transition hover:text-[var(--app-accent-text)]"
              >
                Entrar como super admin
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
