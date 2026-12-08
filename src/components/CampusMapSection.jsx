import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { PinIcon } from './Icons.jsx';

const CAMPUS_HUBS = [
  {
    id: 'galgotias',
    name: 'Galgotias University',
    tag: 'Yamuna Expressway',
    lat: 28.3664,
    lon: 77.5404,
    activeRunners: 62,
    avgTime: '12-18 min',
    spots: [
      { name: 'Block C Study Desk', lat: 28.3682, lon: 77.5422, gig: 'Print lab record · ₹60' },
      { name: 'Central Canteen', lat: 28.3646, lon: 77.5385, gig: '2 cold coffees + maggi · ₹40' },
      { name: 'Main Gate Desk', lat: 28.3658, lon: 77.5362, gig: 'Amazon parcel pickup · ₹50' }
    ]
  },
  {
    id: 'kp3',
    name: 'Knowledge Park 3',
    tag: 'Greater Noida',
    lat: 28.4635,
    lon: 77.4950,
    activeRunners: 84,
    avgTime: '10-15 min',
    spots: [
      { name: 'Central Library Xerox', lat: 28.4654, lon: 77.4972, gig: 'Assignment printouts · ₹60' },
      { name: 'Hostel B Quad', lat: 28.4615, lon: 77.4926, gig: 'Calculator borrow · ₹25' }
    ]
  },
  {
    id: 'parichowk',
    name: 'Pari Chowk Campus',
    tag: 'Metro & Hub Area',
    lat: 28.4722,
    lon: 77.5111,
    activeRunners: 53,
    avgTime: '12-18 min',
    spots: [
      { name: 'KCC Main Block', lat: 28.4741, lon: 77.5132, gig: 'Lab record print · ₹60' },
      { name: 'Metro Gate 2', lat: 28.4702, lon: 77.5091, gig: 'Parcel pickup · ₹50' }
    ]
  }
];

export function CampusMapSection({ userCampus, openTasksCount, onOpenGigs }) {
  const initialHub =
    CAMPUS_HUBS.find((h) => h.name === userCampus) || CAMPUS_HUBS[0];
  const [selectedHub, setSelectedHub] = useState(initialHub);

  const mapBoxRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!mapBoxRef.current || mapRef.current) return;

    const map = L.map(mapBoxRef.current, {
      center: [selectedHub.lat, selectedHub.lon],
      zoom: 15,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    map.flyTo([selectedHub.lat, selectedHub.lon], 15.5, {
      animate: true,
      duration: 0.9
    });

    // Main Campus Hub Pin
    const hubPin = L.divIcon({
      className: 'genie-map-pin',
      html: `<div style="background:#2563EB;color:#FFFFFF;border:1.5px solid #191A23;border-radius:10px;padding:5px 10px;font-weight:700;font-size:12px;white-space:nowrap;box-shadow:0 3px 0 #191A23;">${selectedHub.name}</div>`,
      iconSize: [150, 30],
      iconAnchor: [75, 15]
    });

    L.marker([selectedHub.lat, selectedHub.lon], { icon: hubPin })
      .addTo(group)
      .bindPopup(
        `<b>${selectedHub.name}</b><br/>${selectedHub.activeRunners} runners active · ETA ${selectedHub.avgTime}`
      )
      .openPopup();

    // Live Gig Spots around campus
    selectedHub.spots.forEach((spot) => {
      const spotPin = L.divIcon({
        className: 'genie-spot-pin',
        html: `<div style="background:#FFFFFF;color:#191A23;border:1.5px solid #191A23;border-radius:8px;padding:4px 8px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 2px 0 #191A23;">${spot.name}</div>`,
        iconSize: [130, 26],
        iconAnchor: [65, 13]
      });

      L.marker([spot.lat, spot.lon], { icon: spotPin })
        .addTo(group)
        .bindPopup(`<b>${spot.name}</b><br/>${spot.gig}`);
    });
  }, [selectedHub]);

  return (
    <section className="section-stack">
      <div className="section-header-card">
        <span className="eyebrow">CAMPUS MAP</span>
        <h2>Live Campus Hubs &amp; Gigs</h2>
        <p>
          Explore active errand spots around {selectedHub.name} ({openTasksCount} open gigs).
        </p>
      </div>

      {/* Hub Switcher Chips */}
      <div className="chip-scroll">
        {CAMPUS_HUBS.map((hub) => (
          <button
            key={hub.id}
            type="button"
            className={`chip ${selectedHub.id === hub.id ? 'chip-active' : ''}`}
            onClick={() => setSelectedHub(hub)}
          >
            {hub.name}
          </button>
        ))}
      </div>

      {/* Interactive Leaflet Map Card */}
      <div className="map-card">
        <div ref={mapBoxRef} className="leaflet-map-box" />
      </div>

      {/* Nearby Spots List */}
      <div className="task-grid">
        {selectedHub.spots.map((spot) => (
          <div key={spot.name} className="panel-card map-spot-card">
            <div className="task-top">
              <span className="category-badge">
                <PinIcon size={13} />
                <span>{spot.name}</span>
              </span>
              <span className="poster-name">{selectedHub.avgTime}</span>
            </div>
            <p className="task-title">{spot.gig}</p>
            <button type="button" className="btn-outline" onClick={onOpenGigs}>
              View in Available Gigs
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
