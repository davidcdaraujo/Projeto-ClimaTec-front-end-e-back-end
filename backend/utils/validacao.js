// Funções auxiliares de validação usadas pelos controllers

export function idValido(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function textoValido(valor, min = 1, max = 255) {
  return typeof valor === 'string' && valor.trim().length >= min && valor.trim().length <= max;
}

// Data no formato AAAA-MM-DD que exista de verdade no calendário
export function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
}

// Converte 0/1 do MySQL em true/false
export function paraBoolean(valor) {
  return valor === 1 || valor === true || valor === '1';
}
