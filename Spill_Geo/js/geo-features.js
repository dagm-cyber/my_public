/* ─────────────────────────────────────────────────────────
   geo-features.js  –  Shared world map data for all map views
   Loads the Natural Earth 110m country polygons once and adjusts
   them to match the quiz data:
     • French Guiana is split out of France's MultiPolygon into its
       own feature (ISO 'GF'), so it can be a target of its own and
       clicking it no longer counts as France.
   ───────────────────────────────────────────────────────── */
const GeoFeatures = (() => {
  const WORLD_URL =
    'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson';

  let _worldPromise = null;

  /** Upper-case ISO alpha-2 code of a feature, or '' when it has none. */
  function iso2(props) {
    const iso = String((props && (props.iso_a2 || props.ISO_A2)) || '').toUpperCase();
    return /^[A-Z]{2}$/.test(iso) ? iso : '';
  }

  // Natural Earth uses '-99' for areas without an ISO code. Give the ones the
  // quiz knows a code of their own (XK is the common code for Kosovo; XS is
  // used here for Somaliland).
  const CODE_BY_ADMIN = { 'Kosovo': 'XK', 'Somaliland': 'XS' };

  function _assignCodes(geo) {
    for (const f of geo.features) {
      const code = CODE_BY_ADMIN[f.properties?.admin];
      if (code && !iso2(f.properties)) f.properties.iso_a2 = code;
    }
  }

  function _splitFrenchGuiana(geo) {
    const france = geo.features.find(f => iso2(f.properties) === 'FR');
    if (!france || france.geometry?.type !== 'MultiPolygon') return;
    // Polygons west of 30°W belong to French Guiana; the rest is Europe (incl. Corsica).
    const isGuiana = poly => poly[0][0][0] < -30;
    const guiana = france.geometry.coordinates.filter(isGuiana);
    if (!guiana.length) return;
    france.geometry = {
      type: 'MultiPolygon',
      coordinates: france.geometry.coordinates.filter(p => !isGuiana(p)),
    };
    geo.features.push({
      type: 'Feature',
      properties: {
        ...france.properties,
        iso_a2: 'GF', iso_a3: 'GUF',
        admin: 'French Guiana', name: 'French Guiana', name_long: 'French Guiana',
        continent: 'South America', subregion: 'South America',
      },
      geometry: { type: 'MultiPolygon', coordinates: guiana },
    });
  }

  /** World country polygons (GeoJSON FeatureCollection), loaded once. */
  function loadWorld() {
    if (!_worldPromise) {
      _worldPromise = fetch(WORLD_URL)
        .then(res => {
          if (!res.ok) throw new Error(`Failed to load world map: ${res.status}`);
          return res.json();
        })
        .then(geo => { _assignCodes(geo); _splitFrenchGuiana(geo); return geo; })
        .catch(err => { _worldPromise = null; throw err; });
    }
    return _worldPromise;
  }

  return { loadWorld, iso2 };
})();
