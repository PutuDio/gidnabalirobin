export function generateWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message);
  const number = '6281338033002'; 
  return `https://wa.me/${number}?text=${encoded}`;
}
