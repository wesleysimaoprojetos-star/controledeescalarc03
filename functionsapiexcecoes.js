// functions/api/excecoes.js
// API de excecoes (folgas / trabalhos por dia) — D1 binding: DB (lemar-rc03)
// As colunas sao lidas do proprio banco, entao funciona com qualquer schema.

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

async function colunas(env) {
  const { results } = await env.DB.prepare('PRAGMA table_info(excecoes)').all();
  return results.map((r) => r.name);
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

// GET /api/excecoes            -> todas
// GET /api/excecoes?id=xxx     -> uma
export async function onRequestGet({ request, env }) {
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (id) {
      const row = await env.DB.prepare('SELECT * FROM excecoes WHERE id = ?').bind(id).first();
      return json(row ?? null);
    }
    const { results } = await env.DB.prepare('SELECT * FROM excecoes').all();
    return json(results);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// POST /api/excecoes -> insere ou atualiza (objeto unico ou array)
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const lista = Array.isArray(body) ? body : [body];
    if (!lista.length) return json({ ok: true, gravados: 0 });

    const cols = await colunas(env);
    const gravaveis = cols.filter((c) => c !== 'id');
    if (!gravaveis.length) return json({ error: 'tabela excecoes sem colunas' }, 500);

    const stmts = lista.map((item) => {
      const valores = gravaveis.map((c) => (item[c] === undefined ? null : item[c]));
      const placeholders = gravaveis.map(() => '?').join(', ');
      const updates = gravaveis.map((c) => `${c} = excluded.${c}`).join(', ');
      return env.DB.prepare(
        `INSERT INTO excecoes (id, ${gravaveis.join(', ')})
         VALUES (?, ${placeholders})
         ON CONFLICT(id) DO UPDATE SET ${updates}`
      ).bind(item.id ?? crypto.randomUUID(), ...valores);
    });

    await env.DB.batch(stmts);
    return json({ ok: true, gravados: lista.length });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}

// DELETE /api/excecoes?id=xxx   (sem id = apaga todas)
export async function onRequestDelete({ request, env }) {
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (id) {
      await env.DB.prepare('DELETE FROM excecoes WHERE id = ?').bind(id).run();
      return json({ ok: true, apagados: 1 });
    }
    const r = await env.DB.prepare('DELETE FROM excecoes').run();
    return json({ ok: true, apagados: r.meta?.changes ?? null });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
}
