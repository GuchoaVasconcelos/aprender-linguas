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
