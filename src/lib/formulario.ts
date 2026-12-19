/**
 * Envío de formularios. El sitio es estático: sin servicio configurado, el
 * formulario abre el correo de la persona con el mensaje ya escrito (mailto) y
 * lo dice así, sin fingir que se envió.
 * Para enviar de verdad, definan PUBLIC_FORM_ENDPOINT (p. ej. un endpoint de
 * Formspree, Basin o una función propia) que acepte POST con FormData y
 * responda 2xx.
 */
export const endpoint: string = import.meta.env.PUBLIC_FORM_ENDPOINT ?? '';
export const correoDestino = 'direccion@carolinaorozco.com';
