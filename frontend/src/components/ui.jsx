export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="mb-8 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
      <div>
        {badge ? (
          <div className="app-panel-soft app-text-secondary mb-3 inline-flex rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em]">
            {badge}
          </div>
        ) : null}
        <h1 className="app-text-primary text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle ? <p className="app-text-secondary mt-2 max-w-3xl text-sm leading-6">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return <div className={`card-premium p-6 ${className}`}>{children}</div>;
}

export function MetricCard({ title, value, hint, tone = "emerald" }) {
  const tones = {
    emerald: "metric-emerald",
    cyan: "metric-cyan",
    amber: "metric-amber",
    violet: "metric-violet",
  };

  return (
    <div className={`card-metric-premium ${tones[tone] || tones.emerald}`}>
      <div className="app-text-secondary text-sm">{title}</div>
      <div className="app-text-primary mt-3 text-2xl font-bold sm:text-3xl">{value}</div>
      {hint ? <div className="app-text-muted mt-2 text-xs">{hint}</div> : null}
    </div>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "border border-[rgba(126,163,106,0.34)] bg-[linear-gradient(180deg,#5a7d49,#47643b)] text-[#f7fbf2] hover:border-[rgba(145,179,126,0.44)] hover:brightness-105",
    secondary: "border border-[var(--app-border)] bg-[linear-gradient(180deg,#353f3d,#2a3230)] text-[var(--app-text)] hover:border-[var(--app-border-strong)] hover:bg-[#3b4643]",
    danger: "border border-[rgba(164,80,69,0.34)] bg-[linear-gradient(180deg,#633730,#522c27)] text-[#f7ddd9] hover:border-[rgba(164,80,69,0.46)] hover:bg-[#6f3e36]",
    success: "border border-[rgba(84,127,73,0.34)] bg-[linear-gradient(180deg,#2f4932,#243927)] text-[#dbead6] hover:border-[rgba(126,163,106,0.4)] hover:bg-[#355238]",
    ghost: "border border-[var(--app-border)] bg-transparent app-text-secondary hover:border-[var(--app-border-strong)] hover:bg-[var(--app-surface-soft)] hover:text-[var(--app-text)]",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[0.95rem] px-4 py-2.5 text-sm font-semibold shadow-[0_12px_24px_rgba(0,0,0,0.18)] transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:border-[rgba(148,163,184,0.16)] disabled:bg-[linear-gradient(180deg,#2a313b,#232a33)] disabled:text-[#7f8a97] disabled:shadow-none disabled:hover:translate-y-0 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Label({ children }) {
  return <label className="app-text-secondary mb-2 block text-sm font-medium">{children}</label>;
}

export function Input(props) {
  return (
    <input
      {...props}
      className={`app-input w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[var(--app-accent-border)] focus:ring-2 focus:ring-[var(--app-accent-soft)] ${props.className || ""}`}
    />
  );
}

export function Select(props) {
  return (
    <select
      {...props}
      className={`app-select w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[var(--app-accent-border)] focus:ring-2 focus:ring-[var(--app-accent-soft)] ${props.className || ""}`}
    />
  );
}

export function Textarea(props) {
  return (
    <textarea
      {...props}
      className={`app-textarea w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:border-[var(--app-accent-border)] focus:ring-2 focus:ring-[var(--app-accent-soft)] ${props.className || ""}`}
    />
  );
}

export function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function StatusBadge({ value }) {
  const map = {
    disponivel: "bg-[rgba(71,108,63,0.16)] text-[#d7ebce] border border-[rgba(126,163,106,0.24)]",
    reservado: "bg-[rgba(197,154,68,0.16)] text-[#f1dcac] border border-[rgba(197,154,68,0.24)]",
    vendido: "bg-[rgba(164,80,69,0.16)] text-[#efc6c0] border border-[rgba(164,80,69,0.24)]",
    alugado: "bg-[rgba(111,93,70,0.16)] text-[#dfccb8] border border-[rgba(111,93,70,0.22)]",
    pendente: "bg-[rgba(197,154,68,0.16)] text-[#f1dcac] border border-[rgba(197,154,68,0.24)]",
    aceita: "bg-[rgba(71,108,63,0.16)] text-[#d7ebce] border border-[rgba(126,163,106,0.24)]",
    recusada: "bg-[rgba(164,80,69,0.16)] text-[#efc6c0] border border-[rgba(164,80,69,0.24)]",
    agendada: "bg-[rgba(91,104,72,0.16)] text-[#d4dec8] border border-[rgba(120,137,101,0.22)]",
    realizada: "bg-[rgba(71,108,63,0.16)] text-[#d7ebce] border border-[rgba(126,163,106,0.24)]",
    cancelada: "bg-[rgba(164,80,69,0.16)] text-[#efc6c0] border border-[rgba(164,80,69,0.24)]",
    em_negociacao: "bg-[rgba(197,154,68,0.16)] text-[#f1dcac] border border-[rgba(197,154,68,0.24)]",
    fechada: "bg-[rgba(71,108,63,0.16)] text-[#d7ebce] border border-[rgba(126,163,106,0.24)]",
    ativa: "bg-[rgba(71,108,63,0.16)] text-[#d7ebce] border border-[rgba(126,163,106,0.24)]",
    alta: "bg-[rgba(197,154,68,0.16)] text-[#f1dcac] border border-[rgba(197,154,68,0.24)]",
    inativa: "bg-[var(--app-surface-soft)] app-text-secondary border border-[var(--app-border)]",
  };
  const cls = map[value] || "bg-[var(--app-surface-soft)] app-text-secondary border border-[var(--app-border)]";
  return <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${cls}`}>{String(value).replaceAll("_", " ")}</span>;
}

export function Alert({ type = "error", children, className = "" }) {
  const cls = type === "success"
    ? "border-[rgba(84,127,73,0.28)] bg-[rgba(38,60,37,0.55)] text-[#d4e5ce]"
    : type === "warning"
    ? "border-[rgba(197,154,68,0.28)] bg-[rgba(88,67,28,0.45)] text-[#f0ddb0]"
    : "border-[rgba(164,80,69,0.28)] bg-[rgba(79,38,33,0.45)] text-[#f3cbc5]";

  return <div className={`rounded-2xl border px-4 py-3 text-sm ${cls} ${className}`}>{children}</div>;
}

export function DataTable({ columns, children }) {
  return (
    <div className="table-premium">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr>{columns.map((col) => <th key={col} className="px-4 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em]">{col}</th>)}</tr>
          </thead>
          <tbody className="app-text-secondary">{children}</tbody>
        </table>
      </div>
    </div>
  );
}
