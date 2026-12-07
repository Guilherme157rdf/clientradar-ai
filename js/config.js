export const REPOSITORY_URL = 'https://github.com/Guilherme157rdf/clientradar-ai';
export const PUBLIC_URL = 'https://Guilherme157rdf.github.io/clientradar-ai/';
export const ATTRIBUTION = '© OpenStreetMap contributors (ODbL)';
export const SOURCE_COVERAGE_WARNING = 'Ausência na fonte não prova inexistência.';
export const LOCAL_DATA_WARNING = 'Dados ficam neste navegador. Pesquisas só progridem com a aba aberta; exporte backups.';
export const SOURCE_LIMITS_WARNING = 'Grátis não significa ilimitado. Respeite cotas e disponibilidade das fontes.';
export const QUERY_TIMEOUT_SECONDS = 60;
export const CLIENT_TIMEOUT_MS = 90000; // suggest smaller area if reached
export const MIN_INTERVAL_MS = 2000;
export const NOMINATIM_MIN_INTERVAL_MS = 1000;
export const CACHE_TTL_DAYS = 7;
export const STALENESS_DAYS = 90;
export const PAGE_SIZE = 50;
export const SCHEMA_VERSION = 1;

export const FIELD_STATUS = Object.freeze(['available', 'not_provided_by_source', 'invalid']);
export const PIPELINE = Object.freeze([
  ['discovered', 'Descoberto'], ['analyzed', 'Analisado'], ['qualified', 'Qualificado'], ['contact_planned', 'Contato planejado'], ['contacted', 'Contatado'], ['negotiating', 'Em negociação'], ['converted', 'Convertido'], ['not_interested', 'Não interessado']
]);
export const PIPELINE_KEYS = Object.freeze(PIPELINE.map(([key]) => key));
export const pipelineLabel = (key) => PIPELINE.find(([value]) => value === key)?.[1] || key;

export const CATEGORIES = Object.freeze({
  restaurantes: [{ key: 'amenity', value: 'restaurant' }],
  'fast-food': [{ key: 'amenity', value: 'fast_food' }],
  cafés: [{ key: 'amenity', value: 'cafe' }],
  'bares/pubs': [{ key: 'amenity', value: 'bar' }, { key: 'amenity', value: 'pub' }],
  'hotéis/pousadas': [{ key: 'tourism', value: 'hotel' }, { key: 'tourism', value: 'guest_house' }],
  academias: [{ key: 'leisure', value: 'fitness_centre' }],
  'salões/barbearias': [{ key: 'shop', value: 'beauty' }, { key: 'shop', value: 'hairdresser' }],
  mercados: [{ key: 'shop', value: 'supermarket' }, { key: 'shop', value: 'convenience' }],
  padarias: [{ key: 'shop', value: 'bakery' }],
  farmácias: [{ key: 'amenity', value: 'pharmacy' }],
  'clínicas/consultórios': [{ key: 'amenity', value: 'clinic' }, { key: 'amenity', value: 'doctors' }],
  'oficinas mecânicas': [{ key: 'shop', value: 'car_repair' }],
  'pet shops': [{ key: 'shop', value: 'pet' }],
  imobiliárias: [{ key: 'office', value: 'estate_agent' }]
});

export const SCORING_WEIGHTS = Object.freeze({ websiteAbsent: 30, phoneAvailable: 20, emailAvailable: 10, addressComplete: 15, categoryMatch: 15, recentSource: 10 });
export const SERVICE_PROFILES = Object.freeze([{ value: 'criação de sites', label: 'Criação de sites' }, { value: 'manutenção/SEO', label: 'Manutenção/SEO' }, { value: 'genérico', label: 'Genérico' }]);
export const ENDPOINTS = Object.freeze({ overpass: 'https://overpass-api.de/api/interpreter', nominatimSearch: 'https://nominatim.openstreetmap.org/search', osmCopyright: 'https://www.openstreetmap.org/copyright', osmFixMap: 'https://www.openstreetmap.org/fixthemap', repository: REPOSITORY_URL });

export const DEFAULTS = Object.freeze({ country: 'Brasil', state: '', city: '', serviceOffered: 'criação de sites', keywords: '', categories: ['restaurantes'], theme: 'auto', language: 'pt-BR' });
