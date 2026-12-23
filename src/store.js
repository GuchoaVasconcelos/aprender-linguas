import { newProgress } from './review.js';

const KEY = 'aprender-frances:v1';

function padrao() {
  return {
    items: {},
    perfil: { objetivo: null, velocidade: 1, entrou: false, visto: false },
    dias: {},
    sit: {},
  };
}

export function today() {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

export function normalizar(bruto) {
  const base = padrao();
  const dados = bruto && typeof bruto === 'object' ? bruto : {};
  return {
    items: dados.items && typeof dados.items === 'object' ? dados.items : base.items,
    perfil: { ...base.perfil, ...(dados.perfil ?? {}) },
    dias: dados.dias && typeof dados.dias === 'object' ? dados.dias : base.dias,
    sit: dados.sit && typeof dados.sit === 'object' ? dados.sit : base.sit,
  };
}

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(KEY);
    if (raw) return normalizar(JSON.parse(raw));
  } catch {}
  return padrao();
}

export function save(data, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function progressOf(data, id) {
  return data.items[id] ?? newProgress();
}

export function reset(storage = globalThis.localStorage) {
  try {
    storage.removeItem(KEY);
  } catch {}
}

export function exportar(data) {
  return JSON.stringify({ versao: 1, dados: data });
}

export function importar(texto) {
  const lido = JSON.parse(texto);
  if (!lido || lido.versao !== 1 || typeof lido.dados !== 'object') throw new Error('arquivo inválido');
  return normalizar(lido.dados);
}
