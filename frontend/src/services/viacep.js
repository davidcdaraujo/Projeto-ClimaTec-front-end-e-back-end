// API pública externa: ViaCEP (https://viacep.com.br)
// Usa fetch (e não a instância do Axios) porque não deve receber o nosso token.
export async function buscarCep(cep) {
  const digitos = String(cep || '').replace(/\D/g, '');
  if (digitos.length !== 8) {
    throw new Error('CEP deve ter 8 dígitos.');
  }

  let resposta;
  try {
    resposta = await fetch(`https://viacep.com.br/ws/${digitos}/json/`);
  } catch {
    throw new Error('Não foi possível consultar o ViaCEP. Verifique sua conexão.');
  }

  if (!resposta.ok) {
    throw new Error('O ViaCEP não respondeu corretamente. Tente novamente.');
  }

  const dados = await resposta.json();
  if (dados.erro) {
    throw new Error('CEP não encontrado.');
  }

  return {
    cidade: dados.localidade,
    uf: dados.uf,
    logradouro: dados.logradouro,
    bairro: dados.bairro
  };
}
