// functions/api/import.js
// Importacao em bloco — D1 binding: DB (lemar-rc03)
// Body esperado: { colaboradores: [...], demanda: [...], excecoes: [...] }
// Cada chave e opcional. Quando presente, SUBSTITUI o conteudo da tabela.

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const stmts = [];
    const resumo = { colaboradores: 0, demanda: 0, excecoes: 0 };

    if (Array.isArray(body.colaboradores)) {
      stmts.push(env.DB.prepare('DELETE FROM colaboradores'));
      body.colaboradores.forEach((c, i) => {
        const num = c.num ?? i + 1;
        stmts.push(
          env.DB.prepare(
            `INSERT INTO colaboradores (id, num, cpf, nome, funcao, horario, placa, turma, status, atualizado_em)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
          ).bind(
            c.id || `rc03-${String(num).padStart(3, '0')}`,
            num,
            c.cpf ? String(c.cpf) : null,
            c.nome ?? '',
            c.funcao ?? 'Motorista',
            c.horario ?? '',
            c.placa ?? null,
            c.turma ?? null,
            c.status ?? 'Ativo'
          )
        );
      });
      resumo.colaboradores = body.colaboradores.length;
    }

    if (Array.isArray(body.demanda)) {
      stmts.push(env.DB.prepare('DELETE FROM demanda'));
      body.demanda.forEach((r) => {
        stmts.push(
          env.DB.prepare(
            `INSERT INTO demanda (hora, dom, seg, ter, qua, qui, sex, sab)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(r.hora, ...DIAS.map((d) => Number(r[d] ?? 0)))
        );
      });
      resumo.demanda = body.demanda.length;
    }

    if (Array.isArray(body.excecoes)) {
      stmts.push(env.DB.prepare('DELETE FROM excecoes'));
      const { results: cols } = await env.DB.prepare('PRAGMA table_info(excecoes)').all();
      const gravaveis = cols.map((c) => c.name).filter((c) => c !== 'id');
      body.excecoes.forEach((item) => {
        const valores = gravaveis.map((c) => (item[c] === undefined ? null : item[c]));
        stmts.push(
          env.DB.prepare(
            `INSERT INTO excecoes (id, ${gravaveis.join(', ')})
             VALUES (?, ${gravaveis.map(() => '?').join(', ')})`
          ).bind(item.id ?? crypto.randomUUID(), ...valores)
        );
      });
      resumo.excecoes = body.excecoes.length;
    }

    if (!stmts.length) return json({ error: 'nada para importar' }, 400);

    await env.DB.batch(stmts);
    return json({ ok: true, ...resumo });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}
