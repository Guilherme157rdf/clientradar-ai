import { normalizeName } from './utils.js';
import { SCORING_WEIGHTS, STALENESS_DAYS } from './config.js';

export const SCORE_CRITERIA = Object.freeze([
  { key: 'websiteAbsent', label: 'Site não informado na fonte (oportunidade a investigar)', weight: SCORING_WEIGHTS.websiteAbsent },
  { key: 'phoneAvailable', label: 'Telefone disponível', weight: SCORING_WEIGHTS.phoneAvailable },
  { key: 'emailAvailable', label: 'E-mail disponível', weight: SCORING_WEIGHTS.emailAvailable },
  { key: 'addressComplete', label: 'Endereço completo', weight: SCORING_WEIGHTS.addressComplete },
  { key: 'categoryMatch', label: 'Categoria compatível com o serviço', weight: SCORING_WEIGHTS.categoryMatch },
  { key: 'recentSource', label: 'Coleta recente', weight: SCORING_WEIGHTS.recentSource }
]);

function availability(field = {}) { return Boolean(field.value) && (field.status || 'available') === 'available' || Boolean(field.value) && field.status === 'verified'; }
function validEmail(value = '') { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)); }
function addressComplete(address = {}) { return Boolean(address.street && address.housenumber && address.city && address.state && address.postcode); }

export function scoreBusiness(business, profileId = 'criação de sites', targetCategories = ['restaurantes'], weights = SCORING_WEIGHTS) {
  if (!business || typeof business.name !== 'string' || !business.name.trim()) throw new Error('Negócio sem nome.');
  const address = business.address || {}; const collectedAt = business.collectedAt || business.createdAt || ''; const age = Date.now() - Date.parse(collectedAt || ''); const recent = Number.isFinite(age) && age >= 0 && age <= STALENESS_DAYS * 86400000;
  const websiteStatus = business.website?.status || (business.website?.value ? 'website_unverified' : 'website_not_found_in_source');
  const target = targetCategories || []; const category = normalizeName(business.category || '');
  const categoryMatch = !target.length || target.some((name) => { const key = normalizeName(name); return key === category || key.replace(/s$/, '') === category.replace(/s$/, ''); });
  const phoneAvailable = availability(business.phone); const emailAvailable = Boolean(business.email?.value) && (business.email?.status || 'available') !== 'invalid' && validEmail(business.email?.value || '');
  const checks = {
    websiteAbsent: websiteStatus === 'website_not_found_in_source',
    phoneAvailable, emailAvailable, addressComplete: addressComplete(address), categoryMatch, recentSource: recent
  };
  const evidence = {
    websiteAbsent: checks.websiteAbsent ? 'Fonte não informou site; não prova inexistência.' : `Site status: ${websiteStatus}.`,
    phoneAvailable: phoneAvailable ? 'Telefone disponível; valor bruto preservado.' : `Telefone ${business.phone?.status || 'não informado pela fonte'}.`,
    emailAvailable: emailAvailable ? 'E-mail informado com formato válido.' : `E-mail ${business.email?.value ? business.email?.status || 'não verificado' : 'não informado pela fonte'}.`,
    addressComplete: checks.addressComplete ? 'Rua, número, cidade, estado e CEP informados.' : 'Campos de endereço ausentes são declarados; nada foi completado por suposição.',
    categoryMatch: checks.categoryMatch ? `Categoria ${business.category || 'não informada'} compatível.` : `Categoria ${business.category || 'não informada'} fora dos alvos ${target.join(', ')}.`,
    recentSource: checks.recentSource ? 'Coleta dentro de 90 dias.' : `Coleta ${collectedAt || 'não informada'}; fora do período recente ou desconhecida.`
  };
  const breakdown = SCORE_CRITERIA.map((criterion) => { const contribution = checks[criterion.key] ? Number(weights[criterion.key] ?? criterion.weight) : 0; return { ...criterion, met: checks[criterion.key], contribution, evidence: evidence[criterion.key], confirmed: checks[criterion.key], inferred: criterion.key === 'categoryMatch' || criterion.key === 'recentSource' }; });
  const total = breakdown.reduce((sum, item) => sum + item.contribution, 0); const score = Math.max(0, Math.min(100, Math.round(total))); const completeness = ['name', 'category', 'city', 'state'].filter((key) => business[key]).length / 4 + Number(addressComplete(address)) / 4 + Number(phoneAvailable) / 4 + Number(Boolean(business.website?.value)) / 4 + Number(Boolean(business.email?.value)) / 4;
  return { score, breakdown, confidence: Number((0.2 + Math.min(1, completeness) * 0.5 + (recent ? 0.15 : 0) + (checks.websiteAbsent ? 0.05 : 0.1)).toFixed(3)), rationale: breakdown.filter((item) => item.met).map((item) => item.evidence), heuristic: 'heurística configurável', profileId, weightsVersion: 1 };
}

export function score(business, profileId, weights) { return scoreBusiness(business, profileId, profileId === 'genérico' ? [] : ['restaurantes'], weights || SCORING_WEIGHTS); }
export const calculateScore = scoreBusiness;
