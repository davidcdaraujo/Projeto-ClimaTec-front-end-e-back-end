// Regras de validação (rules do Vuetify) com mensagens em português
import { hojeISO } from './formatadores';

export const obrigatorio = (v) =>
  (v !== null && v !== undefined && String(v).trim() !== '') || 'Campo obrigatório.';

export const minimo = (n) => (v) =>
  !v || String(v).trim().length >= n || `Mínimo de ${n} caracteres.`;

export const maximo = (n) => (v) =>
  !v || String(v).length <= n || `Máximo de ${n} caracteres.`;

export const email = (v) =>
  !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Informe um e-mail válido.';

export const inteiroEntre = (min, max) => (v) => {
  if (v === '' || v === null || v === undefined) return true;
  const n = Number(v);
  return (Number.isInteger(n) && n >= min && n <= max) || `Informe um número inteiro entre ${min} e ${max}.`;
};

export const decimalEntre = (min, max) => (v) => {
  if (v === '' || v === null || v === undefined) return true;
  const n = Number(String(v).replace(',', '.'));
  return (Number.isFinite(n) && n > min && n <= max) || `Informe um valor maior que ${min} e até ${max}.`;
};

export const dataNaoFutura = (v) =>
  !v || v <= hojeISO() || 'A data não pode ser no futuro.';

export const telefone = (v) => {
  const d = String(v || '').replace(/\D/g, '');
  return !v || d.length === 10 || d.length === 11 || 'Informe DDD + número (10 ou 11 dígitos).';
};

export const cep = (v) =>
  !v || String(v).replace(/\D/g, '').length === 8 || 'O CEP deve ter 8 dígitos.';
