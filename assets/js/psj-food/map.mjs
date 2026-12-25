// Attach only our own markers to a Leaflet map. The host retains its tiles and attribution.
export const credit = '© OpenStreetMap contributors · ODbL';
export const copyright = 'https://www.openstreetmap.org/copyright';

export function mapLink(shop) {
  if (!Number.isFinite(shop.lat) || !Number.isFinite(shop.lon)) return null;
  return 'https://www.openstreetmap.org/?mlat=' + shop.lat + '&mlon=' + shop.lon +
    '#map=18/' + shop.lat + '/' + shop.lon;
}

export function showPins(L, map, pins, select) {
  const layer = L.layerGroup().addTo(map);
  for (const pin of pins) {
    const label = document.createElement('span');
    label.textContent = pin.name;
    L.circleMarker([pin.lat, pin.lon], {radius:8})
      .bindTooltip(label).on('click', () => select(pin.key)).addTo(layer);
  }
  if (pins.length) map.fitBounds(pins.map(p => [p.lat, p.lon]), {maxZoom:17, padding:[20,20]});
  return () => layer.remove();
}
