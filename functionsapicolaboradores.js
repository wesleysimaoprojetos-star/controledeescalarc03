// functions/api/colaboradores.js
// API de colaboradores — D1 binding: DB (lemar-rc03)

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const CAMPOS = ['id', 'num', 'cpf', 'nome', 'funcao', 'horario', 'placa', 'turma', 'status'];

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

// GET /api/colaboradores  -> lista completa
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB
      .prepare('SELECT id, num, cpf, nome, funcao, horario, placa, turma, status FROM colaboradores ORDER BY num')
      .all();
    return json(results);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// POST /api/colaboradores  -> insere ou atualiza (objeto unico ou array)
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const lista = Array.isArray(body) ? body : [body];
    if (!lista.length) return json({ ok: true, gravados: 0 });

    const stmts = lista.map((c) => {
      const id = c.id || `rc03-${String(c.num ?? Date.now()).padStart(3, '0')}`;
      return env.DB.prepare(
        `INSERT INTO colaboradores (id, num, cpf, nome, funcao, horario, placa, turma, status, atualizado_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(id) DO UPDATE SET
           num = excluded.num,
           cpf = excluded.cpf,
           nome = excluded.nome,
           funcao = excluded.funcao,
           horario = excluded.horario,
           placa = excluded.placa,
           turma = excluded.turma,
           status = excluded.status,
           atualizado_em = datetime('now')`
      ).bind(
        id,
        c.num ?? null,
        c.cpf ? String(c.cpf) : null,
        c.nome ?? '',
        c.funcao ?? 'Motorista',
        c.horario ?? '',
        c.placa ?? null,
        c.turma ?? null,
        c.status ?? 'Ativo'
      );
    });

    await env.DB.batch(stmts);
    return json({ ok: true, gravados: lista.length });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// DELETE /api/colaboradores?id=xxx   (sem id = apaga todos)
export async function onRequestDelete({ request, env }) {
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (id) {
      await env.DB.prepare('DELETE FROM colaboradores WHERE id = ?').bind(id).run();
      return json({ ok: true, apagados: 1 });
    }
    const r = await env.DB.prepare('DELETE FROM colaboradores').run();
    return json({ ok: true, apagados: r.meta?.changes ?? null });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}
