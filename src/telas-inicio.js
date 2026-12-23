import { dueItems, situationAvailable } from './review.js';
import { entrarComGoogle } from './conta.js';
import { ouvir, falar, falaDisponivel } from './fala.js';
import { exportar, importar, normalizar, progressOf, save, today } from './store.js';
import { ICONE, crop, esc, vaso } from './ui.js';
import { LOJAS, cartaoSituacao, estadoSituacao, loja, lojaRegar } from './lojas.js';

export function flores(ctx) {
  return ctx.ordem.filter((id) => progressOf(ctx.data, id).box >= 1).length;
}

function proximoNovo(ctx) {
  return ctx.ordem.find((id) => progressOf(ctx.data, id).seen === 0) ?? null;
}

function textoInstalar() {
  return 'No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início. No Chrome: menu ⋮ e Instalar app.';
}

export async function instalar(area) {
  const evento = globalThis.__instalarEvento;
  if (evento) {
    evento.prompt();
    await evento.userChoice;
    globalThis.__instalarEvento = null;
    return;
  }
  area.innerHTML = `<div class="aviso">${textoInstalar()}</div>`;
}

export function landing(ctx) {
  return {
    sem_abas: true,
    html: `<div class="landing">
      <div class="hero-l">
        <div class="l-top"><span class="marca">Rue des Mots</span><a href="#/entrar">Entrar</a></div>
        <h1>Aprenda francês falando.</h1>
        <p>Cada palavra que você diz vira flor.</p>
        <div class="hero-arte">
          <img src="assets/hero.svg" alt="">
          <span class="fl" style="left:16%;top:28%;font-size:14px">merci</span>
          <span class="fl" style="left:69%;top:37.5%;font-size:20px">bonjour</span>
          <span class="fl" style="left:85%;top:68%;font-size:13px">salut</span>
        </div>
      </div>
      <div class="demo">
        <div style="text-align:center;margin:-8px 0 14px"><a class="selo-teste" style="position:static;display:inline-block;transform:none;background:#fff6df;border:2px solid #4b2b1c;border-radius:8px;padding:3px 14px;font-weight:800;font-size:15px;color:#4c2a5c;text-decoration:none" href="#/objetivo">Teste agora, sem criar conta</a></div>
        <div class="palavra">bonjour</div>
        <div class="linha"><div><div class="trad" style="font-size:18px;font-weight:700;font-family:Nunito">Bom dia · Olá</div></div><div class="ipa">/bɔ̃.ʒuʁ/</div></div>
        <div class="botoes-linha" style="display:flex;gap:10px;margin:16px 0">
          <button id="d-ouvir" class="secundario">${ICONE.som}Ouvir</button>
          <button id="d-devagar" class="toggle" aria-pressed="false"><i></i>Devagar 0,7×</button>
        </div>
        <button id="d-falar" class="principal com-icone" style="width:100%"><span class="mic">${ICONE.mic}</span><span class="dois"><b>Falar</b><small>toque e diga bonjour</small></span></button>
        <div id="d-res"></div>
      </div>
      <div class="sem-flor">
        <h2>Da semente à flor</h2>
        <img src="assets/sementes.svg" alt="" style="display:none">
        <img src="assets/fases-cel.svg" alt="">
        <div class="passos"><div><b>1. Ouça</b>Uma palavra por vez</div><div><b>2. Fale</b>Errou? Ela volta amanhã</div><div><b>3. Use</b>No café, na padaria, na rua</div></div>
      </div>
      <div class="guarde">
        <h2>Guarde seu jardim</h2>
        <p>Entre e continue de onde parou, no celular ou no computador.</p>
        <a class="botao btn-google" href="#/entrar">${ICONE.google}Entrar com Google</a>
        <button id="l-instalar" class="link-sub" style="margin-top:12px">Instalar no celular</button>
        <div id="l-aviso"></div>
      </div>
    </div>`,
    depois: (el) => {
      el.querySelector('#d-ouvir').onclick = () => ouvir('bonjour', { devagar: el.querySelector('#d-devagar').getAttribute('aria-pressed') === 'true' });
      const t = el.querySelector('#d-devagar');
      t.onclick = () => t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
      el.querySelector('#l-instalar').onclick = () => instalar(el.querySelector('#l-aviso'));
      el.querySelector('#d-falar').onclick = async () => {
        const res = el.querySelector('#d-res');
        if (!falaDisponivel()) {
          res.innerHTML = '<div class="resultado quase">Este navegador não reconhece fala. Experimente no Chrome ou no Safari.</div>';
          return;
        }
        res.innerHTML = '<div class="ouvindo"><i></i>Ouvindo…</div>';
        const r = await falar('bonjour');
        if (r.erro) {
          res.innerHTML = '<div class="resultado quase">Não consegui ouvir. Libere o microfone e tente de novo.</div>';
          return;
        }
        const t2 = { acerto: 'Muito bem', quase: 'Quase', erro: 'Ainda não' };
        res.innerHTML = `<div class="resultado ${r.verdict}"><b>${t2[r.verdict]} · ${Math.round(r.score * 100)}%</b>O app entendeu “${esc(r.heard)}”.</div>`;
      };
    },
  };
}

export function entrar(ctx, go) {
  return {
    sem_abas: true,
    html: `<div class="entrar">
      <div class="entrar-topo">
        <a class="voltar" href="#/bem-vindo">${ICONE.voltar}</a>
        <h1>Um jardim só, em todo lugar</h1>
        <div style="position:relative;margin-top:-6px"><img src="assets/entrar.svg" alt=""><span class="selo-entrar">Plantou num, floresce no outro</span></div>
      </div>
      <ul class="checks">
        <li><i>${ICONE.check}</i>Suas flores ficam guardadas</li>
        <li><i>${ICONE.check}</i>O que você errou volta para regar</li>
      </ul>
      <div style="padding:0 20px;display:flex;flex-direction:column;gap:10px">
        <button id="e-google" class="principal com-icone" style="flex-direction:row;justify-content:center;gap:12px"><span class="mic" style="width:40px;height:40px">${ICONE.google}</span><b>Entrar com Google</b></button>
        <div id="e-aviso"></div>
        <button id="e-agora" class="link-sub">Agora não, só testar uma lição</button>
      </div>
    </div>`,
    depois: (el) => {
      el.querySelector('#e-google').onclick = async () => {
        const r = await entrarComGoogle();
        if (r.erro) {
          el.querySelector('#e-aviso').innerHTML =
            '<div class="aviso">O login com Google ainda não está ligado neste app. Por enquanto, seu progresso fica salvo só neste aparelho.</div>';
        }
      };
      el.querySelector('#e-agora').onclick = () => go(ctx.data.perfil.visto ? '#/' : '#/objetivo');
    },
  };
}

const OBJETIVOS = [
  { id: 'viagem', nome: 'Viagem', desc: 'Pedir comida e achar o caminho', icone: '<svg viewBox="0 0 56 56"><rect x="8" y="16" width="40" height="30" rx="5" fill="#a8574a" stroke="#4b2b1c" stroke-width="2.4"/><path d="M20 16v-4h16v4M16 16v30M40 16v30" stroke="#4b2b1c" stroke-width="2.4" fill="none"/><circle cx="28" cy="30" r="6" fill="#fff6df" stroke="#4b2b1c" stroke-width="2"/></svg>' },
  { id: 'trabalho', nome: 'Trabalho', desc: 'Falar com colegas', icone: '<svg viewBox="0 0 56 56"><rect x="7" y="20" width="42" height="26" rx="5" fill="#2f8f86" stroke="#1f5f58" stroke-width="2.4"/><path d="M21 20v-5h14v5" stroke="#1f5f58" stroke-width="2.4" fill="none"/><rect x="24" y="29" width="8" height="7" rx="1.5" fill="#f6c65b" stroke="#1f5f58" stroke-width="2"/></svg>' },
  { id: 'prazer', nome: 'Por prazer', desc: 'No seu ritmo, sem pressa', icone: '<svg viewBox="0 0 56 56"><path d="M8 14c8-3 14-2 20 3 6-5 12-6 20-3v28c-8-3-14-2-20 3-6-5-12-6-20-3z" fill="#fffdf9" stroke="#5b2a66" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 17v28M14 21c5-1 8 0 11 2M14 28c5-1 8 0 11 2M42 21c-5-1-8 0-11 2M42 28c-5-1-8 0-11 2" stroke="#5b2a66" stroke-width="2" fill="none"/></svg>' },
];

export function objetivo(ctx, go) {
  const atual = ctx.data.perfil.objetivo ?? 'viagem';
  const tickets = OBJETIVOS.map(
    (o, i) =>
      `<button class="ingresso i${i}" data-id="${o.id}" aria-pressed="${o.id === atual}"><span class="ico">${o.icone}</span><b>${o.nome}</b><span>${o.desc}</span><span class="ok">${ICONE.check}</span></button>`
  ).join('');
  return {
    sem_abas: true,
    acao: true,
    html: `<div class="objetivo">
      <div class="obj-topo">
        <div class="linha"><a href="#/bem-vindo" style="display:flex">${ICONE.voltar.replace('<svg', '<svg style="width:24px;height:24px;stroke:#fff6ea;fill:none;stroke-width:2.6;stroke-linecap:round"')}</a><a href="#/" id="o-pular">Pular</a></div>
        <div class="passos"><span>1 de 3</span><i class="atual"></i><i></i><i></i></div>
        <h1>O que você quer plantar primeiro?</h1>
        <p>Dá para trocar depois.</p>
        <div style="height:24px"></div>
      </div>
      <div class="ingressos">${tickets}</div>
      <div class="balcao"></div>
      <p class="primeira">Sua primeira palavra: bonjour</p>
    </div>
    <div class="acoes"><div><button id="o-plantar" class="principal"><b id="o-rot">Plantar ${OBJETIVOS.find((o) => o.id === atual).nome}</b></button></div></div>`,
    depois: (el) => {
      let escolhido = atual;
      el.querySelectorAll('.ingresso').forEach((b) => {
        b.onclick = () => {
          escolhido = b.dataset.id;
          el.querySelectorAll('.ingresso').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          el.querySelector('#o-rot').textContent = `Plantar ${OBJETIVOS.find((o) => o.id === escolhido).nome}`;
        };
      });
      const concluir = (obj) => {
        ctx.data.perfil.objetivo = obj;
        ctx.data.perfil.visto = true;
        save(ctx.data);
      };
      el.querySelector('#o-plantar').onclick = () => {
        concluir(escolhido);
        go('#/');
      };
      el.querySelector('#o-pular').onclick = () => concluir(ctx.data.perfil.objetivo);
    },
  };
}

export function inicio(ctx) {
  const total = ctx.ordem.length;
  const pend = dueItems(ctx.data.items, today()).length;
  const novo = proximoNovo(ctx);
  const grupo = novo ? ctx.conteudo.grupos.find((g) => g.id === ctx.itens.get(novo).grupo) : null;
  const dentro = novo ? grupo.itens.findIndex((i) => i.id === novo) + 1 : 0;
  const hoje = ctx.data.dias[today()] ?? 0;
  const porId = new Map(ctx.conteudo.situacoes.map((s) => [s.id, s]));
  const ruas = ['na-padaria', 'no-cafe', 'na-estacao']
    .map((id) => porId.get(id))
    .filter(Boolean)
    .map((s) => loja(ctx, s, true))
    .join('');
  const palavraCta = novo ? ctx.itens.get(novo).fr : null;
  const cta = novo
    ? `<a class="cta-card" href="#/aprender/${novo}"><span class="vaso">${vaso()}<span><small>sua palavra</small><b>${esc(palavraCta)}</b></span></span><span class="txt"><b>Continuar</b><span>${esc(grupo.nome)} · ${dentro} de ${grupo.itens.length}</span></span>${ICONE.seta}</a>`
    : `<a class="cta-card" href="#/regar"><span class="txt" style="padding-left:12px"><b>Regar as mudas</b><span>${pend} com sede</span></span>${ICONE.seta}</a>`;
  const offline = navigator.onLine === false;
  return {
    acao: true,
    html: `
    <div class="escuro-topo so-cel" style="height:262px;position:absolute;left:0;right:0;top:0;z-index:0;max-width:520px;margin:0 auto"></div>
    <div style="position:relative;z-index:1">
      <div style="padding:18px 20px 0" class="so-cel"><span class="rotulo-ouro">Bom dia!</span><h1 class="titulo-topo">Cada palavra vira flor.</h1></div>
      ${offline ? `<div class="conteudo" style="padding-bottom:0"><div class="aviso offline"><img src="assets/sem-internet.svg" alt="" style="display:block;width:100%;border-radius:12px;margin-bottom:8px">Sem internet. Dá para continuar estudando: o progresso fica salvo neste aparelho.</div></div>` : ''}
      <div class="so-pc">${crop('assets/pc-inicio.svg', 0, 100, 1440, 420, 'topo-pc')}</div>
      <div class="conteudo larga" style="padding-top:${offline ? '0' : '16px'}">
        <div class="moldura so-cel" style="margin-top:0">
          <img src="assets/inicio.svg" alt="">
          <div class="selo-ouro"><b>Rue des Mots</b><span>${flores(ctx)} de ${total} flores</span></div>
          <div class="meta">Meta de hoje <b>${Math.min(hoje, 8)} de 8 flores</b></div>
        </div>
        <div class="secao"><h2>Hoje na rua</h2><a href="#/conversas">Ver todas</a></div>
        <div class="lojas">${lojaRegar(pend)}${ruas}</div>
      </div>
    </div>
    <div class="acoes"><div>${cta}</div></div>`,
  };
}

export function conversas(ctx) {
  const porId = new Map(ctx.conteudo.situacoes.map((s) => [s.id, s]));
  const ordem = Object.keys(LOJAS);
  const render = (filtro) => {
    const passa = (s) => {
      const { livre, feita } = estadoSituacao(ctx, s);
      if (filtro === 'abertas') return livre && !feita;
      if (filtro === 'feitas') return feita;
      return true;
    };
    const tiles = ordem.map((id) => porId.get(id)).filter((s) => s && passa(s)).map((s) => loja(ctx, s)).join('');
    const outras = ctx.conteudo.situacoes.filter((s) => !LOJAS[s.id] && passa(s)).map((s) => cartaoSituacao(ctx, s)).join('');
    return `<div class="lojas">${tiles}${outras}</div>${filtro === 'todas' ? '<p class="nota-rodape">Cada conversa só abre quando você já sabe as palavras dela.</p>' : ''}`;
  };
  return {
    html: `<div class="cabeca" style="height:188px"><div class="in"><img class="art" src="assets/conversas.svg" alt=""><div style="position:relative;padding:20px"><span class="rotulo-ouro">Conversas</span><h1 class="titulo-topo">Aonde vamos?</h1></div></div></div>
      <div class="conteudo larga" style="padding-top:0">
        <div class="filtros" id="filtros"><button aria-pressed="true" data-f="todas">Todas</button><button aria-pressed="false" data-f="abertas">Abertas</button><button aria-pressed="false" data-f="feitas">Feitas</button></div>
        <div id="lista">${render('todas')}</div>
      </div>`,
    depois: (el) => {
      el.querySelectorAll('#filtros button').forEach((b) => {
        b.onclick = () => {
          el.querySelectorAll('#filtros button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          el.querySelector('#lista').innerHTML = render(b.dataset.f);
        };
      });
    },
  };
}

export function jardim(ctx) {
  const total = ctx.ordem.length;
  const cores = ['c0', 'c1', 'c2'];
  const canteiros = ctx.conteudo.grupos
    .map((g, n) => {
      const ok = g.itens.filter((i) => progressOf(ctx.data, i.id).box >= 1).length;
      const pct = Math.round((100 * ok) / g.itens.length);
      return `<a class="canteiro ${cores[n % 3]}" href="#/aprender/${g.itens[0].id}" title="${esc(g.nome)}"><i style="height:${pct}%"></i><span>${ok}/${g.itens.length}</span></a>`;
    })
    .join('');
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const t = today();
  const sete = Array.from({ length: 7 }, (_, k) => t - 6 + k);
  const nomeDia = (d) => dias[new Date(d * 86400000 + 12 * 3600000).getUTCDay()];
  const totalSemana = sete.reduce((s, d) => s + (ctx.data.dias[d] ?? 0), 0);
  const pend = dueItems(ctx.data.items, today()).length;
  const barras = sete
    .map((d, k) => {
      const n = ctx.data.dias[d] ?? 0;
      const x = 6 + k * 14.7;
      return `<b class="nv" style="left:${x}%;top:${n ? 12 : 22}px;${n ? '' : 'display:none'}">${n}</b>`;
    })
    .join('');
  const rotulos = sete.map((d) => `<span>${d === t ? 'hoje' : nomeDia(d)}</span>`).join('');
  return {
    html: `<div class="jardim-topo"><div class="in" style="position:relative"><img src="assets/jardim.svg" alt="" style="height:160px;object-fit:cover;object-position:top;width:100%">
          <a href="#/perfil" style="position:absolute;left:14px;top:16px;display:flex;align-items:center;gap:8px;color:#fff6ea;text-decoration:none;font-weight:800;font-size:18px">${ICONE.voltar.replace('<svg', '<svg style="width:22px;height:22px;stroke:#fff6ea;fill:none;stroke-width:2.6;stroke-linecap:round"')}Seu jardim</a>
          <div style="position:absolute;left:16px;top:56px"><span class="num">${flores(ctx)}</span><span class="de">de ${total}</span></div>
        </div></div>
      <div class="verde"><div class="canteiros">${canteiros}</div></div>
      <div class="conteudo" style="padding-top:12px">
        <p class="suave" style="font-weight:600;margin:0 0 16px">Cada flor é uma palavra que você já fala.</p>
        <div class="linha-btn" style="align-items:baseline;justify-content:space-between"><h2 style="font-size:24px">Últimos 7 dias</h2><b style="color:var(--verde-escuro)">${totalSemana} falas certas</b></div>
        <div class="semana"><img src="assets/semana.svg" alt="" style="width:100%">${barras}<div class="dias">${rotulos}</div></div>
        <a class="cartao-link" href="#/regar" style="margin-top:18px">
          <span style="font-size:40px;line-height:1">🪴</span>
          <span><b>${pend} muda${pend === 1 ? '' : 's'} com sede</b><small>${pend ? `Regar leva uns ${Math.max(1, Math.ceil(pend * 0.8))} minutos` : 'Nada para regar agora'}</small></span>${ICONE.seta}</a>
      </div>`,
    aba: 'perfil',
  };
}

export function perfil(ctx, { go, rerender }) {
  const v = ctx.data.perfil.velocidade;
  const seg = (valor, rot) => `<button data-v="${valor}" aria-pressed="${v === valor}">${rot}</button>`;
  return {
    html: `<div class="cabeca" style="height:200px"><div class="in"><img class="art" src="assets/perfil.svg" alt=""><div style="position:relative;padding:20px"><span class="rotulo-ouro">Perfil</span><h1 class="titulo-topo" style="font-size:32px;line-height:38px">Tudo do<br>seu jeito</h1></div></div></div>
      <div class="conteudo" style="padding-top:16px">
        <a class="cartao-link ouro" href="#/jardim"><span style="font-size:36px">🌷</span><span><b>Seu jardim</b><small>${flores(ctx)} de ${ctx.ordem.length} flores</small></span>${ICONE.seta}</a>
        <h2 class="h-sec">Como você estuda</h2>
        <div class="rotulo-peq">Velocidade do áudio</div>
        <div class="segmentos" id="vel">${seg(0.7, '0,7×')}${seg(1, '1×')}${seg(1.25, '1,25×')}</div>
        <div class="guardado">
          <div class="t"><i>${ICONE.check}</i>Jardim guardado neste aparelho</div>
          <small>${ctx.data.perfil.entrou ? 'Conta Google' : 'Sem conta ainda · o backup é por arquivo'}</small>
          <div class="linha-btn"><button id="p-guardar" class="secundario">Guardar agora</button><button id="p-restaurar" class="secundario">Restaurar</button></div>
          <input id="p-arquivo" type="file" accept="application/json,.json" hidden>
          <div id="p-aviso"></div>
        </div>
        <div class="links-fim"><button id="p-instalar">Instalar no celular</button><a href="#/entrar">Entrar com conta</a><button id="p-apagar" class="sair">Apagar progresso</button></div>
        <div id="p-instalar-aviso"></div>
      </div>`,
    depois: (el) => {
      el.querySelectorAll('#vel button').forEach((b) => {
        b.onclick = () => {
          ctx.data.perfil.velocidade = Number(b.dataset.v);
          save(ctx.data);
          el.querySelectorAll('#vel button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        };
      });
      el.querySelector('#p-instalar').onclick = () => instalar(el.querySelector('#p-instalar-aviso'));
      el.querySelector('#p-guardar').onclick = () => {
        const blob = new Blob([exportar(ctx.data)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `pepin-jardim-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
        el.querySelector('#p-aviso').innerHTML = '<div class="aviso" style="background:#fff">Arquivo baixado. Guarde-o num lugar seguro.</div>';
      };
      const arquivo = el.querySelector('#p-arquivo');
      el.querySelector('#p-restaurar').onclick = () => arquivo.click();
      arquivo.onchange = async () => {
        try {
          const novo = importar(await arquivo.files[0].text());
          ctx.data = novo;
          save(novo);
          rerender();
        } catch {
          el.querySelector('#p-aviso').innerHTML = '<div class="aviso" style="background:#f8dcd5">Esse arquivo não parece ser um backup do Pepin.</div>';
        }
      };
      el.querySelector('#p-apagar').onclick = () => {
        if (confirm('Apagar todo o progresso deste aparelho?')) {
          ctx.data = normalizar(null);
          save(ctx.data);
          ctx.sessao = null;
          go('#/bem-vindo', true);
        }
      };
    },
  };
}
