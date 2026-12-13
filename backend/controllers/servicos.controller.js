import db from '../db/mysql.js';
import { idValido, textoValido, dataValida, paraBoolean } from '../utils/validacao.js';

export const TIPOS = ['Limpeza', 'Instalação', 'Conserto'];

const SELECT_SERVICOS = `
  SELECT s.id, s.tipo, s.equipamento, s.btus, s.valor, s.data_servico,
         s.concluido, s.pago, s.observacoes, s.cliente_id, c.nome AS cliente_nome
    FROM servicos s
    JOIN clientes c ON c.id = s.cliente_id`;

// MySQL devolve BOOLEAN como 0/1; a API responde true/false
function formatar(row) {
  return {
    ...row,
    concluido: paraBoolean(row.concluido),
    pago: paraBoolean(row.pago)
  };
}

// Valida e normaliza o corpo. Retorna { dados } ou { erros }
function validarServico(body = {}) {
  const erros = [];
  const {
    tipo, equipamento, btus, valor, data_servico: dataServico,
    concluido, pago, observacoes, cliente_id: clienteId
  } = body;

  if (!TIPOS.includes(tipo)) erros.push(`Tipo deve ser um de: ${TIPOS.join(', ')}.`);
  if (!textoValido(equipamento, 2, 100)) erros.push('Equipamento deve ter entre 2 e 100 caracteres.');

  const capacidade = Number(btus);
  if (btus === '' || btus === null || !Number.isInteger(capacidade) || capacidade < 5000 || capacidade > 80000) {
    erros.push('BTUs deve ser um número inteiro entre 5.000 e 80.000.');
  }

  const preco = Number(valor);
  if (valor === '' || valor === null || !Number.isFinite(preco) || preco <= 0 || preco > 100000) {
    erros.push('Valor deve ser maior que 0 e até R$ 100.000,00.');
  }

  // A data pode ser futura: serviços agendados
  if (!dataValida(dataServico)) {
    erros.push('Data do serviço deve estar no formato AAAA-MM-DD.');
  } else if (dataServico < '2000-01-01' || dataServico > '2100-12-31') {
    erros.push('Data do serviço fora do intervalo permitido.');
  }

  for (const [campo, v] of [['concluido', concluido], ['pago', pago]]) {
    if (typeof v !== 'boolean') erros.push(`O campo ${campo} deve ser true ou false.`);
  }

  if (observacoes !== undefined && observacoes !== null && observacoes !== '') {
    if (typeof observacoes !== 'string' || observacoes.length > 500) {
      erros.push('Observações devem ter no máximo 500 caracteres.');
    }
  }

  const cliente = idValido(clienteId);
  if (!cliente) erros.push('Selecione um cliente válido.');

  if (erros.length) return { erros };
  return {
    dados: {
      tipo,
      equipamento: equipamento.trim(),
      btus: capacidade,
      valor: Math.round(preco * 100) / 100,
      data_servico: dataServico,
      concluido,
      pago,
      observacoes: observacoes ? observacoes.trim() : null,
      cliente_id: cliente
    }
  };
}

async function clienteExiste(id) {
  const [rows] = await db.query('SELECT id FROM clientes WHERE id = ?', [id]);
  return rows.length > 0;
}

// GET /servicos?equipamento=&clienteId=&tipo=&concluido=
// Os filtros podem ser combinados livremente
export async function listar(req, res) {
  try {
    const { equipamento, clienteId, tipo, concluido } = req.query;
    const condicoes = [];
    const params = [];

    if (equipamento) {
      condicoes.push('s.equipamento LIKE ?');
      params.push(`%${equipamento}%`);
    }
    if (clienteId) {
      const id = idValido(clienteId);
      if (!id) return res.status(400).json({ erro: 'Filtro clienteId inválido.' });
      condicoes.push('s.cliente_id = ?');
      params.push(id);
    }
    if (tipo) {
      condicoes.push('s.tipo = ?');
      params.push(tipo);
    }
    if (concluido !== undefined && concluido !== '') {
      if (!['true', 'false'].includes(concluido)) {
        return res.status(400).json({ erro: 'Filtro concluido deve ser true ou false.' });
      }
      condicoes.push('s.concluido = ?');
      params.push(concluido === 'true');
    }

    let sql = SELECT_SERVICOS;
    if (condicoes.length) sql += ` WHERE ${condicoes.join(' AND ')}`;
    sql += ' ORDER BY s.data_servico DESC, s.id DESC';

    const [rows] = await db.query(sql, params);
    return res.json(rows.map(formatar));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar serviços.' });
  }
}

// GET /servicos/:id
export async function buscarPorId(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const [rows] = await db.query(`${SELECT_SERVICOS} WHERE s.id = ?`, [id]);
    if (!rows.length) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    return res.json(formatar(rows[0]));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar serviço.' });
  }
}

// POST /servicos
export async function cadastrar(req, res) {
  try {
    const { dados, erros } = validarServico(req.body);
    if (erros) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

    if (!(await clienteExiste(dados.cliente_id))) {
      return res.status(400).json({ erro: 'O cliente informado não existe.' });
    }

    const [result] = await db.query(
      `INSERT INTO servicos
         (tipo, equipamento, btus, valor, data_servico, concluido, pago, observacoes, cliente_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [dados.tipo, dados.equipamento, dados.btus, dados.valor, dados.data_servico,
        dados.concluido, dados.pago, dados.observacoes, dados.cliente_id]
    );
    return res.status(201).json({ id: result.insertId, ...dados });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar serviço.' });
  }
}

// PUT /servicos/:id
export async function atualizar(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const { dados, erros } = validarServico(req.body);
    if (erros) return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });

    if (!(await clienteExiste(dados.cliente_id))) {
      return res.status(400).json({ erro: 'O cliente informado não existe.' });
    }

    const [result] = await db.query(
      `UPDATE servicos
          SET tipo = ?, equipamento = ?, btus = ?, valor = ?, data_servico = ?,
              concluido = ?, pago = ?, observacoes = ?, cliente_id = ?
        WHERE id = ?`,
      [dados.tipo, dados.equipamento, dados.btus, dados.valor, dados.data_servico,
        dados.concluido, dados.pago, dados.observacoes, dados.cliente_id, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    return res.json({ id, ...dados });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar serviço.' });
  }
}

// DELETE /servicos/:id
export async function excluir(req, res) {
  try {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ erro: 'ID inválido.' });

    const [result] = await db.query('DELETE FROM servicos WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    return res.json({ mensagem: 'Serviço excluído com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao excluir serviço.' });
  }
}
