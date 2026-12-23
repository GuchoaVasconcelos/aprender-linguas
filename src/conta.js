export function contaConfigurada() {
  return false;
}

export async function entrarComGoogle() {
  if (!contaConfigurada()) return { erro: 'nao-configurado' };
  return { erro: 'nao-implementado' };
}

export async function sair() {
  return { erro: 'nao-configurado' };
}
