export function Tarjeta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
      <h2 className="mb-3 text-base font-semibold text-gray-900">{titulo}</h2>
      {children}
    </section>
  );
}
