const EMOJI_PATTERN = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}‍️⃣]/gu;
const REPEATED_SPACES = /\s+/g;

/**
 * Satori descarga cada emoji de un CDN al dibujar la imagen; con varios, la vista previa tarda tanto
 * que WhatsApp se rinde. En la imagen van sin emojis; el título del link los conserva.
 */
export function stripEmoji(text: string): string {
  return text.replace(EMOJI_PATTERN, '').replace(REPEATED_SPACES, ' ').trim();
}
