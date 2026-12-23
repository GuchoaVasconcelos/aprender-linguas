import { load } from './store.js';
import { indexar } from './indexar.js';
import { inicio, conversas, entrar, jardim, landing, objetivo, perfil } from './telas-inicio.js';
import { aprender, regar, situacao } from './telas-pratica.js';

const root = document.getElementById('app');
const ctx = { data: load(), sessao: null };

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  globalThis.__instalarEvento = e;
});

function go(hash, forcar) {
  if (location.hash === hash && forcar) render();
  else location.hash = hash;
}

function escolher() {
  const [, rota, arg] = (location.hash || '#/').split('/');
  const visto = ctx.data.perfil.visto;
  switch (rota) {
    case 'bem-vindo':
      return landing(ctx);
    case 'entrar':
      return entrar(ctx, go);
    case 'objetivo':
      return objetivo(ctx, go);
    case 'aprender':
      return aprender(ctx, arg, go);
    case 'revisar':
    case 'regar':
      return regar(ctx, rota === 'regar' ? arg : undefined, go);
    case 'conversas':
      return conversas(ctx);
    case 'situacao':
      return situacao(ctx, arg, go);
    case 'jardim':
      return jardim(ctx);
    case 'perfil':
      return perfil(ctx, { go, rerender: render });
    default:
      return visto ? inicio(ctx) : landing(ctx);
  }
}

const ABA = { inicio: 'inicio', regar: 'regar', conversas: 'conversas', perfil: 'perfil' };

function render() {
  const v = escolher();
  const [, rota] = (location.hash || '#/').split('/');
  const aba = v.aba ?? (rota === 'conversas' ? 'conversas' : rota === 'perfil' || rota === 'jardim' ? 'perfil' : rota === 'regar' || rota === 'revisar' ? 'regar' : 'inicio');
  root.innerHTML = v.html;
  document.body.classList.toggle('sem-abas', Boolean(v.sem_abas));
  document.body.classList.toggle('com-acao', Boolean(v.acao));
  document.querySelectorAll('#abas a').forEach((a) => a.classList.toggle('ativa', a.dataset.aba === ABA[aba]));
  window.scrollTo(0, 0);
  if (v.depois) v.depois(root);
}

async function iniciar() {
  const conteudo = await (await fetch('data/conteudo.json')).json();
  Object.assign(ctx, { conteudo }, indexar(conteudo));
  window.addEventListener('hashchange', render);
  window.addEventListener('online', () => render());
  window.addEventListener('offline', () => render());
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

iniciar();
