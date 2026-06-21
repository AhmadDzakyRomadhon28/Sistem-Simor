/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertTriangle, Search, Sliders, Layers, ZoomIn, ZoomOut, Compass, RefreshCw } from 'lucide-react';
import { Order, ActivityLog, FleetStats } from '../types';

interface LiveMapProps {
  orders: Order[];
  activities: ActivityLog[];
  stats: FleetStats;
  onSelectOrder?: (order: Order) => void;
}

export default function LiveMap({ orders, activities, stats, onSelectOrder }: LiveMapProps) {
  const [zoom, setZoom] = useState<number>(1.2);
  const [activeLayer, setActiveLayer] = useState<'standard' | 'satellite' | 'dark'>('standard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'truck' | 'bike' | 'van' | 'alerts'>('all');
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Filter vehicles based on search and type
  const activeDispatches = orders.filter(o => o.orderStatus === 'DISPATCHED' || o.orderStatus === 'PLANNING');

  // Animated positions of mock vehicles on the map
  const [tickerOffset, setTickerOffset] = useState<number>(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerOffset(prev => (prev + 0.5) % 100);
    }, 120);
    return () => clearInterval(interval);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - mapOffset.x, y: e.clientY - mapOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setMapOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Preset vehicular node coordinates to map on the SVG viewbox (1000x800)
  const vehicleNodes = [
    { id: 'TRK-VEH-1', orderId: 'SIM-89211', label: 'SIM-89211', type: 'Van', x: 280, y: 350, speed: 45, status: 'En Route', progress: 54, driver: 'Rudi Wahyudi', route: 'Surabaya → Solo', alert: false },
    { id: 'TRK-VEH-2', orderId: 'SIM-89220', label: 'SIM-89220', type: 'Van', x: 620, y: 220, speed: 52, status: 'On Schedule', progress: 30, driver: 'Dedi Wijaya', route: 'Semarang → Jogja', alert: false },
    { id: 'TRK-VEH-3', label: 'SIM-4412', type: 'Truck', x: 420, y: 510, speed: 12, status: 'Delayed • Traffic Heavy', progress: 15, driver: 'S. Chen', route: 'Jakarta → Bandung', alert: true },
    { id: 'TRK-VEH-4', label: 'SIM-8821', type: 'Truck', x: 750, y: 460, speed: 40, status: 'On Schedule', progress: 85, driver: 'J. Doe', route: 'Medan → Binjai', alert: false },
    { id: 'TRK-VEH-5', label: 'SIM-9904', type: 'Bike', x: 190, y: 180, speed: 38, status: 'Fast Courier', progress: 92, driver: 'M. Syarif', route: 'Jakarta Hub', alert: false },
  ];

  // Map simulated order dispatches also dynamically
  const dynamicVehicles = activeDispatches.map((order, idx) => {
    // Generate positions based on order tracking code hashes to look real
    const hash = order.id.split('-')[1] ? parseInt(order.id.split('-')[1]) : idx * 117;
    const x = 150 + (hash % 680);
    const y = 120 + ((hash * 7) % 480);
    return {
      id: `DYN-${order.id}`,
      orderId: order.id,
      label: order.id,
      type: order.vehicleType,
      x,
      y,
      speed: order.vehicleType === 'Bike' ? 35 : 48,
      status: 'In Transit',
      progress: order.orderStatus === 'DISPATCHED' ? 65 : 10,
      driver: order.picName,
      route: `${order.routeFrom} → ${order.routeTo}`,
      alert: order.priority === 'HIGH' && order.orderStatus === 'PLANNING'
    };
  });

  const allVehicles = [...vehicleNodes];
  // append dynamic orders that are transit/planning, excluding overlaps
  dynamicVehicles.forEach(dv => {
    if (!allVehicles.some(v => v.orderId === dv.orderId)) {
      allVehicles.push(dv);
    }
  });

  const filteredVehicles = allVehicles.filter(v => {
    const matchesSearch = v.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          v.driver.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          v.route.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterType === 'all') return true;
    if (filterType === 'truck' && v.type.toLowerCase() === 'truck') return true;
    if (filterType === 'bike' && v.type.toLowerCase() === 'bike') return true;
    if (filterType === 'van' && v.type.toLowerCase() === 'van') return true;
    if (filterType === 'alerts' && v.alert) return true;
    return false;
  });

  const selectedVehicleData = allVehicles.find(v => v.id === selectedVehicle);

  const handleResetLocation = () => {
    setMapOffset({ x: 0, y: 0 });
    setZoom(1.2);
    setSelectedVehicle(null);
  };

  return (
    <div id="simor-live-monitoring" className="flex flex-col h-[calc(100vh-140px)] relative overflow-hidden bg-[#faf8f6] rounded-2xl border border-[#e2bfb0] shadow-md transition-all">
      {/* Top Search & Filter Bar */}
      <div className="absolute top-4 left-4 z-40 flex flex-wrap gap-2 items-center bg-white/95 backdrop-blur-md p-2 rounded-xl shadow-lg border border-[#e2bfb0] max-w-sm sm:max-w-md w-auto">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8e7164] w-4 h-4" />
          <input
            type="text"
            placeholder="Cari armada, driver, rute..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-[#fff1eb] border-none rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#ff6b00]"
          />
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setFilterType(filterType === 'alerts' ? 'all' : 'alerts')}
            className={`p-2 rounded-lg transition-colors border ${filterType === 'alerts' ? 'bg-[#ffdad6] border-[#ba1a1a] text-[#ba1a1a]' : 'hover:bg-[#fff1eb] border-transparent text-[#5f5e5e]'}`}
            title="Saring Alaram / Traffic"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const types: Array<'all'|'truck'|'bike'|'van'> = ['all', 'truck', 'van', 'bike'];
              const nextIndex = (types.indexOf(filterType as any) + 1) % types.length;
              setFilterType(types[nextIndex]);
            }}
            className="px-2.5 py-1.5 border border-[#e2bfb0] hover:bg-[#fff1eb] rounded-lg text-xs font-bold text-[#a04100] transition-all capitalize"
          >
            {filterType === 'all' ? 'Semua Armada' : filterType}
          </button>
        </div>
      </div>

      {/* Map Layers Selector Widget */}
      <div className="absolute top-4 right-4 z-40 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-[#e2bfb0] flex flex-col p-1 gap-1">
        <button
          onClick={() => setActiveLayer('standard')}
          className={`p-2 rounded-lg text-xs font-bold transition-all ${activeLayer === 'standard' ? 'bg-[#ff6b00] text-white' : 'text-[#8e7164] hover:bg-[#fff1eb]'}`}
          title="Peta Vektor Jalan"
        >
          <Compass className="w-4 h-4" />
        </button>
        <button
          onClick={() => setActiveLayer('dark')}
          className={`p-2 rounded-lg text-xs font-bold transition-all ${activeLayer === 'dark' ? 'bg-[#261812] text-white' : 'text-[#8e7164] hover:bg-[#fff1eb]'}`}
          title="Peta Malam Gelap"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {/* Canvas Simulated Map Container */}
      <div 
        className="w-full h-full cursor-grab active:cursor-grabbing overflow-hidden outline-none select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          backgroundColor: activeLayer === 'dark' ? '#18110e' : '#fff8f6',
          backgroundImage: activeLayer === 'dark' 
            ? 'radial-gradient(#3d2d26 1.5px, transparent 1.5px)' 
            : 'radial-gradient(#e2bfb0 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px'
        }}
      >
        <div
          className="w-full h-full origin-center transition-all duration-75"
          style={{
            transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${zoom})`,
          }}
        >
          <svg className="w-[1000px] h-[750px] pointer-events-none" viewBox="0 0 1000 750">
            {/* Background routes path layout */}
            <g stroke={activeLayer === 'dark' ? '#3d2d26' : '#e2bfb0'} strokeWidth="2.5" fill="none" opacity="0.45">
              {/* Massive Metropolitan Highway Network */}
              <path d="M 50,150 L 950,150" />
              <path d="M 50,380 L 950,380" />
              <path d="M 50,600 L 950,600" />
              <path d="M 200,50 L 200,700" />
              <path d="M 500,50 L 500,700" />
              <path d="M 800,50 L 800,700" />
              
              {/* Diagonal Overpass interchanges */}
              <path d="M 120,80 C 350,140 450,250 620,380" />
              <path d="M 880,80 C 700,280 400,450 180,680" />
              <path d="M 180,500 Q 320,380 500,500 T 850,650" />
              <path d="M 50,60 C 250,500 750,100 950,550" />
            </g>

            {/* Glowing active route line tracking (if selected) */}
            {selectedVehicleData && (
              <g fill="none">
                {/* Active highlighted highway path with glowing filter */}
                <path 
                  d={`M ${selectedVehicleData.x - 200} ${selectedVehicleData.y - 120} Q ${selectedVehicleData.x - 50} ${selectedVehicleData.y - 40} ${selectedVehicleData.x} ${selectedVehicleData.y} T ${selectedVehicleData.x + 220} ${selectedVehicleData.y + 110}`}
                  stroke="#ff6b00" 
                  strokeWidth="6" 
                  strokeLinecap="round"
                  opacity="0.2"
                />
                <path 
                  d={`M ${selectedVehicleData.x - 200} ${selectedVehicleData.y - 120} Q ${selectedVehicleData.x - 50} ${selectedVehicleData.y - 40} ${selectedVehicleData.x} ${selectedVehicleData.y} T ${selectedVehicleData.x + 220} ${selectedVehicleData.y + 110}`}
                  stroke="#ffeae1" 
                  strokeWidth="2"
                  strokeDasharray="6,6"
                  strokeLinecap="round"
                />
                
                {/* Visual checkpoints of the delivery route */}
                <circle cx={selectedVehicleData.x - 200} cy={selectedVehicleData.y - 120} r="5" fill="#a04100" />
                <circle cx={selectedVehicleData.x + 220} cy={selectedVehicleData.y + 110} r="5" fill="#27ae60" />
              </g>
            )}

            {/* Simulated target pins */}
            <g fill={activeLayer === 'dark' ? '#ffeae1' : '#ffb693'} stroke="#a04100" strokeWidth="1" opacity="0.75">
              <circle cx="500" cy="150" r="4" />
              <circle cx="200" cy="380" r="4" />
              <circle cx="800" cy="380" r="4" />
              <circle cx="500" cy="600" r="4" />
            </g>

            {/* Active Moving Vehicle Nodes */}
            {filteredVehicles.map((vehicle) => {
              const isSelected = selectedVehicle === vehicle.id;
              // Calculate animate floating motion
              const animateY = Math.sin((tickerOffset * Math.PI) / 25 + parseInt(vehicle.id.replace(/\D/g, '0') || '1') * 0.5) * 4;
              
              return (
                <g 
                  key={vehicle.id} 
                  transform={`translate(${vehicle.x}, ${vehicle.y + animateY})`}
                  className="cursor-pointer pointer-events-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVehicle(isSelected ? null : vehicle.id);
                  }}
                >
                  {/* Outer Pulsing Radar Ring */}
                  <circle 
                    cx="0" 
                    cy="0" 
                    r={isSelected ? "18" : "11"} 
                    fill={vehicle.alert ? "#ba1a1a" : "#ff6b00"} 
                    opacity={isSelected ? "0.3" : "0.15"}
                    className="pulse-marker"
                  />
                  
                  {/* Smaller core indicator */}
                  <circle 
                    cx="0" 
                    cy="0" 
                    r={isSelected ? "9" : "7.5"} 
                    fill={vehicle.alert ? "#ba1a1a" : "#ff6b00"} 
                    stroke="#ffffff" 
                    strokeWidth="1.5"
                    className="shadow-md transition-all duration-300 transform hover:scale-125"
                  />

                  {/* Vehicle directional indicator arrowhead inside center */}
                  <g transform="rotate(45)" stroke="#ffffff" strokeWidth="1.5" fill="none">
                    <polyline points="-2.5,1 0,-3 2.5,1" />
                  </g>
                  
                  {/* Micro label identifier */}
                  <text 
                    y="18" 
                    textAnchor="middle" 
                    className="text-[9px] font-bold fill-[#261812] select-none pointer-events-none filter drop-shadow-sm"
                    style={{ fill: activeLayer === 'dark' ? '#ffeae1' : '#261812' }}
                  >
                    {vehicle.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Floating Left Panel Widget: Selected details / Activities */}
      <div className="absolute bottom-4 left-4 z-40 max-w-[290px] sm:max-w-xs w-full flex flex-col gap-3">
        {selectedVehicleData ? (
          /* High clarity Floating Detail Card for selected fleet transit */
          <div className="bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-xl border border-[#ff6b00] flex flex-col animate-[fadeIn_0.2s_ease-out]">
            <div className="flex justify-between items-start border-b border-[#e2bfb0] pb-2 mb-2">
              <div>
                <span className="text-[10px] font-bold text-[#ff6b00] bg-[#ffdbcc] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {selectedVehicleData.type}
                </span>
                <h4 className="font-bold text-sm text-[#261812] mt-1">Armada {selectedVehicleData.label}</h4>
              </div>
              <button 
                onClick={() => setSelectedVehicle(null)} 
                className="text-xs text-[#8e7164] hover:text-[#ff6b00] font-semibold"
              >
                Tutup
              </button>
            </div>
            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#5a4136]">Rute:</span>
                <span className="font-bold text-[#261812] text-right">{selectedVehicleData.route}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5a4136]">Driver / PIC:</span>
                <span className="font-semibold text-[#261812]">{selectedVehicleData.driver}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5a4136]">Kecepatan:</span>
                <span className="font-mono text-[#a04100] font-bold">{selectedVehicleData.speed} KM/H</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5a4136]">Estimasi Progress:</span>
                <span className="font-bold text-[#27ae60]">{selectedVehicleData.progress}%</span>
              </div>
              <div className="w-full bg-[#f8ddd2] h-1.5 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-[#ff6b00] h-full rounded-full transition-all duration-300" 
                  style={{ width: `${selectedVehicleData.progress}%` }}
                ></div>
              </div>
              <p className="text-[10.5px] italic text-[#ff6b00] border-t border-[#ffeae1] pt-1.5 mt-1">
                📍 {selectedVehicleData.status}
              </p>
            </div>
          </div>
        ) : (
          /* Default Fleet Status summary + Recent activities list */
          <div className="bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-xl border border-[#e2bfb0] flex flex-col max-h-[300px] overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a4136] flex items-center justify-between border-b border-[#ffeae1] pb-1.5 mb-2">
              <span>Aktivitas Pengiriman</span>
              <span className="flex items-center gap-1 text-[10px] text-[#ff6b00] animate-pulse">
                <span className="w-1.5 h-1.5 bg-[#ff6b00] rounded-full"></span> LIVE
              </span>
            </h3>
            <div className="space-y-2 overflow-y-auto pr-1 customize-scrollbar max-h-[220px]">
              {activities.slice(0, 4).map((act) => {
                const borderClass = act.type === 'critical' ? 'border-l-4 border-l-[#ba1a1a]' : 'border-l-4 border-l-[#ff6b00]';
                const bgClass = act.type === 'success' ? 'bg-[#fff1eb]' : 'bg-white';
                return (
                  <div 
                    key={act.id} 
                    className={`p-2 rounded-lg ${bgClass} border border-[#e2bfb0] ${borderClass} shadow-xs hover:border-[#ff6b00] transition-all cursor-pointer`}
                    onClick={() => {
                      // Attempt to matching orders and set offset view
                      const matched = allVehicles.find(v => v.orderId === act.title.match(/#SIM-\d+/)?.[0]?.replace('#', ''));
                      if (matched) {
                        setSelectedVehicle(matched.id);
                        setMapOffset({ x: -matched.x * 0.8, y: -matched.y * 0.8 });
                        setZoom(1.5);
                      }
                    }}
                  >
                    <p className={`text-[11px] font-bold ${act.type === 'critical' ? 'text-[#ba1a1a]' : 'text-[#261812]'}`}>
                      {act.title}
                    </p>
                    <p className="text-[10px] text-[#5a4136] line-clamp-2">{act.description}</p>
                    <span className="text-[9px] text-[#8e7164] opacity-75 block text-right mt-1">{act.timeAgo}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Right Map Controls Widget */}
      <div className="absolute right-4 bottom-4 z-40 flex flex-col gap-2">
        <div className="flex flex-col bg-white border border-[#e2bfb0] rounded-lg shadow-xl overflow-hidden">
          <button 
            type="button"
            onClick={() => setZoom(prev => Math.min(prev + 0.2, 3))}
            className="p-2.5 hover:bg-[#fff5f2] border-b border-[#e2bfb0] text-[#a04100] transition-colors"
            title="Perbesar"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            type="button"
            onClick={() => setZoom(prev => Math.max(prev - 0.2, 0.5))}
            className="p-2.5 hover:bg-[#fff5f2] text-[#a04100] transition-colors"
            title="Perkecil"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
        <button 
          type="button"
          onClick={handleResetLocation}
          className="bg-white p-2.5 border border-[#e2bfb0] rounded-lg shadow-xl hover:bg-[#fff5f2] text-[#ff6b00] transition-colors flex items-center justify-center"
          title="Reset Lokasi"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Ground Control Active Route Bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-full shadow-2xl border border-[#ffdbcc] flex items-center gap-4 text-xs font-semibold">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b00] animate-ping"></span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#a04100]">TERHUBUNG</span>
        </div>
        <div className="h-4 w-px bg-[#e2bfb0]"></div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-[#ff6b00]" />
            <span className="font-bold text-[#261812]">{stats.truckCount}</span>
            <span className="text-[10px] text-[#5a4136]">Truk</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#ff6b00]" />
            <span className="font-bold text-[#261812]">{stats.bikeCount}</span>
            <span className="text-[10px] text-[#5a4136]">Motor / Kurir</span>
          </div>
          <div className="flex items-center gap-1 text-[#ba1a1a]">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="font-bold">{stats.alertCount}</span>
            <span className="text-[10px] text-[#5a4136]">Alert</span>
          </div>
        </div>
      </div>
    </div>
  );
}
