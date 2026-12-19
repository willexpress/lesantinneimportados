import { exigeAdmin, lerCorpo, responder, falha } from '../lib/comum.js';
import { listarClientes, salvarEtiquetas } from '../lib/banco.js';

// Clientes saem dos pedidos (agrupados pelo WhatsApp). Só com senha.
// POST {fone, etiquetas: [..]} grava as etiquetas daquele cliente.
export default async function handler(req, res) {
  try {
    if (!exigeAdmin(req, res)) return;
    if (req.method === 'POST') {
      const c = await lerCorpo(req);
      const fone = String(c.fone || '').replace(/\D/g, '');
      if (!/^\d{10,11}$/.test(fone)) return responder(res, 400, { erro: 'Cliente inválido.' });
      const et = [...new Set((Array.isArray(c.etiquetas) ? c.etiquetas : []).map(t => String(t).replace(/[<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24)).filter(Boolean))].slice(0, 10);
      return responder(res, 200, { etiquetas: await salvarEtiquetas(fone, et) });
    }
    return responder(res, 200, { clientes: await listarClientes() });
  } catch (e) { return falha(res, e); }
}
