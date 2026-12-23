// Textos de las páginas interiores. Se editan en /admin («Textos de las páginas») y viven en
// src/content/textos/paginas.json. Lo que falta va como "[por confirmar]".
import datos from '../textos/paginas.json';
import { tuplas } from '../../lib/tuplas';
export const paginas = tuplas(datos);
