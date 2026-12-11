/**
 * UTILITÁRIOS DE WHATSAPP
 *
 * Funções para montar links do WhatsApp (wa.me) a partir do telefone
 * configurado no conteúdo. Usado pelo formulário de contato (envio da
 * mensagem) e pelo botão flutuante de WhatsApp.
 */

/**
 * Normaliza um telefone brasileiro para o formato do wa.me:
 * remove tudo que não é dígito e garante o DDI 55.
 *
 * Ex.: '(81) 99999-9143' -> '5581999999143'
 */
export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('55') && digits.length > 11) {
    return digits;
  }
  return `55${digits}`;
}

/**
 * Monta o link do WhatsApp com uma mensagem pré-preenchida.
 */
export function buildWhatsAppLink(phone: string, message: string): string {
  const number = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
