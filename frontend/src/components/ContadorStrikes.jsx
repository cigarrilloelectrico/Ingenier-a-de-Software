const TOTAL_STRIKES = 3;

// Tres puntos: los llenos son los strikes vigentes. Rojo al llegar a tres (cuenta bloqueada)
export default function ContadorStrikes({ cantidad }) {
  const puntos = [];
  for (let numero = 1; numero <= TOTAL_STRIKES; numero++) {
    let color = "bg-slate-200";
    if (numero <= cantidad && cantidad >= TOTAL_STRIKES) color = "bg-red-600";
    else if (numero <= cantidad) color = "bg-amber-500";
    puntos.push(<span key={numero} className={`h-2.5 w-2.5 rounded-full ${color}`} />);
  }

  return (
    <span className="inline-flex items-center gap-2" title={`${cantidad} de ${TOTAL_STRIKES} strikes`}>
      <span className="inline-flex gap-1">{puntos}</span>
      <span className="text-xs font-medium text-slate-600">{cantidad}/{TOTAL_STRIKES}</span>
    </span>
  );
}
