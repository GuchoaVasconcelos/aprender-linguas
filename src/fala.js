import { judge } from './match.js';

const Recognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;

export function falaDisponivel() {
  return Boolean(Recognition);
}

export function ouvir(texto, { devagar = false, velocidade = 1 } = {}) {
  return new Promise((resolve) => {
    if (!globalThis.speechSynthesis) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'fr-FR';
    u.rate = devagar ? 0.7 : velocidade;
    const voz = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (voz) u.voice = voz;
    u.onend = resolve;
    u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

export function falar(esperado) {
  return new Promise((resolve) => {
    if (!Recognition) return resolve({ erro: 'indisponivel' });
    const r = new Recognition();
    r.lang = 'fr-FR';
    r.maxAlternatives = 5;
    r.interimResults = false;
    let respondido = false;
    r.onresult = (e) => {
      respondido = true;
      const alternativas = [...e.results[0]].map((a) => a.transcript);
      resolve(judge(alternativas, esperado));
    };
    r.onerror = (e) => {
      respondido = true;
      resolve({ erro: e.error });
    };
    r.onend = () => {
      if (!respondido) resolve({ erro: 'no-speech' });
    };
    r.start();
    resolve.parar = () => r.stop();
  });
}
