// Textos del inicio. Se editan en /admin («Textos del inicio») y viven en src/content/textos/inicio.json.
// Español: del sistema de diseño. Inglés: borrador, pendiente de aprobación de Carolina.
import datos from '../textos/inicio.json';
import { tuplas } from '../../lib/tuplas';
export const inicio = tuplas(datos);
