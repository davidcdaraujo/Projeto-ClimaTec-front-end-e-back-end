import db from '../db/mysql.js';
import { idValido, textoValido } from '../utils/validacao.js';

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

// Valida e normaliza o corpo recebido. Retorna { dados } ou { erros }
function validarCliente(body = {}) {
  const erros = [];
  const { nome, telefone, cep, endereco, cidade, uf } = body;

  if (!textoValido(nome, 3, 100)) erros.push('Nome deve ter entre 3 e 100 caracteres.');

  const telefoneDigitos = typeof telefone === 'string' ? telefone.replace(/\D/g, '') : '';
  if (telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
    erros.push('Telefone deve ter DDD + número (10 ou 11 dígitos).');
  }

  const cepDigitos = typeof cep === 'string' ? cep.replace(/\D/g, '') : '';
  if (cepDigitos.length !== 8) erros.push('CEP deve ter 8 dígitos.');

  if (!textoValido(endereco, 5, 150)) erros.push('Endereço deve ter entre 5 e 150 caracteres.');
  if (!textoValido(cidade, 2, 100)) erros.push('Cidade é obrigatória.');

  const ufMaiuscula = typeof uf === 'string' ? uf.trim().toUpperCase() : '';
  if (!UFS.includes(ufMaiuscula)) erros.push('UF inválida.');

  if (erros.length) return { erros };
  return {
    dados: {
      nome: nome.trim(),
      telefone: telefone.trim(),
      cep: cepDigitos,
      endereco: endereco.trim(),
      cidade: cidade.trim(),
      uf: ufMaiuscula
    }
  };
}

// GET /clientes?nome=
export async function listar(req, res) {
  try {
    const { nome } = req.query;
    let sql = `SELECT c.id, c.nome, c.telefone, c.cep, c.endereco, c.cidade, c.uf,
                      COUNT(s.id) AS total_servicos
                 FROM clientes c
                 LEFT JOIN servicos s ON s.cliente_id = c.id`;
    const params = [];
    if (nome) {
      sql += ' WHERE c.nome LIKE ?';
      params.push(`%${nome}%`);
    }
    sql += ' GROUP BY c.id ORDER BY c.nome';

    const [rows] = await db.query(sql, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar clientes.' });
  }
}

// GET /clientes/:id
export async function buscarPorId(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const [rows] = await db.query(
      'SELECT id, nome, telefone, cep, endereco, cidade, uf FROM clientes WHERE id = ?',
      [id]
    );
    if (!rows.length) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar cliente.' });
  }
}

// POST /clientes
export async function cadastrar(req, res) {
  try {
    const { dados, erros } = validarCliente(req.body);
    if (erros) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

    const [result] = await db.query(
      'INSERT INTO clientes (nome, telefone, cep, endereco, cidade, uf) VALUES (?, ?, ?, ?, ?, ?)',
      [dados.nome, dados.telefone, dados.cep, dados.endereco, dados.cidade, dados.uf]
    );
    return res.status(201).json({ id: result.insertId, ...dados });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar cliente.' });
  }
}

// PUT /clientes/:id
export async function atualizar(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const { dados, erros } = validarCliente(req.body);
    if (erros) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

    const [result] = await db.query(
      'UPDATE clientes SET nome = ?, telefone = ?, cep = ?, endereco = ?, cidade = ?, uf = ? WHERE id = ?',
      [dados.nome, dados.telefone, dados.cep, dados.endereco, dados.cidade, dados.uf, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    return res.json({ id, ...dados });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar cliente.' });
  }
}

// DELETE /clientes/:id
export async function excluir(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const [result] = await db.query('DELETE FROM clientes WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    return res.json({ mensagem: 'Cliente excluído com sucesso.' });
  } catch (err) {
    // Chave estrangeira: cliente com serviços vinculados não pode ser excluído
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({ erro: 'Este cliente possui serviços cadastrados. Exclua os serviços dele antes.' });
    }
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao excluir cliente.' });
  }
}
