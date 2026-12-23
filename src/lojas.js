import { learnedIds, situationAvailable } from './review.js';
import { crop, esc } from './ui.js';

export const LOJAS = {
  'no-cafe': { x: 0, y: 0, w: 358, h: 155, compacto: { x: 70, y: 0, w: 197, h: 155 } },
  'na-padaria': { x: 0, y: 160, w: 175, h: 138 },
  'no-mercado': { x: 183, y: 160, w: 175, h: 138 },
  'na-estacao': { x: 0, y: 302, w: 175, h: 138, trava: true },
  'na-farmacia': { x: 183, y: 302, w: 175, h: 138, trava: true },
};

function arteLoja(a, compacta) {
  const v = compacta && a.compacto ? a.compacto : a;
  return `<svg class="arte" viewBox="${v.x} ${v.y} ${v.w} ${v.h}"><image href="assets/lojas.svg" width="358" height="442"/></svg>`;
}

export function estadoSituacao(ctx, s) {
  const livre = situationAvailable(s, ctx.data.items);
  const aprendidos = new Set(learnedIds(ctx.data.items));
  const faltam = s.itens.filter((i) => !aprendidos.has(i)).length;
  const feita = Boolean(ctx.data.sit[s.id]);
  return { livre, faltam, feita };
}

export function loja(ctx, s, compacta = false) {
  const a = LOJAS[s.id];
  const { livre, faltam, feita } = estadoSituacao(ctx, s);
  const rotuloEstado = !livre
    ? `Faltam ${faltam} palavra${faltam === 1 ? '' : 's'}`
    : feita
      ? '<span class="ok">✓ Feita</span>'
      : '<span class="nova">nova</span>';
  if (a.trava && livre) {
    return `<a class="loja simples" href="#/situacao/${s.id}"><b>${esc(s.nome)}</b><small>${feita ? '✓ Feita' : 'Aberta'}</small></a>`;
  }
  const rotulo = `<div class="rotulo-loja"><b>${esc(s.nome)}${livre ? rotuloEstado : ''}</b>${livre ? '' : `<small>${rotuloEstado}</small>`}</div>`;
  const classe = `loja${a.w > 300 && !compacta ? ' larga' : ''}${livre ? '' : ' fechada'}`;
  return livre
    ? `<a class="${classe}" href="#/situacao/${s.id}">${arteLoja(a, compacta)}${rotulo}</a>`
    : `<div class="${classe}">${arteLoja(a, compacta)}${rotulo}</div>`;
}

export function lojaRegar(pend) {
  const minutos = Math.max(1, Math.ceil(pend * 0.8));
  const arte = crop('assets/pc-inicio.svg', 70, 585, 245, 190);
  return `<a class="loja" href="#/regar">${arte}<div class="rotulo-loja"><b>Regar as mudas</b><small style="color:var(--barro)">${pend ? `${pend} com sede · ${minutos} min` : 'Nenhuma com sede'}</small></div></a>`;
}

export function cartaoSituacao(ctx, s) {
  const { livre, faltam, feita } = estadoSituacao(ctx, s);
  const aprendidos = new Set(learnedIds(ctx.data.items));
  const chips = s.itens
    .map((i) => `<span class="chip${aprendidos.has(i) ? '' : ' falta'}">${esc(ctx.itens.get(i).fr)}</span>`)
    .join('');
  const estado = !livre ? `Faltam ${faltam} palavra${faltam === 1 ? '' : 's'}` : feita ? '✓ Feita' : 'Aberta';
  const miolo = `<div class="rotulo-peq" style="margin:0 0 2px;color:var(--suave);font-size:14px">${estado}</div><b style="font-size:19px">${esc(s.nome)}</b><div class="chips">${chips}</div>`;
  return livre
    ? `<a class="cartao-lista" href="#/situacao/${s.id}">${miolo}</a>`
    : `<div class="cartao-lista trava">${miolo}</div>`;
}
