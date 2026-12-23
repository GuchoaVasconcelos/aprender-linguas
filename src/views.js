import { answer, createSession, dueItems, learnedIds, newProgress, situationAvailable } from './review.js';
import { progressOf, save, today } from './store.js';
import { falaDisponivel, falar, ouvir } from './fala.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function indexar(conteudo) {
  const itens = new Map();
  const ordem = [];
  for (const g of conteudo.grupos) {
    for (const i of g.itens) {
      itens.set(i.id, { ...i, grupo: g.id });
      ordem.push(i.id);
    }
  }
  return { itens, ordem };
}

function proximoNovo(ctx) {
  return ctx.ordem.find((id) => progressOf(ctx.data, id).seen === 0) ?? null;
}

function dominados(ctx) {
  return ctx.ordem.filter((id) => progressOf(ctx.data, id).mastered).length;
}

function registrar(ctx, id, acertou) {
  ctx.data.items[id] = answer(progressOf(ctx.data, id), acertou, today());
  save(ctx.data);
}

export function inicio(ctx) {
  const total = ctx.ordem.length;
  const dom = dominados(ctx);
  const pend = dueItems(ctx.data.items, today()).length;
  const novo = proximoNovo(ctx);
  const livres = ctx.conteudo.situacoes.filter((s) => situationAvailable(s, ctx.data.items)).length;
  const grupo = novo ? ctx.conteudo.grupos.find((g) => g.id === ctx.itens.get(novo).grupo) : null;
  const html = `
    <picture><source media="(min-width:900px)" srcset="assets/hero-pc.svg"><img class="topo" src="assets/hero.svg" alt=""></picture>
    <div class="conteudo larga">
      <h1>Bonjour !</h1>
      <div class="grade"><div class="card escuro">
        <div class="rotulo suave">Dominados</div>
        <div class="numero">${dom} <span class="suave" style="font-size:20px">de ${total}</span></div>
        <div class="barra"><i style="width:${total ? (100 * dom) / total : 0}%"></i></div>
      </div>
      <a class="card" href="#/revisar"><div class="rotulo">Revisar hoje</div><div class="linha"><b style="font-size:20px">${pend ? pend + ' item(ns) para rever' : 'Nada para rever'}</b><span>›</span></div></a>
      <a class="card" href="#/conversas"><div class="rotulo">Situações</div><div class="linha"><b style="font-size:20px">${livres} de ${ctx.conteudo.situacoes.length} liberadas</b><span>›</span></div></a></div>
    </div>
    <div class="acoes"><div>${
      novo
        ? `<a class="botao principal" href="#/aprender/${novo}">Continuar · ${esc(grupo.nome)}</a>`
        : `<a class="botao principal" href="#/revisar">Revisar</a>`
    }</div></div>`;
  return { html, aba: 'inicio' };
}

function cartaoItem(item, rotulo) {
  return `<div class="card"><div class="rotulo">${rotulo}</div><div class="item-fr">${esc(item.fr)}</div><div class="item-ipa">/${esc(item.ipa)}/</div><div class="item-pt">${esc(item.pt)}</div></div>`;
}

function praticar(ctx, root, id, { rotulo, ao_concluir, pular }) {
  const item = ctx.itens.get(id);
  let registrado = false;
  const area = root.querySelector('#resultado');
  const botoes = root.querySelector('#botoes');
  const mostrarFim = (acertou) => {
    botoes.innerHTML = `<div class="par"><button id="de-novo">Tentar de novo</button><button id="seguir" class="secundario">Continuar</button></div>`;
    botoes.querySelector('#de-novo').onclick = ouvirFala;
    botoes.querySelector('#seguir').onclick = ao_concluir;
  };
  const manual = () => {
    botoes.innerHTML = `<div class="par"><button id="errei">Errei</button><button id="acertei" class="principal">Acertei</button></div>`;
    botoes.querySelector('#errei').onclick = () => {
      if (!registrado) registrar(ctx, id, false);
      registrado = true;
      ao_concluir();
    };
    botoes.querySelector('#acertei').onclick = () => {
      if (!registrado) registrar(ctx, id, true);
      registrado = true;
      ao_concluir();
    };
  };
  const ouvirFala = async () => {
    if (!falaDisponivel()) {
      area.innerHTML = `<div class="resultado quase">Este navegador não reconhece fala. Diga o item em voz alta e marque abaixo.</div>`;
      manual();
      return;
    }
    area.innerHTML = `<div class="ouvindo"><i></i>Ouvindo…</div>`;
    botoes.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const r = await falar(item.fr);
    if (r.erro) {
      const negado = r.erro === 'not-allowed' || r.erro === 'service-not-allowed';
      area.innerHTML = `<div class="resultado quase">${negado ? 'Sem acesso ao microfone. Libere nas configurações do navegador ou marque você mesmo.' : 'Não ouvi nada. Tente de novo ou marque você mesmo.'}</div>`;
      if (negado) manual();
      else {
        botoes.querySelectorAll('button').forEach((b) => (b.disabled = false));
        botoes.innerHTML = `<button id="falar" class="principal">Falar</button>`;
        botoes.querySelector('#falar').onclick = ouvirFala;
      }
      return;
    }
    if (!registrado) {
      registrar(ctx, id, r.verdict === 'acerto');
      registrado = true;
    }
    const titulos = { acerto: 'Muito bem', quase: 'Quase', erro: 'Ainda não' };
    area.innerHTML = `<div class="resultado ${r.verdict}"><b>${titulos[r.verdict]} · ${Math.round(r.score * 100)}%</b>O app entendeu “${esc(r.heard)}”.</div>`;
    mostrarFim(r.verdict === 'acerto');
  };
  root.querySelector('#ouvir').onclick = () => ouvir(item.fr);
  root.querySelector('#devagar').onclick = () => ouvir(item.fr, { devagar: true });
  botoes.querySelector('#falar').onclick = ouvirFala;
  const p = root.querySelector('#pular');
  if (p) p.onclick = pular;
}

function telaPratica(item, rotulo, comPular) {
  return `
    <div class="conteudo" style="padding-top:26px">
      ${cartaoItem(item, rotulo)}
      <div class="par"><button id="ouvir" class="secundario">Ouvir</button><button id="devagar" class="secundario">Devagar</button></div>
      <div id="resultado"></div>
    </div>
    <div class="acoes"><div id="botoes"><button id="falar" class="principal">Falar</button></div>${comPular ? '<button id="pular" class="discreto">Pular por hoje</button>' : ''}</div>`;
}

export function aprender(ctx, id, root, go) {
  const item = ctx.itens.get(id);
  if (!item) return { html: '<div class="conteudo vazio">Item não encontrado.</div>', aba: 'inicio' };
  const pos = ctx.ordem.indexOf(id);
  const grupo = ctx.conteudo.grupos.find((g) => g.id === item.grupo);
  const dentro = grupo.itens.findIndex((i) => i.id === id) + 1;
  return {
    html: telaPratica(item, `${esc(grupo.nome)} · ${dentro} de ${grupo.itens.length}`, false),
    aba: 'inicio',
    depois: (el) =>
      praticar(ctx, el, id, {
        ao_concluir: () => {
          const prox = ctx.ordem[pos + 1];
          go(prox ? `#/aprender/${prox}` : '#/');
        },
      }),
  };
}

export function revisar(ctx, go) {
  if (!ctx.sessao) ctx.sessao = createSession(ctx.data.items, today());
  const id = ctx.sessao.next();
  if (!id) {
    ctx.sessao = null;
    return {
      html: `<img class="topo baixo" src="assets/perfil.svg" alt=""><div class="conteudo vazio"><h1>Tudo em dia</h1><p class="suave">Nenhum item para rever agora. Os que você errar voltam aqui.</p></div><div class="acoes"><div><a class="botao principal" href="#/">Voltar ao início</a></div></div>`,
      aba: 'revisar',
    };
  }
  const item = ctx.itens.get(id);
  const p = progressOf(ctx.data, id);
  return {
    html: telaPratica(item, `Revisão · errou ${p.errors}×`, true),
    aba: 'revisar',
    depois: (el) =>
      praticar(ctx, el, id, {
        ao_concluir: () => {
          const novo = progressOf(ctx.data, id);
          ctx.sessao.mark(id, novo.box > p.box || novo.mastered);
          go('#/revisar', true);
        },
        pular: () => {
          ctx.sessao.mark(id, true);
          ctx.data.items[id] = { ...progressOf(ctx.data, id), due: today() + 1 };
          save(ctx.data);
          go('#/revisar', true);
        },
      }),
  };
}

export function conversas(ctx) {
  const lista = ctx.conteudo.situacoes
    .map((s) => {
      const livre = situationAvailable(s, ctx.data.items);
      const aprendidos = new Set(learnedIds(ctx.data.items));
      const faltam = s.itens.filter((i) => !aprendidos.has(i));
      const chips = s.itens
        .map((i) => `<span class="chip ${aprendidos.has(i) ? '' : 'falta'}">${esc(ctx.itens.get(i).fr)}</span>`)
        .join('');
      return livre
        ? `<a class="card" href="#/situacao/${s.id}"><div class="rotulo">Situação</div><b style="font-size:20px">${esc(s.nome)}</b><div class="chips">${chips}</div></a>`
        : `<div class="card trava"><div class="rotulo">Faltam ${faltam.length} ite${faltam.length === 1 ? 'm' : 'ns'}</div><b style="font-size:20px">${esc(s.nome)}</b><div class="chips">${chips}</div></div>`;
    })
    .join('');
  return {
    html: `<img class="topo baixo" src="assets/conversas.svg" alt=""><div class="conteudo"><h1>Conversas</h1><p class="suave">Cada situação usa só o que você já aprendeu.</p>${lista}</div>`,
    aba: 'conversas',
  };
}

export function situacao(ctx, id, go) {
  const s = ctx.conteudo.situacoes.find((x) => x.id === id);
  if (!s || !situationAvailable(s, ctx.data.items)) {
    return { html: `<div class="conteudo vazio"><h1>Ainda não</h1><p class="suave">Aprenda os itens desta situação primeiro.</p></div><div class="acoes"><div><a class="botao principal" href="#/conversas">Voltar</a></div></div>`, aba: 'conversas' };
  }
  const nomes = { garcom: 'Garçom', voce: 'Você', recepcao: 'Recepção', farmaceutica: 'Farmacêutica', guiche: 'Guichê' };
  const nomeDe = (q) => nomes[q] ?? q.charAt(0).toUpperCase() + q.slice(1);
  const baloes = s.falas
    .map(
      (f, n) =>
        `<div class="balao ${f.quem === 'voce' ? 'voce' : 'outro'}" data-n="${n}"><small>${esc(nomeDe(f.quem))}</small><b>${esc(f.fr)}</b><div class="pt">${esc(f.pt)}</div></div>`
    )
    .join('');
  return {
    html: `<div class="conteudo" style="padding-top:26px"><div class="rotulo">Situação</div><h1>${esc(s.nome)}</h1><div id="cena">${baloes}</div><div id="resultado"></div></div><div class="acoes"><div id="botoes"></div></div>`,
    aba: 'conversas',
    depois: (el) => {
      let n = 0;
      const cena = el.querySelector('#cena');
      const area = el.querySelector('#resultado');
      const botoes = el.querySelector('#botoes');
      const baloesEl = [...cena.children];
      baloesEl.forEach((b, i) => (b.hidden = i > 0));
      const passo = () => {
        area.innerHTML = '';
        const fala = s.falas[n];
        baloesEl.forEach((b, i) => (b.hidden = i > n));
        if (!fala) {
          botoes.innerHTML = `<a class="botao principal" href="#/conversas">Concluir</a>`;
          return;
        }
        if (fala.quem !== 'voce') {
          botoes.innerHTML = `<div class="par"><button id="ouvir-outro" class="secundario">Ouvir</button><button id="seguir" class="principal">Continuar</button></div>`;
          botoes.querySelector('#ouvir-outro').onclick = () => ouvir(fala.fr);
          botoes.querySelector('#seguir').onclick = () => {
            n++;
            passo();
          };
          ouvir(fala.fr);
          return;
        }
        botoes.innerHTML = `<div class="par"><button id="ouvir-eu" class="secundario">Ouvir</button><button id="falar" class="principal">Falar</button></div><button id="pular" class="discreto">Pular esta fala</button>`;
        botoes.querySelector('#ouvir-eu').onclick = () => ouvir(fala.fr);
        botoes.querySelector('#pular').onclick = () => {
          n++;
          passo();
        };
        botoes.querySelector('#falar').onclick = async () => {
          if (!falaDisponivel()) {
            area.innerHTML = `<div class="resultado quase">Este navegador não reconhece fala. Diga em voz alta e toque em pular.</div>`;
            return;
          }
          area.innerHTML = `<div class="ouvindo"><i></i>Ouvindo…</div>`;
          const r = await falar(fala.fr);
          if (r.erro) {
            area.innerHTML = `<div class="resultado quase">Não consegui ouvir (${esc(r.erro)}). Tente de novo.</div>`;
            return;
          }
          const titulos = { acerto: 'Muito bem', quase: 'Quase', erro: 'Ainda não' };
          area.innerHTML = `<div class="resultado ${r.verdict}"><b>${titulos[r.verdict]} · ${Math.round(r.score * 100)}%</b>O app entendeu “${esc(r.heard)}”.</div>`;
          botoes.innerHTML = `<div class="par"><button id="de-novo">Tentar de novo</button><button id="seguir" class="principal">Continuar</button></div>`;
          botoes.querySelector('#de-novo').onclick = passo;
          botoes.querySelector('#seguir').onclick = () => {
            n++;
            passo();
          };
        };
      };
      passo();
    },
  };
}

export function perfil(ctx, apagar) {
  const total = ctx.ordem.length;
  const vistos = learnedIds(ctx.data.items).length;
  const erros = Object.values(ctx.data.items).reduce((s, p) => s + p.errors, 0);
  return {
    html: `<img class="topo baixo" src="assets/perfil.svg" alt=""><div class="conteudo"><h1>Perfil</h1>
      <div class="card"><div class="linha"><span>Itens vistos</span><b>${vistos} de ${total}</b></div></div>
      <div class="card"><div class="linha"><span>Itens dominados</span><b>${dominados(ctx)}</b></div></div>
      <div class="card"><div class="linha"><span>Erros acumulados</span><b>${erros}</b></div></div>
      <button id="apagar" class="discreto" style="margin-top:14px;width:100%">Apagar meu progresso neste aparelho</button></div>`,
    aba: 'perfil',
    depois: (el) => (el.querySelector('#apagar').onclick = apagar),
  };
}
