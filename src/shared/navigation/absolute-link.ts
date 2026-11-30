/** Link completo para pegar fuera de la app: solo se arma en el navegador, donde hay `origin`. */
export function toAbsoluteLink(path: string): string {
  return `${window.location.origin}${path}`;
}

const WHATSAPP_SHARE_URL = 'https://wa.me/?text=';

export function buildWhatsappUrl(message: string): string {
  return `${WHATSAPP_SHARE_URL}${encodeURIComponent(message)}`;
}
