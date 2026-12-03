// functions/api/demanda.js
// API da grade de demanda (vagas por hora x dia) — D1 binding: DB (lemar-rc03)

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

// GET /api/demanda -> grade completa
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB
      .prepare('SELECT hora, dom, seg, ter, qua, qui, sex, sab FROM demanda ORDER BY hora')
      .all();
    return json(results);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// POST /api/demanda -> substitui a grade inteira (array de {hora, dom..sab})
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const lista = Array.isArray(body) ? body : [body];
    if (!lista.length) return json({ ok: true, gravados: 0 });

    const stmts = [
      env.DB.prepare('DELETE FROM demanda'),
      ...lista.map((r) =>
        env.DB.prepare(
          `INSERT INTO demanda (hora, dom, seg, ter, qua, qui, sex, sab)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          r.hora,
          ...DIAS.map((d) => (r[d] === undefined || r[d] === null ? 0 : Number(r[d])))
        )
      ),
    ];

    await env.DB.batch(stmts);
    return json({ ok: true, gravados: lista.length });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// DELETE /api/demanda -> limpa a grade
export async function onRequestDelete({ env }) {
  try {
    const r = await env.DB.prepare('DELETE FROM demanda').run();
    return json({ ok: true, apagados: r.meta?.changes ?? null });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}
