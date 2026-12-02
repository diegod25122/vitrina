// Identidad visual de "Vitrina": índigo profundo + violeta eléctrico + coral
export const tema = {
  color: {
    tinta: '#16133A',
    primario: '#5B4BFF',
    primarioSuave: '#ECEAFF',
    coral: '#FF7A59',
    coralSuave: '#FFEDE7',
    fondo: '#F6F5FF',
    superficie: '#FFFFFF',
    gris: '#6B6889',
    borde: '#E4E2F3',
    exito: '#12B886',
    error: '#E5484D',
    errorSuave: '#FDECEC',
    blanco: '#FFFFFF',
  },
  radio: { s: 10, m: 16, l: 24, xl: 32 },
  espacio: { xs: 4, s: 8, m: 12, l: 16, xl: 24 },
  sombra: {
    shadowColor: '#16133A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
} as const;

export const colorRol = { vendedor: tema.color.coral, cliente: tema.color.primario } as const;

/** Color estable a partir de un texto (para avatares) */
export function colorDe(texto: string): string {
  const paleta = ['#5B4BFF', '#FF7A59', '#12B886', '#E0A100', '#D6409F', '#0091FF', '#8E4EC6'];
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return paleta[h % paleta.length];
}

export function horaCorta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hoy = new Date();
  const mismoDia = d.toDateString() === hoy.toDateString();
  return mismoDia
    ? d.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
}
