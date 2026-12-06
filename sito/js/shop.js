// Adattatore e-commerce. Senza configurazione: catalogo locale (segnaposto), checkout disattivato.
// Con Shopify: inserire dominio e token Storefront (token PUBBLICO, pensato per il browser) e i variantId nei prodotti.
export const SHOPIFY = null; // es. { domain: 'nome-negozio.myshopify.com', token: 'STOREFRONT_PUBLIC_TOKEN', version: '2025-10' }

export const checkoutAttivo = () => !!SHOPIFY;

// Crea un carrello Shopify e restituisce l'URL di checkout ospitato da Shopify (pagamenti gestiti da loro).
// NON testato: richiede credenziali reali.
export async function creaCheckout(righe /* [{variantId, q}] */) {
  if (!SHOPIFY) throw new Error('Checkout non configurato');
  const q = `mutation($lines:[CartLineInput!]!){cartCreate(input:{lines:$lines}){cart{checkoutUrl} userErrors{message}}}`;
  const r = await fetch(`https://${SHOPIFY.domain}/api/${SHOPIFY.version}/graphql.json`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY.token },
    body: JSON.stringify({ query: q, variables: { lines: righe.map((x) => ({ merchandiseId: x.variantId, quantity: x.q })) } }),
  });
  const j = await r.json(); const c = j.data?.cartCreate;
  if (!c?.cart?.checkoutUrl) throw new Error(c?.userErrors?.[0]?.message || 'Errore checkout');
  return c.cart.checkoutUrl;
}
