export const CAMPUS_HUBS = [
  {
    id: 'galgotias',
    name: 'Galgotias University',
    tag: 'Yamuna Expressway',
    lat: 28.3664,
    lon: 77.5404,
    avgTime: '12-18 min'
  },
  {
    id: 'kp3',
    name: 'Knowledge Park 3',
    tag: 'Greater Noida',
    lat: 28.4635,
    lon: 77.4950,
    avgTime: '10-15 min'
  },
  {
    id: 'parichowk',
    name: 'Pari Chowk Campus',
    tag: 'Metro & Hub Area',
    lat: 28.4722,
    lon: 77.5111,
    avgTime: '12-18 min'
  }
];

export function getCampusFallbackCoords(campusName) {
  const hub = CAMPUS_HUBS.find((h) => h.name === campusName) || CAMPUS_HUBS[0];
  const jitterLat = (Math.random() - 0.5) * 0.0025;
  const jitterLng = (Math.random() - 0.5) * 0.0025;
  return {
    lat: Number((hub.lat + jitterLat).toFixed(6)),
    lng: Number((hub.lon + jitterLng).toFixed(6))
  };
}
