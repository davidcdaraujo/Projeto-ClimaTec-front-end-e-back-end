// 'AAAA-MM-DD' -> 'DD/MM/AAAA'
export function formatarData(valor) {
  if (!valor) return '';
  const [ano, mes, dia] = String(valor).slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

// '78550000' -> '78550-000'
export function formatarCep(cep) {
  const d = String(cep || '').replace(/\D/g, '');
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : cep;
}

export function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// 1234.5 -> 'R$ 1.234,50'
export function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// 12000 -> '12.000 BTUs'
export function formatarBtus(btus) {
  return `${Number(btus).toLocaleString('pt-BR')} BTUs`;
}
