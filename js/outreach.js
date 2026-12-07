import { get } from './db.js';
import { addInteraction } from './crm.js';
import { sanitizeText, stripDiacritics } from './utils.js';

export const ALLOWED_VARIABLES = Object.freeze(['nome', 'categoria', 'cidade']);
const VARIABLES = new Set(['nome', 'categoria', 'cidade']);

function template(id, title, service, body) { return { id, title, service, body }; }
const base = [
  ['introducao', 'Apresentação', 'Olá, {{nome}}. Gostaria de propor a criação de um site para {{nome}}, em {{cidade}}, apresentando {{categoria}} e facilitando o contato com novos clientes.'],
  ['conversa', 'Conversa curta', 'Olá, {{nome}}. Posso enviar uma ideia simples de site para {{nome}} em {{cidade}}.'],
  ['proposta', 'Proposta', 'Olá, {{nome}}. Tenho uma proposta de criação de site para {{nome}} em {{cidade}}. Escopo, entregáveis, prazo e preço ficam como itens editáveis.']
];
export const OUTREACH_TEMPLATES = Object.freeze(['formal', 'direto'].flatMap((tone) => base.map(([id, title, body]) => ({ id: `${id}-${tone}`, title: `${title} (${tone})`, service: 'criação de sites', tone, body: tone === 'formal' ? `Prezados,\n\n${body}\n\nAtenciosamente,\n[SEU NOME]` : `${body}\n\nQuer que eu envie?` }))));

// A separate template can only render when source state explicitly supports this limited phrase.
export const WEBSITE_NOT_FOUND_TEMPLATE = { id: 'introducao-sem-site-informado', title: 'Site não informado', service: 'criação de sites', tone: 'direto', requiresWebsiteNotFound: true, body: 'Olá, {{nome}}. Não encontrei um site nas fontes públicas que consultei. Gostaria de propor a criação de um site para {{nome}} em {{cidade}}.' };
export const ALL_TEMPLATES = Object.freeze([...OUTREACH_TEMPLATES, WEBSITE_NOT_FOUND_TEMPLATE]);

export function listTemplates(service = '', tone = '') { return ALL_TEMPLATES.filter((item) => (!service || item.service.includes(service) || service.includes(item.service)) && (!tone || item.tone === tone)); }

export function renderTemplate(templateId, lead = {}, vars = {}) { const found = ALL_TEMPLATES.find((item) => item.id === templateId); if (!found) throw new Error('Template não encontrado.'); const business = lead.business || lead; const values = { nome: business.name || '', categoria: business.category || '', cidade: business.city || business.address?.city || '', ...vars }; const warnings = []; const websiteStatus = business.website?.status || (business.website?.value ? 'website_unverified' : 'website_not_found_in_source'); if (found.requiresWebsiteNotFound && websiteStatus !== 'website_not_found_in_source') return { text: '', warnings: ['Site não informado só pode ser mencionado quando website.status = website_not_found_in_source.'], blocked: true }; const text = found.body.replace(/\{\{\s*([a-zA-ZÀ-ÿ_]+)\s*\}\}/g, (match, key) => { if (!VARIABLES.has(key)) { warnings.push(`Variável não permitida: ${key}.`); return match; } if (!values[key]) warnings.push(`Campo indisponível na fonte: ${key}.`); return values[key] || ''; }); const checked = lint(text, business); return { text: checked.blocked ? '' : text, warnings: [...new Set([...warnings, ...checked.reasons])], blocked: checked.blocked }; }

export async function render(templateId, leadId, vars = {}) { const lead = leadId ? await get('businesses', leadId) : {}; return renderTemplate(templateId, lead || {}, vars); }

const FORBIDDEN = [
  /vi que voc[eê] n[aã]o tem( um)? site/i, /voc[eê] n[aã]o tem( um)? site/i, /n[aã]o tem( um)? site/i, /n[aã]o possui( um)? site/i,
  /n[aã]o tem( um)? website/i, /n[aã]o tem presen[cç]a digital/i, /seu site est[aá] fora do ar/i, /site fora do ar/i, /site inacess[ií]vel/i, /site inativo/i, /seu site n[aã]o funciona/i
];
export const SUPPORTED_ABSENCE = 'não encontrei um site nas fontes públicas que consultei';

export function lint(text = '', leadFacts = {}) { const original = String(text); const folded = stripDiacritics(original).toLowerCase(); const reasons = []; const websiteStatus = leadFacts.website?.status || (leadFacts.website?.value ? 'website_unverified' : 'website_not_found_in_source'); const supported = stripDiacritics(SUPPORTED_ABSENCE).toLowerCase(); const claimsSupportedAbsence = folded.includes(supported); if (claimsSupportedAbsence && websiteStatus !== 'website_not_found_in_source') reasons.push(`"${SUPPORTED_ABSENCE}" exige website.status = website_not_found_in_source.`); for (const pattern of FORBIDDEN) if (pattern.test(original)) reasons.push(`Afirmação não suportada: ${pattern.source}`); if (/n[aã]o encontrei( um)? site/i.test(original) && !claimsSupportedAbsence) reasons.push('Só use ausência de site com a formulação completa suportada.'); if (/site (acess[ií]vel|ativo|funcionando|dispon[ií]vel)/i.test(original) && websiteStatus !== 'website_accessible') reasons.push('Afirmação de site acessível/ativo exige verificação HTTP real (website_accessible).'); return { ok: reasons.length === 0, blocked: reasons.length > 0, reasons, warnings: reasons }; }

export async function logUsage(leadId, text, channel = 'copy') { return addInteraction(leadId, { type: 'nota', channel, text: `Abordagem registrada (${channel}); não indica envio externo.\n\n${sanitizeText(text, 9000)}`, at: new Date().toISOString() }); }

export function renderProposal(lead = {}, vars = {}) { const business = lead.business || lead; const values = { nome: business.name || '', categoria: business.category || '', cidade: business.city || business.address?.city || '', ...vars }; return { text: `Proposta comercial — ${values.nome}\n\nEscopo: [EDITAR]\nEntregáveis: [EDITAR]\nPrazo: [EDITAR]\nPreço: [EDITAR]\n\nCliente: ${values.nome}\nCategoria: ${values.categoria}\nCidade: ${values.cidade}`, warnings: [], blocked: false }; }

export function contactLinks(lead = {}) { const phone = lead.phone?.value || ''; const phoneAvailable = Boolean(phone) && ['available', 'verified', 'not_verified'].includes(lead.phone?.status || 'available'); const email = lead.email?.value || ''; const emailAvailable = Boolean(email) && lead.email?.status !== 'invalid'; const whatsappDigits = phone.replace(/\D/g, ''); return { tel: phoneAvailable ? `tel:${phone}` : '', mailto: emailAvailable ? `mailto:${email}` : '', whatsapp: phoneAvailable && whatsappDigits ? `https://wa.me/${whatsappDigits}` : '' }; }
