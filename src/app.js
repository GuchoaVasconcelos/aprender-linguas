import { load, reset } from './store.js';
import { aprender, conversas, indexar, inicio, perfil, revisar, situacao } from './views.js';

const root = document.getElementById('app');
const ctx = { data: load(), sessao: null };

function go(hash, forcar) {
  if (location.hash === hash && forcar) render();
  else location.hash = hash;
}

function render() {
  const [, rota, arg] = (location.hash || '#/').split('/');
  let v;
  if (rota === 'aprender') v = aprender(ctx, arg, root, go);
  else if (rota === 'revisar') v = revisar(ctx, go);
  else if (rota === 'conversas') v = conversas(ctx);
  else if (rota === 'situacao') v = situacao(ctx, arg, go);
  else if (rota === 'perfil')
    v = perfil(ctx, () => {
      if (confirm('Apagar todo o progresso deste aparelho?')) {
        reset();
        ctx.data = load();
        ctx.sessao = null;
        render();
      }
    });
  else v = inicio(ctx);
  root.innerHTML = v.html;
  document.querySelectorAll('#abas a').forEach((a) => a.classList.toggle('ativa', a.dataset.aba === v.aba));
  window.scrollTo(0, 0);
  if (v.depois) v.depois(root);
}

async function iniciar() {
  const conteudo = await (await fetch('data/conteudo.json')).json();
  Object.assign(ctx, { conteudo }, indexar(conteudo));
  window.addEventListener('hashchange', render);
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

iniciar();
