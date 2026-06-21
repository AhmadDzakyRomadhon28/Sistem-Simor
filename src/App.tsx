/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Layers, MapPin, BarChart2, Calendar, User, ShoppingBag, Settings, Bell, Compass, ShieldAlert, LogOut, Moon } from 'lucide-react';
import { Order, EmailLog, FleetStats, ActivityLog } from './types';
import { initialOrders, initialActivities, initialFuelHistory } from './data/mockData';

// Component imports
import CatalogView from './components/CatalogView';
import LiveMap from './components/LiveMap';
import AdminBacklog from './components/AdminBacklog';
import SprintPlanner from './components/SprintPlanner';
import ReportsView from './components/ReportsView';

export default function App() {
  // Mode selection: 'customer' or 'admin' 
  const [appMode, setAppMode] = useState<'customer' | 'admin'>('customer');
  
  // Admin selected tab: 'backlog' | 'sprint' | 'map' | 'reports'
  const [adminTab, setAdminTab] = useState<'backlog' | 'sprint' | 'map' | 'reports'>('backlog');

  // Unified State
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activities, setActivities] = useState<ActivityLog[]>(initialActivities);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);

  // Telemetry alerts & statistics
  const [fleetStats, setFleetStats] = useState<FleetStats>({
    activeRoutes: 124,
    onTimePercentage: 94,
    truckCount: 42,
    bikeCount: 82,
    alertCount: 3
  });

  // Automatically seed first-time email log for simulated onboarding
  useEffect(() => {
    const onboardingLogs: EmailLog[] = [
      {
        id: "EMAIL-001",
        orderId: "SIM-89210",
        to: "andi.saputra@telkom.com",
        subject: "[SIMOR] Terima Kasih - Pembayaran Sukses #SIM-89210",
        body: "Halo Andi,\n\nPembayaran logistik Anda sebesar Rp 3,250,000 telah divalidasi dan barang dinyatakan sukses terkirim.",
        sentAt: "10:02 AM",
        icon: "check_circle"
      }
    ];
    setEmailLogs(onboardingLogs);
  }, []);

  // Shared state handlers
  const handleAddOrder = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);

    // Append standard logs
    const activeLog: ActivityLog = {
      id: `ACT-${Math.floor(Math.random() * 90000)}`,
      type: 'info',
      title: `Checkout Sukses: Pesanan #${newOrder.id}`,
      description: `Kargo klien ${newOrder.customerName} didaftarkan ke Backlog (${newOrder.routeFrom} → ${newOrder.routeTo})`,
      timeAgo: 'Just Now'
    };
    setActivities(prev => [activeLog, ...prev]);
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: any) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          orderStatus: nextStatus,
          completedAt: nextStatus === 'DELIVERED' ? new Date().toISOString() : o.completedAt
        };
      }
      return o;
    }));

    // Trigger map/timeline update activities
    const statusText = nextStatus === 'DELIVERED' ? 'Telah Diterima' : nextStatus === 'DISPATCHED' ? 'Mulai Diberangkatkan' : 'Sprint Planning';
    const activeLog: ActivityLog = {
      id: `ACT-${Math.floor(Math.random() * 90000)}`,
      type: nextStatus === 'DELIVERED' ? 'success' : 'info',
      title: `Armada Pesanan #${orderId} Diperbarui`,
      description: `Status logistik dipindah menuju ${statusText}. Email pemberitahuan dialirkan instan.`,
      timeAgo: 'Just Now'
    };
    setActivities(prev => [activeLog, ...prev]);
  };

  const handleUpdatePIC = (orderId: string, pic: any) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, picName: pic };
      }
      return o;
    }));
  };

  const handleUpdateVehicle = (orderId: string, vehicle: any) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, vehicleType: vehicle };
      }
      return o;
    }));
  };

  const handleAddEmailLog = (log: EmailLog) => {
    setEmailLogs(prev => [...prev, log]);
  };

  return (
    <div className="min-h-screen bg-[#fffcfb] text-[#261812] font-sans antialiased">
      {/* Visual Workspace Super Header */}
      <header className="bg-white border-b border-[#e2bfb0] sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ff6b00] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md tracking-wider">
              S
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-[#261812] uppercase flex items-center gap-1.5">
                SIMOR <span className="text-xs bg-[#ffdbcc] text-[#a04100] px-1.5 py-0.5 rounded font-black tracking-widest leading-none">LOGISTICS</span>
              </span>
              <p className="text-[10.5px] text-[#8e7164] font-medium leading-none mt-1">Smart Freight Catalog &amp; Monitoring Suite</p>
            </div>
          </div>

          {/* Mode Switcher Block */}
          <div className="flex items-center gap-2 bg-[#fff1eb] border border-[#ffdbcc] p-1.5 rounded-2xl shadow-inner">
            <button
              onClick={() => setAppMode('customer')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                appMode === 'customer' 
                  ? 'bg-[#ff6b00] text-white shadow-md' 
                  : 'text-[#8e7164] hover:text-[#ff6b00]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Catalog Storefront &amp; Tracker</span>
            </button>
            <button
              onClick={() => {
                setAppMode('admin');
                setAdminTab('backlog');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                appMode === 'admin' 
                  ? 'bg-[#261812] text-white shadow-md' 
                  : 'text-[#8e7164] hover:text-[#261812]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>SIMOR Admin Desk</span>
            </button>
          </div>

          {/* Header Controls */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#fff1eb] px-3 py-1.5 rounded-full border border-[#e2bfb0]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#27ae60] animate-pulse"></span>
              <span className="text-[10px] font-bold text-[#a04100] tracking-wider uppercase">Live Link Active</span>
            </div>
          </div>

        </div>
      </header>

      {/* Admin Dashboard Sidebar Toggle Navigation (Only in 'admin' mode) */}
      {appMode === 'admin' && (
        <div className="bg-[#fff1eb] border-b border-[#e2bfb0] py-2">
          <div className="max-w-7xl mx-auto px-4 flex flex-wrap gap-2.5">
            <button
              onClick={() => setAdminTab('backlog')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 ${
                adminTab === 'backlog'
                  ? 'bg-[#261812] text-white border-[#ff6b00]'
                  : 'hover:bg-white text-[#8e7164] border-transparent'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Product Backlog</span>
            </button>
            <button
              onClick={() => setAdminTab('sprint')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 ${
                adminTab === 'sprint'
                  ? 'bg-[#261812] text-white border-[#ff6b00]'
                  : 'hover:bg-white text-[#8e7164] border-transparent'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Sprint Planning</span>
            </button>
            <button
              onClick={() => setAdminTab('map')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 ${
                adminTab === 'map'
                  ? 'bg-[#261812] text-white border-[#ff6b00]'
                  : 'hover:bg-white text-[#8e7164] border-transparent'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Live Radar Tracking</span>
            </button>
            <button
              onClick={() => setAdminTab('reports')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 ${
                adminTab === 'reports'
                  ? 'bg-[#261812] text-white border-[#ff6b00]'
                  : 'hover:bg-white text-[#8e7164] border-transparent'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Fuel Reports</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Render Customer storefront */}
        {appMode === 'customer' && (
          <CatalogView 
            orders={orders} 
            onAddOrder={handleAddOrder} 
            emailLogs={emailLogs}
            onAddEmailLog={handleAddEmailLog}
          />
        )}

        {/* Render different admin workspaces */}
        {appMode === 'admin' && (
          <div className="animate-[fadeIn_0.2s_ease-out]">
            {adminTab === 'backlog' && (
              <AdminBacklog 
                orders={orders} 
                onUpdateOrderStatus={handleUpdateOrderStatus} 
                onAddOrder={handleAddOrder}
                onAddEmailLog={handleAddEmailLog}
              />
            )}
            {adminTab === 'sprint' && (
              <SprintPlanner 
                orders={orders} 
                onUpdatePIC={handleUpdatePIC} 
                onUpdateVehicle={handleUpdateVehicle} 
              />
            )}
            {adminTab === 'map' && (
              <LiveMap 
                orders={orders} 
                activities={activities} 
                stats={fleetStats} 
              />
            )}
            {adminTab === 'reports' && (
              <ReportsView />
            )}
          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-[#e2bfb0] bg-white py-6 mt-16 text-center text-xs text-[#8e7164] space-y-1">
        <p className="font-bold text-[#261812]">© 2026 PT SIMOR Logistik Digital Indonesia Tbk.</p>
        <p>Aplikasi monitoring, pelacakan rute kargo &amp; asuransi pengiriman tersinkronisasi multiplatform.</p>
      </footer>
    </div>
  );
}
