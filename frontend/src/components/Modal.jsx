export default function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-3xl",
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,7,6,0.76)] p-4 backdrop-blur-md">
      <div
        className={`app-panel-strong w-full ${maxWidth} overflow-hidden rounded-[1.35rem] border shadow-[0_24px_70px_rgba(15,23,42,0.28)]`}
      >
        <div className="flex items-center justify-between border-b border-[var(--app-border)] bg-[linear-gradient(135deg,rgba(71,108,63,0.18),rgba(197,154,68,0.08),transparent)] px-6 py-5">
          <div>
            <h2 className="app-text-primary text-xl font-semibold tracking-tight">{title}</h2>
            <p className="app-text-muted mt-1 text-sm">
              Preencha os dados para salvar o cadastro.
            </p>
          </div>

          <button
            onClick={onClose}
            className="app-theme-toggle rounded-2xl px-4 py-2 text-sm font-medium transition hover:opacity-90"
          >
            Fechar
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto bg-[linear-gradient(180deg,rgba(255,255,255,0.014),transparent)] px-6 py-6">
          {children}
        </div>
      </div>
    </div>
  );
}
