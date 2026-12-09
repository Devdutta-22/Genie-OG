import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { CAMPUS_HUBS } from '../data/campusHubs.js';
import { PinIcon } from './Icons.jsx';

function offsetForIndex(baseLat, baseLng, idx) {
  const angle = (idx * 137.5 * Math.PI) / 180;
  const radius = 0.0012 + (idx % 4) * 0.0005;
  return {
    lat: baseLat + Math.cos(angle) * radius,
    lng: baseLng + Math.sin(angle) * radius
  };
}

export function CampusMapSection({
  userCampus,
  currentUserName,
  gigs,
  liveUsers,
  myCoords,
  onLocateMe,
  onOpenGigs
}) {
  const initialHub =
    CAMPUS_HUBS.find((h) => h.name === userCampus) || CAMPUS_HUBS[0];
  const [selectedHub, setSelectedHub] = useState(initialHub);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mapBoxRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  // Recalculate Leaflet tile layout when entering/exiting fullscreen
  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 120);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // Allow Escape key to exit fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const mapGigs = gigs.filter((g) => g.status === 'OPEN' || g.status === 'ACTIVE');
  const acceptorsNearMe = liveUsers.filter((u) => u.name !== currentUserName);
  const totalUsersOnMap =
    mapGigs.length + acceptorsNearMe.length + (myCoords ? 1 : 0);

  useEffect(() => {
    if (!mapBoxRef.current || mapRef.current) return;

    const startLat = myCoords?.lat ?? selectedHub.lat;
    const startLng = myCoords?.lng ?? selectedHub.lon;

    const map = L.map(mapBoxRef.current, {
      center: [startLat, startLng],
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

    // 1. Your Own Live Location Pin (Dark Charcoal)
    if (myCoords?.lat && myCoords?.lng) {
      const meIcon = L.divIcon({
        className: 'genie-me-pin',
        html: `<div style="display:flex;align-items:center;gap:5px;background:#191A23;color:#B9FF66;border:2px solid #B9FF66;border-radius:999px;padding:4px 10px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,0.35);">
          <span style="width:7px;height:7px;border-radius:999px;background:#B9FF66;display:inline-block;"></span>
          <span>YOU (${currentUserName})</span>
        </div>`,
        iconSize: [120, 28],
        iconAnchor: [60, 14]
      });

      L.marker([myCoords.lat, myCoords.lng], { icon: meIcon })
        .addTo(group)
        .bindPopup(`<b>Your Live Location</b><br/>${myCoords.lat}, ${myCoords.lng}`);
    }

    // 2. Requester Student Pins (Royal Blue) for all Open / Active Gigs
    mapGigs.forEach((gig, idx) => {
      const pos =
        gig.lat && gig.lng
          ? { lat: gig.lat, lng: gig.lng }
          : offsetForIndex(selectedHub.lat, selectedHub.lon, idx + 1);

      const requesterIcon = L.divIcon({
        className: 'genie-requester-pin',
        html: `<div style="display:flex;align-items:center;gap:5px;background:#2563EB;color:#FFFFFF;border:1.5px solid #191A23;border-radius:10px;padding:4px 9px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 3px 0 #191A23;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
          <span>${gig.poster} · ₹${gig.amount}</span>
        </div>`,
        iconSize: [130, 28],
        iconAnchor: [65, 14]
      });

      L.marker([pos.lat, pos.lng], { icon: requesterIcon })
        .addTo(group)
        .bindPopup(
          `<b>Requester: ${gig.poster}</b><br/>${gig.title}<br/>${gig.pickup} → ${gig.dropoff} (₹${gig.amount})`
        );
    });

    // 3. Acceptors / Runners Near Me Pins (Lime Green)
    acceptorsNearMe.forEach((runner) => {
      const acceptorIcon = L.divIcon({
        className: 'genie-acceptor-pin',
        html: `<div style="display:flex;align-items:center;gap:5px;background:#B9FF66;color:#191A23;border:1.5px solid #191A23;border-radius:999px;padding:4px 9px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 3px 0 #191A23;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#191A23" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          <span>Runner: ${runner.name}</span>
        </div>`,
        iconSize: [120, 28],
        iconAnchor: [60, 14]
      });

      L.marker([runner.lat, runner.lng], { icon: acceptorIcon })
        .addTo(group)
        .bindPopup(`<b>Acceptor Nearby: ${runner.name}</b><br/>${runner.campus}`);
    });
  }, [selectedHub, gigs, liveUsers, myCoords, currentUserName]);

  const handleSelectHub = (hub) => {
    setSelectedHub(hub);
    mapRef.current?.flyTo([hub.lat, hub.lon], 15.2, {
      animate: true,
      duration: 0.9
    });
  };

  const handleFocusMe = () => {
    onLocateMe?.();
    if (myCoords?.lat && myCoords?.lng) {
      mapRef.current?.flyTo([myCoords.lat, myCoords.lng], 16, {
        animate: true,
        duration: 0.9
      });
    }
  };

  return (
    <section className="section-stack">
      <div className="section-header-card">
        <span className="eyebrow">LIVE CAMPUS RADAR</span>
        <h2>Users &amp; Gigs on Map</h2>
        <p>
          See live requester pins and acceptors near {selectedHub.name}.
        </p>
      </div>

      {/* Live Map User Counts */}
      <div className="map-stats-bar">
        <div className="map-stat-pill">
          <span>Users on Map</span>
          <strong>{totalUsersOnMap}</strong>
        </div>
        <div className="map-stat-pill map-stat-blue">
          <span>Requesters</span>
          <strong>{mapGigs.length}</strong>
        </div>
        <div className="map-stat-pill map-stat-lime">
          <span>Acceptors Near Me</span>
          <strong>{acceptorsNearMe.length}</strong>
        </div>
      </div>

      {/* Hub Switcher + Locate Me */}
      <div className="map-controls-row">
        <div className="chip-scroll">
          {CAMPUS_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              className={`chip ${selectedHub.id === hub.id ? 'chip-active' : ''}`}
              onClick={() => handleSelectHub(hub)}
            >
              {hub.name}
            </button>
          ))}
        </div>
        <div className="map-action-btns">
          <button type="button" className="btn-lime-sm" onClick={handleFocusMe}>
            Locate Me
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setIsFullscreen(true)}
          >
            Full Screen ⛶
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Map Card (Normal or Full Screen) */}
      <div className={`map-card ${isFullscreen ? 'map-card-fullscreen' : ''}`}>
        {isFullscreen && (
          <div className="map-fullscreen-bar">
            <span className="status-pill">
              {totalUsersOnMap} ON MAP · {mapGigs.length} REQUESTERS · {acceptorsNearMe.length} ACCEPTORS
            </span>
            <div className="map-action-btns">
              <button type="button" className="btn-lime-sm" onClick={handleFocusMe}>
                Locate Me
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setIsFullscreen(false)}
              >
                Exit Full Screen ✕
              </button>
            </div>
          </div>
        )}
        <div ref={mapBoxRef} className="leaflet-map-box" />
      </div>

      {/* Legend */}
      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot legend-blue" />
          <span>Requester Student (Gig)</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-lime" />
          <span>Acceptor / Runner Near Me</span>
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dark" />
          <span>Your Live Location</span>
        </span>
      </div>

      {/* Pinned Gigs List */}
      <div className="task-grid">
        {mapGigs.slice(0, 4).map((gig) => (
          <div key={gig.id} className="panel-card map-spot-card">
            <div className="task-top">
              <span className="category-badge">
                <PinIcon size={13} />
                <span>{gig.poster}</span>
              </span>
              <span className="price-tag">₹{gig.amount}</span>
            </div>
            <p className="task-title">{gig.title}</p>
            <div className="task-route">
              <span>
                {gig.pickup} → {gig.dropoff}
              </span>
            </div>
            <button type="button" className="btn-outline" onClick={onOpenGigs}>
              Open in Available Gigs
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
