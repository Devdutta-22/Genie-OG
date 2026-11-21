import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import L from 'leaflet';
import {
  MapPin,
  Users,
  Clock,
  ArrowRight,
  Search,
  Navigation,
  Crosshair,
  Layers,
  Sparkles
} from 'lucide-react';

const CAMPUS_PLACES = [
  {
    id: 'kp3',
    name: 'Knowledge Park 3',
    tag: 'Greater Noida',
    lat: 28.4635,
    lon: 77.4950,
    activeRunners: 84,
    avgTime: '10-15 min',
    popularHubs: 'Hostel A & B, Central Xerox, Cafeteria',
    badgeColor: 'bg-[#b8f900] text-black',
    runners: [
      { name: 'Rohan', task: '⚡ Heading to Hostel B', lat: 28.4680, lon: 77.4990, avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100' },
      { name: 'Pooja', task: '📦 Library Xerox', lat: 28.4595, lon: 77.4915, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
      { name: 'Arjun', task: '🛵 Gate 1 Delivery', lat: 28.4655, lon: 77.4890, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' }
    ]
  },
  {
    id: 'galgotias',
    name: 'Galgotias University',
    tag: 'Yamuna Expressway',
    lat: 28.3664,
    lon: 77.5404,
    activeRunners: 62,
    avgTime: '15-20 min',
    popularHubs: 'Block C, Gate 2, Sports Complex',
    badgeColor: 'bg-[#ff2a8d] text-white',
    runners: [
      { name: 'Meera', task: '🏃‍♀️ Delivering printout', lat: 28.3710, lon: 77.5435, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      { name: 'Aman', task: '🍔 Canteen runner', lat: 28.3620, lon: 77.5370, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
      { name: 'Sana', task: '📐 Calculator drop', lat: 28.3685, lon: 77.5460, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' }
    ]
  },
  {
    id: 'gyc',
    name: 'Gaur Yamuna City',
    tag: 'Sector 19 / 22D',
    lat: 28.3475,
    lon: 77.5580,
    activeRunners: 45,
    avgTime: '20-25 min',
    popularHubs: 'Lake Park, High Street, GYC Towers',
    badgeColor: 'bg-[#00e5ff] text-black',
    runners: [
      { name: 'Vikram', task: '🛵 Package drop', lat: 28.3520, lon: 77.5620, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100' },
      { name: 'Ananya', task: '☕ Cafe run', lat: 28.3430, lon: 77.5540, avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100' }
    ]
  },
  {
    id: 'parichowk',
    name: 'Pari Chowk & KCC Campus',
    tag: 'Metro & Hub Area',
    lat: 28.4722,
    lon: 77.5111,
    activeRunners: 53,
    avgTime: '12-18 min',
    popularHubs: 'KCC Institutes, Metro Station, Market',
    badgeColor: 'bg-[#c084fc] text-black',
    runners: [
      { name: 'Kabir', task: '🖨️ Lab record', lat: 28.4765, lon: 77.5150, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
      { name: 'Deepak', task: '🚲 Stationary run', lat: 28.4680, lon: 77.5070, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' }
    ]
  }
];

export function ExploreView() {
  const { currentUser, setCurrentUser, setActiveTab, showToast } = useApp();
  const [selectedPlace, setSelectedPlace] = useState(CAMPUS_PLACES[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  // Initialize interactive Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [selectedPlace.lat, selectedPlace.lon],
      zoom: 14,
      zoomControl: false,
      attributionControl: false
    });

    // Official OpenStreetMap tile layer (100% Free, NO API key required, NO watermark)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    markersGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Map markers whenever selectedPlace changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Smooth pan to selected location
    map.flyTo([selectedPlace.lat, selectedPlace.lon], 14.5, {
      animate: true,
      duration: 1.2
    });

    // 1. Add markers for ALL 4 places
    CAMPUS_PLACES.forEach((place) => {
      const isSelected = place.id === selectedPlace.id;

      const placeIcon = L.divIcon({
        className: 'custom-campus-pin',
        html: `
          <div style="
            background: ${isSelected ? '#b8f900' : '#ffffff'};
            color: #000000;
            border: 2.5px solid #000000;
            border-radius: 9999px;
            padding: 5px 12px;
            font-weight: 900;
            font-size: 12px;
            white-space: nowrap;
            box-shadow: 0 4px 14px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            gap: 5px;
            transform: scale(${isSelected ? '1.05' : '0.9'});
            transition: all 0.2s ease;
          ">
            <span>📍</span>
            <span>${place.name}</span>
          </div>
        `,
        iconSize: [140, 32],
        iconAnchor: [70, 16]
      });

      const marker = L.marker([place.lat, place.lon], { icon: placeIcon })
        .addTo(group)
        .on('click', () => {
          setSelectedPlace(place);
        });

      if (isSelected) {
        marker.bindPopup(`
          <div style="font-family: inherit; font-size: 12px; line-height: 1.4; color: #000; min-width: 140px;">
            <b style="font-size: 13px; display: block; color: #000;">${place.name}</b>
            <span style="color: #64748b; font-size: 11px;">📍 ${place.tag}</span><br/>
            <span style="font-weight: 800; color: #16a34a;">⚡ ${place.activeRunners} students active</span><br/>
            <span style="font-weight: 700;">⏱ ETA: ${place.avgTime}</span>
          </div>
        `).openPopup();
      }
    });

    // 2. Add Live Student Runner Markers around the selected campus
    selectedPlace.runners.forEach((runner) => {
      const runnerIcon = L.divIcon({
        className: 'custom-runner-pin',
        html: `
          <div style="
            background: #ff2a8d;
            color: #ffffff;
            border: 2px solid #000000;
            border-radius: 9999px;
            padding: 3px 9px;
            font-weight: 900;
            font-size: 10px;
            white-space: nowrap;
            box-shadow: 0 3px 10px rgba(255,42,141,0.5);
            display: flex;
            align-items: center;
            gap: 4px;
          ">
            <span style="display:inline-block; width:6px; height:6px; border-radius:9999px; background:#b8f900;"></span>
            <span>🏃 ${runner.name}</span>
          </div>
        `,
        iconSize: [85, 26],
        iconAnchor: [42, 13]
      });

      L.marker([runner.lat, runner.lon], { icon: runnerIcon })
        .addTo(group)
        .bindPopup(`
          <div style="font-family: inherit; font-size: 11px; color: #000;">
            <b>${runner.name} (Student Runner)</b><br/>
            <span>${runner.task}</span>
          </div>
        `);
    });
  }, [selectedPlace]);

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedPlace.lat, selectedPlace.lon], 15, {
        animate: true,
        duration: 0.8
      });
    }
  };

  const handleSelectCampus = (place) => {
    setSelectedPlace(place);
    setCurrentUser((prev) => ({
      ...prev,
      campus: place.name
    }));
    showToast(`Campus switched to ${place.name}!`, 'success');
  };

  const filteredPlaces = CAMPUS_PLACES.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full space-y-3.5 select-none pb-24">
      {/* Header */}
      <div className="space-y-0.5">
        <span className="text-xs font-black uppercase tracking-wider text-[#ff2a8d]">
          LIVE CAMPUS MAP &amp; HUBS
        </span>
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
            Explore Places
          </h2>
          <span className="text-xs font-bold text-slate-500">
            {CAMPUS_PLACES.length} active zones
          </span>
        </div>
      </div>

      {/* Interactive Map Card */}
      <div className="relative w-full h-64 sm:h-72 rounded-[24px] border-[2.5px] border-black overflow-hidden shadow-sm">
        {/* Map Container */}
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Top-Left Live Tracking Badge */}
        <div className="absolute top-3 left-3 z-10 bg-black/85 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1.5 shadow-md">
          <span className="w-2 h-2 rounded-full bg-[#b8f900] animate-pulse" />
          <span>LIVE RUNNER GPS</span>
        </div>

        {/* Top-Right Recenter Button */}
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter Map"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white hover:bg-slate-100 border-2 border-black flex items-center justify-center text-black shadow-md cursor-pointer transition-transform active:scale-95"
        >
          <Crosshair className="w-4 h-4 stroke-[2.4]" />
        </button>

        {/* Bottom Floating Info Pill on Map */}
        <div className="absolute bottom-3 left-3 right-3 z-10 bg-white/95 backdrop-blur-md rounded-2xl border-2 border-black p-2.5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#b8f900] text-black border border-black flex items-center justify-center font-black">
              📍
            </div>
            <div>
              <div className="text-xs font-black text-black leading-tight">
                {selectedPlace.name}
              </div>
              <div className="text-[10px] font-bold text-slate-500">
                {selectedPlace.activeRunners} runners · ETA {selectedPlace.avgTime}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCurrentUser((prev) => ({ ...prev, campus: selectedPlace.name }));
              showToast(`Active campus set to ${selectedPlace.name}`, 'success');
              setActiveTab('home');
            }}
            className="bg-black hover:bg-slate-800 text-white font-black text-[11px] px-3 py-1.5 rounded-full flex items-center gap-1 shadow-xs cursor-pointer transition-transform active:scale-95"
          >
            <span>Set Campus</span>
            <ArrowRight className="w-3 h-3 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Campus Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Knowledge Park, Galgotias, Gaur Yamuna..."
          className="w-full bg-white rounded-full border-2 border-black pl-10 pr-4 py-2 text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#b8f900] shadow-xs"
        />
      </div>

      {/* 4 Places List */}
      <div className="space-y-3 pt-1">
        {filteredPlaces.map((place) => {
          const isSelected = selectedPlace.id === place.id;
          const isCurrentCampus = currentUser.campus === place.name;

          return (
            <div
              key={place.id}
              onClick={() => setSelectedPlace(place)}
              className={`w-full bg-white rounded-[24px] border-[2.5px] border-black p-4 shadow-sm hover:shadow-md transition-all space-y-3 cursor-pointer ${
                isSelected ? 'ring-2 ring-[#b8f900] bg-lime-50/20' : ''
              }`}
            >
              {/* Top Row: Place Name + Tag */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base text-black leading-snug">
                      {place.name}
                    </h3>
                    {isCurrentCampus && (
                      <span className="bg-[#b8f900] text-black font-black text-[9px] px-2 py-0.5 rounded-full border border-black">
                        CURRENT
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    📍 {place.tag}
                  </span>
                </div>

                <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border border-black shadow-xs ${place.badgeColor}`}>
                  {place.avgTime}
                </div>
              </div>

              {/* Stats & Hubs */}
              <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-black shrink-0" />
                  <span>{place.activeRunners} active runners</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-black shrink-0" />
                  <span>{place.avgTime} delivery</span>
                </div>
              </div>

              <div className="text-[11px] font-medium text-slate-500 truncate">
                ⚡ Hotspots: {place.popularHubs}
              </div>

              {/* Action Buttons */}
              <div className="pt-1 flex items-center justify-between border-t border-dashed border-slate-300">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlace(place);
                    handleRecenter();
                  }}
                  className="text-xs font-black text-black hover:text-[#ff2a8d] flex items-center gap-1 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Fly to on Map</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectCampus(place);
                    setActiveTab('home');
                  }}
                  className="bg-black hover:bg-slate-800 text-white font-black text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  <span>Set Campus</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExploreView;