export const BRAZIL_CAPITALS = [
  { key: 'rio_branco', name: 'Rio Branco', lat: -9.9754, lon: -67.8249 },
  { key: 'maceio', name: 'Maceió', lat: -9.6498, lon: -35.7089 },
  { key: 'macapa', name: 'Macapá', lat: 0.0349, lon: -51.0694 },
  { key: 'manaus', name: 'Manaus', lat: -3.119, lon: -60.0217 },
  { key: 'salvador', name: 'Salvador', lat: -12.9714, lon: -38.5014 },
  { key: 'fortaleza', name: 'Fortaleza', lat: -3.7319, lon: -38.5267 },
  { key: 'brasilia', name: 'Brasília', lat: -15.7939, lon: -47.8828 },
  { key: 'vitoria', name: 'Vitória', lat: -20.3155, lon: -40.3128 },
  { key: 'goiania', name: 'Goiânia', lat: -16.6869, lon: -49.2648 },
  { key: 'sao_luis', name: 'São Luís', lat: -2.5297, lon: -44.3028 },
  { key: 'cuiaba', name: 'Cuiabá', lat: -15.601, lon: -56.0974 },
  { key: 'campo_grande', name: 'Campo Grande', lat: -20.4697, lon: -54.6201 },
  { key: 'belo_horizonte', name: 'Belo Horizonte', lat: -19.9167, lon: -43.9345 },
  { key: 'belem', name: 'Belém', lat: -1.4558, lon: -48.5039 },
  { key: 'joao_pessoa', name: 'João Pessoa', lat: -7.1195, lon: -34.845 },
  { key: 'curitiba', name: 'Curitiba', lat: -25.4284, lon: -49.2733 },
  { key: 'recife', name: 'Recife', lat: -8.0476, lon: -34.877 },
  { key: 'teresina', name: 'Teresina', lat: -5.0919, lon: -42.8034 },
  { key: 'rio_de_janeiro', name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729 },
  { key: 'natal', name: 'Natal', lat: -5.7793, lon: -35.2009 },
  { key: 'porto_alegre', name: 'Porto Alegre', lat: -30.0346, lon: -51.2177 },
  { key: 'porto_velho', name: 'Porto Velho', lat: -8.7608, lon: -63.8999 },
  { key: 'boa_vista', name: 'Boa Vista', lat: 2.8235, lon: -60.6753 },
  { key: 'florianopolis', name: 'Florianópolis', lat: -27.5949, lon: -48.5482 },
  { key: 'sao_paulo', name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
  { key: 'aracaju', name: 'Aracaju', lat: -10.9091, lon: -37.0677 },
  { key: 'palmas', name: 'Palmas', lat: -10.184, lon: -48.3336 },
];

const CAPITAL_BY_KEY = new Map(BRAZIL_CAPITALS.map((c) => [c.key, c]));

const ROAD_DISTANCE_OVERRIDES_KM = new Map([
  ['sao_paulo|rio_de_janeiro', 430],
  ['rio_de_janeiro|sao_paulo', 430],
]);

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(a, b) {
  const R = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export function getDistanceKm(originKey, destinationKey) {
  if (!originKey || !destinationKey) return null;
  if (originKey === destinationKey) return 0;

  const override = ROAD_DISTANCE_OVERRIDES_KM.get(`${originKey}|${destinationKey}`);
  if (typeof override === 'number') return override;

  const origin = CAPITAL_BY_KEY.get(originKey);
  const destination = CAPITAL_BY_KEY.get(destinationKey);
  if (!origin || !destination) return null;

  const directKm = haversineKm(origin, destination);
  const roadFactor = 1.2;
  return Math.max(1, Math.round(directKm * roadFactor));
}
