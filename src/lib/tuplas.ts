/**
 * Los textos se editan en /admin como JSON. Las listas de pares (título + texto) se guardan
 * como objetos, que el CMS sí sabe editar, y aquí vuelven a ser tuplas para los componentes.
 */
type Tuplas<T> = T extends readonly (infer U)[]
  ? U extends { etiqueta: string; titulo: string; texto: string } ? [string, string, string][]
  : U extends { titulo: string; texto: string } ? [string, string][]
  : Tuplas<U>[]
  : T extends object ? { [K in keyof T]: Tuplas<T[K]> } : T;

export function tuplas<T>(v: T): Tuplas<T> {
  if (Array.isArray(v)) {
    return v.map((x) => {
      if (x && typeof x === 'object' && !Array.isArray(x) && 'titulo' in x && 'texto' in x) {
        return 'etiqueta' in x ? [x.etiqueta, x.titulo, x.texto] : [x.titulo, x.texto];
      }
      return tuplas(x);
    }) as Tuplas<T>;
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tuplas(x)])) as Tuplas<T>;
  return v as Tuplas<T>;
}
