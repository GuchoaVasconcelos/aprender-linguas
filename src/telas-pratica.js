import { answer, createSession, dueItems, situationAvailable } from './review.js';
import { falaDisponivel, falar, ouvir } from './fala.js';
import { progressOf, save, today } from './store.js';
import { ICONE, crop, esc, pilulas, respelada } from './ui.js';

const TITULOS = { acerto: 'Muito bem', quase: 'Quase', erro: 'Ainda não' };

function registrar(ctx, id, acertou, ouvido) {
  const novo = answer(progressOf(ctx.data, id), acertou, today());
  ctx.data.items[id] = ouvido ? { ...novo, ouvido } : novo;
  if (acertou) ctx.data.dias[today()] = (ctx.data.dias[today()] ?? 0) + 1;
  save(ctx.data);
}

function opcoesAudio(ctx, devagar) {
  return { devagar, velocidade: ctx.data.perfil.velocidade };
}

function resultadoHtml(r) {
  return `<div class="resultado ${r.verdict}"><b>${TITULOS[r.verdict]} · ${Math.round(r.score * 100)}%</b>O app entendeu “${esc(r.heard)}”.</div>`;
}

function botaoFalar(frase) {
  return `<button id="falar" class="principal com-icone"><span class="mic">${ICONE.mic}</span><span class="dois"><b>Falar</b><small>toque e diga ${esc(frase)}</small></span></button>`;
}

function praticar(ctx, root, item, { ao_concluir, pular, textoPular }) {
  let registrado = false;
  let devagar = false;
  const area = root.querySelector('#resultado');
  const botoes = root.querySelector('#botoes');
  const tog = root.querySelector('#devagar');
  tog.onclick = () => {
    devagar = !devagar;
    tog.setAttribute('aria-pressed', String(devagar));
  };
  root.querySelector('#ouvir').onclick = () => ouvir(item.fr, opcoesAudio(ctx, devagar));

  const inicial = () => {
    botoes.innerHTML = `${botaoFalar(item.fr)}${pular ? `<button id="pular" class="secundario" style="flex:none;flex-direction:column;gap:2px;font-size:15px">${ICONE.pular}${textoPular ?? 'Pular'}</button>` : ''}`;
    botoes.querySelector('#falar').onclick = ouvirFala;
    const p = botoes.querySelector('#pular');
    if (p) p.onclick = pular;
  };
  const manual = () => {
    botoes.innerHTML = `<button id="errei" class="secundario">Errei</button><button id="acertei" class="principal" style="flex-direction:row"><b>Acertei</b></button>`;
    const fim = (ok) => {
      if (!registrado) registrar(ctx, item.id, ok, null);
      registrado = true;
      ao_concluir();
    };
    botoes.querySelector('#errei').onclick = () => fim(false);
    botoes.querySelector('#acertei').onclick = () => fim(true);
  };
  const aposResultado = () => {
    botoes.innerHTML = `<button id="de-novo" class="secundario">Tentar de novo</button><button id="seguir" class="principal" style="flex-direction:row"><b>Continuar</b></button>`;
    botoes.querySelector('#de-novo').onclick = ouvirFala;
    botoes.querySelector('#seguir').onclick = ao_concluir;
  };
  async function ouvirFala() {
    if (!falaDisponivel()) {
      area.innerHTML = '<div class="resultado quase">Este navegador não reconhece fala. Diga em voz alta e marque abaixo.</div>';
      manual();
      return;
    }
    area.innerHTML = '<img class="cena" src="assets/gravando.svg" alt=""><div class="ouvindo"><i></i>Ouvindo…</div>';
    botoes.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const r = await falar(item.fr);
    if (r.erro) {
      const negado = r.erro === 'not-allowed' || r.erro === 'service-not-allowed';
      area.innerHTML = `${negado ? '<img class="cena" src="assets/sem-microfone.svg" alt="">' : ''}<div class="resultado quase">${negado ? 'Sem acesso ao microfone. Libere nas configurações do navegador ou marque você mesmo.' : 'Não ouvi nada. Tente de novo ou marque você mesmo.'}</div>`;
      if (negado) manual();
      else inicial();
      return;
    }
    if (!registrado) {
      registrar(ctx, item.id, r.verdict === 'acerto', r.heard);
      registrado = true;
    }
    area.innerHTML = resultadoHtml(r);
    aposResultado();
  }
  inicial();
}

function telaPratica({ item, rotulo, nomeTopo, voltar, pil, conta, pcSrc, caixa }) {
  return `
    <div class="barra-topo so-cel"><a class="voltar" href="${voltar}">${ICONE.voltar}</a><span class="nome">${esc(nomeTopo)}</span>${pil}<span class="conta">${conta}</span></div>
    <div class="so-pc">${crop(pcSrc, 0, 300, 1440, 460, 'topo-pc')}</div>
    <div class="pratica">
      <img class="fundo so-cel" src="assets/aprender.svg" alt="">
      <div class="corpo">
        <div class="cartao-palavra">
          <div class="nova-lbl">${ICONE.semente}${rotulo}</div>
          <div class="palavra">${esc(item.fr)}</div>
          <div class="resp">${respelada(item.res)}</div>
          <div class="ipa">/${esc(item.ipa)}/</div>
          <div class="hr"></div>
          <div class="trad">${esc(item.pt)}</div>
          <div class="botoes-linha"><button id="ouvir" class="secundario">${ICONE.som}Ouvir</button><button id="devagar" class="toggle" aria-pressed="false"><i></i>Devagar 0,7×</button></div>
        </div>
        <div class="dica-pepin"><span class="pepin-cara" aria-hidden="true">P</span><p><b>Dica do Pepin</b>${esc(item.dica)}</p></div>
        <div id="resultado"></div>
      </div>
      ${caixa ? `<span class="selo-cena so-cel" style="position:absolute;left:50%;bottom:122px;transform:translateX(-50%)">${caixa}</span>` : ''}
    </div>
    <div class="acoes"><div><div class="linha-btn" id="botoes"></div></div></div>`;
}

export function aprender(ctx, id, go) {
  const item = ctx.itens.get(id);
  if (!item) return { html: '<div class="vazio"><h1>Item não encontrado</h1></div>', aba: 'inicio', sem_abas: true };
  const pos = ctx.ordem.indexOf(id);
  const grupo = ctx.conteudo.grupos.find((g) => g.id === item.grupo);
  const dentro = grupo.itens.findIndex((i) => i.id === id);
  const feitos = grupo.itens.filter((i) => progressOf(ctx.data, i.id).seen > 0).length;
  const novo = progressOf(ctx.data, id).seen === 0;
  return {
    sem_abas: true,
    acao: true,
    html: telaPratica({
      item,
      rotulo: novo ? `Palavra nova · semente ${dentro + 1}` : `Palavra de ${esc(grupo.nome)}`,
      nomeTopo: grupo.nome,
      voltar: '#/',
      pil: pilulas(grupo.itens.length, feitos, dentro),
      conta: `${dentro + 1} de ${grupo.itens.length}`,
      pcSrc: 'assets/pc-aprender.svg',
      caixa: 'Esta flor abre quando você falar',
    }),
    depois: (el) =>
      praticar(ctx, el, item, {
        ao_concluir: () => {
          const prox = ctx.ordem[pos + 1];
          go(prox ? `#/aprender/${prox}` : '#/');
        },
        pular: () => {
          const prox = ctx.ordem[pos + 1];
          go(prox ? `#/aprender/${prox}` : '#/');
        },
        textoPular: 'Pular',
      }),
  };
}

function sessaoRegar(ctx, go) {
  if (!ctx.sessao) ctx.sessao = createSession(ctx.data.items, today());
  const id = ctx.sessao.next();
  if (!id) {
    ctx.sessao = null;
    return {
      sem_abas: true,
      aba: 'regar',
      html: `<div class="nada"><img src="assets/nada.svg" alt=""></div><div class="vazio"><h1>Tudo regado</h1><p class="suave" style="font-weight:600">As mudas que você errar voltam aqui.</p></div><div class="acoes"><div><a class="botao principal" href="#/"><b>Voltar ao início</b></a></div></div>`,
    };
  }
  const item = ctx.itens.get(id);
  const p = progressOf(ctx.data, id);
  const restantes = ctx.sessao.queue.length + 1;
  return {
    sem_abas: true,
    acao: true,
    html: telaPratica({
      item,
      rotulo: `Muda com sede · errou ${p.errors}×`,
      nomeTopo: 'Regar as mudas',
      voltar: '#/regar',
      pil: '',
      conta: `faltam ${restantes}`,
      pcSrc: 'assets/pc-aprender.svg',
      caixa: 'Acerte para ela se levantar',
    }),
    depois: (el) =>
      praticar(ctx, el, item, {
        ao_concluir: () => {
          const novo = progressOf(ctx.data, id);
          ctx.sessao.mark(id, novo.box > p.box || novo.mastered);
          go('#/regar/sessao', true);
        },
        pular: () => {
          ctx.sessao.mark(id, true);
          ctx.data.items[id] = { ...progressOf(ctx.data, id), due: today() + 1 };
          save(ctx.data);
          go('#/regar/sessao', true);
        },
        textoPular: 'Hoje não',
      }),
  };
}

export function regar(ctx, sub, go) {
  if (sub === 'sessao') return sessaoRegar(ctx, go);
  const pend = dueItems(ctx.data.items, today());
  if (!pend.length) {
    return {
      aba: 'regar',
      html: `<div class="nada"><img src="assets/nada.svg" alt=""></div><div class="vazio"><h1>Tudo em dia</h1><p class="suave" style="font-weight:600">Nenhuma muda com sede agora. O que você errar volta aqui.</p></div>`,
    };
  }
  const minutos = Math.max(1, Math.ceil(pend.length * 0.8));
  const lista = pend
    .slice(0, 3)
    .map((id, n) => {
      const it = ctx.itens.get(id);
      const ouvido = progressOf(ctx.data, id).ouvido;
      return `<div class="muda"><span class="n">${n + 1}</span><div class="corpo"><div class="f">${esc(it.fr)}</div><div class="i">${esc(it.ipa)} · ${esc(it.pt)}</div><div class="d">${ouvido ? `Da última vez o app entendeu “${esc(ouvido)}”.` : 'Falta acertar de novo.'}</div></div><button class="mini" data-ouvir="${esc(it.fr)}">${ICONE.som}Ouvir</button></div>`;
    })
    .join('');
  return {
    aba: 'regar',
    html: `<div class="cabeca" style="height:260px"><div class="in" style="padding:18px 20px"><span class="rotulo-ouro" style="letter-spacing:.04em">SESSÃO DE HOJE</span><h1 class="titulo-topo" style="font-size:34px;line-height:38px">${pend.length} muda${pend.length === 1 ? '' : 's'}<br>com sede</h1><p style="max-width:50%;font-weight:600;color:#ece3f5;margin:8px 0 0;position:relative;z-index:1">Errar faz parte. Veja o que faltou em cada uma.</p><img src="assets/revisao-tras.svg" alt="" style="position:absolute;right:0;bottom:0;width:100%;max-width:390px"></div></div>
      <div class="conteudo" style="padding-top:0"><div class="papel" style="margin-top:-30px;background:#f6e8c8"><img class="frente" src="assets/revisao.svg" alt=""><div class="mudas" style="margin-top:-6px">${lista}</div>${pend.length > 3 ? `<p class="suave" style="font-weight:700;margin:6px 0">e mais ${pend.length - 3}…</p>` : ''}<div class="voltam">${ICONE.calendario}Voltam sozinhas amanhã se você errar de novo.</div></div><div style="margin-top:22px;display:flex;flex-direction:column;gap:6px"><a class="botao principal" href="#/regar/sessao"><b>Regar agora</b><small>${pend.length} muda${pend.length === 1 ? '' : 's'} · uns ${minutos} minutos</small></a><a class="link-sub" href="#/" style="text-align:center">Deixar para amanhã</a></div></div>
      `,
    depois: (el) => {
      el.querySelectorAll('[data-ouvir]').forEach((b) => (b.onclick = () => ouvir(b.dataset.ouvir, opcoesAudio(ctx, false))));
    },
  };
}

const NPC = {
  padeira: 'Madame Ourse, padeira',
  garcom: 'Garçom',
  guiche: 'Atendente do guichê',
  passante: 'Passante',
  recepcao: 'Recepção',
  vendedora: 'Vendedora',
  farmaceutica: 'Farmacêutica',
  feirante: 'Feirante',
  amigo: 'Amigo',
  amiga: 'Amiga',
};

export function situacao(ctx, id, go) {
  const s = ctx.conteudo.situacoes.find((x) => x.id === id);
  if (!s || !situationAvailable(s, ctx.data.items)) {
    return {
      sem_abas: true,
      acao: true,
      html: `<div class="vazio" style="padding-top:60px"><h1>Ainda não</h1><p class="suave" style="font-weight:600">Aprenda as palavras desta conversa primeiro.</p></div><div class="acoes"><div><a class="botao principal" href="#/conversas"><b>Voltar</b></a></div></div>`,
    };
  }
  const padaria = s.id === 'na-padaria';
  const cena = padaria ? 'assets/padaria.svg' : 'assets/conversas.svg';
  const total = s.falas.filter((f) => f.quem === 'voce').length;
  return {
    sem_abas: true,
    acao: true,
    html: `<div class="barra-topo so-cel"><a class="voltar" href="#/conversas">${ICONE.voltar}</a><span class="nome">${esc(s.nome)}</span><span class="conta" id="conta"></span></div>
      <div class="duas">${padaria ? '<svg class="lateral" viewBox="0 88 727 812"><image href="assets/pc-situacao.svg" width="1440" height="900"/></svg>' : ''}
      <div class="miolo"><div class="corpo-sit" style="padding:12px 14px 0"><div id="fala-outro"></div></div>
        <div class="tela-cena so-cel"><img src="${cena}" alt="" ${padaria ? '' : 'style="max-height:180px;object-fit:cover;object-position:center top"'}><div id="voce-disse"></div></div>
        <div style="padding:14px 14px 0"><div id="cartao"></div><div id="resultado"></div></div>
      </div></div>
      <div class="acoes"><div><div class="linha-btn" id="botoes"></div></div></div>`,
    depois: (el) => {
      const outroEl = el.querySelector('#fala-outro');
      const cartao = el.querySelector('#cartao');
      const area = el.querySelector('#resultado');
      const botoes = el.querySelector('#botoes');
      const conta = el.querySelector('#conta');
      const disse = el.querySelector('#voce-disse');
      let n = 0;
      let minha = 0;
      let ultimoOutro = null;
      const nomeNpc = (q) => NPC[q] ?? q;
      const mostrarOutro = (f) => {
        outroEl.innerHTML = `<div class="balao-npc"><div style="flex:1"><div class="quem">${esc(nomeNpc(f.quem))}</div><div class="fala">${esc(f.fr)}</div><div class="pt" id="pt-outro" hidden>${esc(f.pt)}</div></div><button class="mini" id="ouvir-npc">${ICONE.som}Ouvir</button><button class="mini" id="trad-npc">${ICONE.traduzir}Traduzir</button></div>`;
        outroEl.querySelector('#ouvir-npc').onclick = () => ouvir(f.fr, opcoesAudio(ctx, false));
        outroEl.querySelector('#trad-npc').onclick = () => {
          const pt = outroEl.querySelector('#pt-outro');
          pt.hidden = !pt.hidden;
        };
      };
      const passo = () => {
        area.innerHTML = '';
        const f = s.falas[n];
        if (!f) {
          ctx.data.sit[s.id] = true;
          save(ctx.data);
          conta.textContent = '';
          disse.innerHTML = '';
          cartao.innerHTML = `<img class="cena" src="assets/festa.svg" alt=""><div class="resultado acerto"><b>Muito bem!</b>Você terminou “${esc(s.nome)}”.</div>`;
          botoes.innerHTML = `<a class="botao principal" href="#/conversas" style="flex-direction:row"><b>Voltar às conversas</b></a>`;
          return;
        }
        conta.textContent = `fala ${Math.min(minha + 1, total)} de ${total}`;
        if (f.quem !== 'voce') {
          ultimoOutro = f;
          mostrarOutro(f);
          disse.innerHTML = '';
          cartao.innerHTML = '';
          botoes.innerHTML = `<button id="seguir" class="principal" style="flex-direction:row"><b>Continuar</b></button>`;
          botoes.querySelector('#seguir').onclick = () => {
            n++;
            passo();
          };
          ouvir(f.fr, opcoesAudio(ctx, false));
          return;
        }
        if (!ultimoOutro) outroEl.innerHTML = '';
        disse.innerHTML = `<div class="vc-disse"><small>Você diz</small><b>${esc(f.fr.split(/[,.!?]/)[0])}</b></div>`;
        cartao.innerHTML = `<div class="papel" style="background:#fbf1d8"><div class="rotulo-peq" style="color:var(--roxo);margin:0 0 6px">Sua vez</div><div class="fraseVoce">${esc(f.fr)}</div><div class="hr"></div><div style="font-weight:600">${esc(f.pt)}</div><div class="botoes-linha" style="display:flex;gap:10px;margin-top:12px"><button id="ouvir-eu" class="secundario">${ICONE.som}Ouvir a frase</button><button id="dev" class="toggle" aria-pressed="false"><i></i>Devagar 0,7×</button></div></div>`;
        let devagar = false;
        const dev = cartao.querySelector('#dev');
        dev.onclick = () => {
          devagar = !devagar;
          dev.setAttribute('aria-pressed', String(devagar));
        };
        cartao.querySelector('#ouvir-eu').onclick = () => ouvir(f.fr, opcoesAudio(ctx, devagar));
        const paraQuem = ultimoOutro ? nomeNpc(ultimoOutro.quem).split(',')[0].replace('Madame ', '') : 'ela';
        botoes.innerHTML = `<button id="falar" class="principal com-icone"><span class="mic">${ICONE.mic}</span><span class="dois"><b>Falar</b><small>tente de novo, com calma</small></span></button><button id="pular" class="secundario" style="flex:none;flex-direction:column;gap:2px;font-size:15px">${ICONE.pular}Pular</button>`;
        botoes.querySelector('#pular').onclick = () => {
          n++;
          minha++;
          passo();
        };
        botoes.querySelector('#falar').onclick = async () => {
          if (!falaDisponivel()) {
            area.innerHTML = '<div class="resultado quase">Este navegador não reconhece fala. Diga em voz alta e toque em Pular.</div>';
            return;
          }
          area.innerHTML = '<img class="cena" src="assets/gravando.svg" alt=""><div class="ouvindo"><i></i>Ouvindo…</div>';
          const r = await falar(f.fr);
          if (r.erro) {
            const negado = r.erro === 'not-allowed' || r.erro === 'service-not-allowed';
            area.innerHTML = `${negado ? '<img class="cena" src="assets/sem-microfone.svg" alt="">' : ''}<div class="resultado quase">${negado ? 'Sem acesso ao microfone. Libere nas configurações do navegador.' : 'Não consegui ouvir. Tente de novo.'}</div>`;
            return;
          }
          area.innerHTML = resultadoHtml(r);
          botoes.innerHTML = `<button id="de-novo" class="secundario">Tentar de novo</button><button id="seguir" class="principal" style="flex-direction:row"><b>Continuar</b></button>`;
          botoes.querySelector('#de-novo').onclick = passo;
          botoes.querySelector('#seguir').onclick = () => {
            n++;
            minha++;
            passo();
          };
        };
        void paraQuem;
      };
      passo();
    },
  };
}
