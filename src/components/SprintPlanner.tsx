/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, User, TrendingUp, CheckSquare, Clock, Map, Target } from 'lucide-react';
import { Order } from '../types';

interface SprintPlannerProps {
  orders: Order[];
  onUpdatePIC: (orderId: string, pic: 'Bagus' | 'Dhani' | 'Syarif' | 'Chen') => void;
  onUpdateVehicle: (orderId: string, vehicle: 'Truck' | 'Bike' | 'Van') => void;
}

export default function SprintPlanner({ orders, onUpdatePIC, onUpdateVehicle }: SprintPlannerProps) {
  // SPRINT METRICS CONFIG
  const activeSprintName = "Sprint 1 Logistics Plan";
  const sprintGoals = "Asuransi Kargo, Telemetri OBD, dan Pengiriman Cold-Chain Jakarta-Bandung Sehat Tanpa Hambatan.";
  
  // Filter items in SPRINT PLANNING phase
  const planningOrders = orders.filter(o => o.orderStatus === 'PLANNING' || o.orderStatus === 'BACKLOG');

  // Count point totals
  const totalPlanningStories = planningOrders.length;
  const completedTaskCount = orders.filter(o => o.orderStatus === 'DELIVERED').length;
  const totalTaskCount = orders.length;

  const [activeTab, setActiveTab] = useState<'details' | 'flow'>('details');

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="border-b border-[#e2bfb0] pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#261812] tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#ff6b00]" /> {activeSprintName}
          </h1>
          <p className="text-xs text-[#5a4136]">Fase penugasan dispatcher armada, estimasi sisa hari, dan penentuan alat logistik sebelum pengiriman kargo dilepas ke rute jalan raya.</p>
        </div>
        <span className="px-3 py-1 bg-[#ffdbcc] text-[#a04100] hover:bg-[#fff1eb] text-xs font-black uppercase rounded-lg border border-[#e2bfb0] tracking-wider animate-pulse">
          Sprint Aktif
        </span>
      </div>

      {/* Sprint Setup Overview Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sprint Profile parameters - Span 8 */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e2bfb0] p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#a04100] uppercase tracking-wider">
            <Target className="w-4 h-4" /> Sasaran Utama &amp; Prioritas Bisnis
          </div>
          <p className="font-bold text-xs text-[#261812] leading-relaxed bg-[#fff1eb] p-4 rounded-xl border border-[#ffd2bf]">
            "{sprintGoals}"
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#fff1eb]/40 border border-[#e2bfb0] p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-[#8e7164]">Focus Area</span>
              <p className="font-bold text-xs text-[#261812] mt-1">Keamanan &amp; Efisiensi</p>
            </div>
            <div className="bg-[#fff1eb]/40 border border-[#e2bfb0] p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-[#8e7164]">Confidence Level</span>
              <p className="font-bold text-xs text-[#27ae60] mt-1">95% Success Rate</p>
            </div>
            <div className="bg-[#fff1eb]/40 border border-[#e2bfb0] p-3 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-[#8e7164]">Target Velocity</span>
              <p className="font-bold text-xs text-[#261812] mt-1">32 Points / Sprint</p>
            </div>
          </div>
        </div>

        {/* Timeline circular progress element - Span 4 */}
        <div className="lg:col-span-4 bg-[#fff1eb] rounded-2xl border border-[#e2bfb0] p-6 flex flex-col justify-between text-center min-h-[180px]">
          <div>
            <span className="text-[10px] font-bold text-[#8e7164] uppercase tracking-wider block mb-1">Durasi Terbuka</span>
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center my-2">
              {/* Simple Ring SVG */}
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="#f8ddd2" strokeWidth="8" fill="none" />
                <circle cx="48" cy="48" r="40" stroke="#ff6b00" strokeWidth="8" fill="none" strokeDasharray="251" strokeDashoffset="45" strokeLinecap="round" />
              </svg>
              <div className="text-center">
                <p className="text-xl font-black text-[#261812]">14</p>
                <p className="text-[9px] text-[#5a4136] uppercase font-bold">Hari Sisa</p>
              </div>
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-[#8e7164] font-semibold border-t border-[#ffd2bf] pt-2">
            <span>Mulai: 21 Juni 2026</span>
            <span>Selesai: 05 Juli 2026</span>
          </div>
        </div>

      </div>

      {/* Task Queue / Assigned list */}
      <div className="bg-white rounded-2xl border border-[#e2bfb0] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#ffeae1] pb-3">
          <div>
            <h3 className="font-bold text-sm text-[#261812]">Antrian Penugasan Kargo Klien</h3>
            <p className="text-[10.5px] text-[#5a4136]">Konfigurasikan kendaraan logistik dan pilih dispatcher kargo kustom Anda sebelum pemberangkatan.</p>
          </div>
          <span className="text-xs font-mono font-bold text-[#a04100] bg-[#ffdbcc] px-2 py-0.5 rounded-full">
            {totalPlanningStories} Kargo Menunggu Plan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#e2bfb0] text-[10px] text-[#8e7164] font-bold uppercase tracking-wider">
                <th className="py-2.5">Klien &amp; Info Kargo</th>
                <th className="py-2.5">Asal Hub Keberangkatan</th>
                <th className="py-2.5">Alat Transportasi</th>
                <th className="py-2.5">Dispatcher PIC</th>
                <th className="py-2.5 text-center">Beban Estimasi</th>
                <th className="py-2.5 text-right">Tahap Pengiriman</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffeae1] text-xs">
              {planningOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#fffbf9]">
                  <td className="py-3">
                    <p className="font-bold text-[#261812]">{o.customerName}</p>
                    <span className="text-[10px] text-[#8e7164] font-mono">{o.id} | {o.items.length === 0 ? "Manual Internal Story" : `${o.items.length} item`}</span>
                  </td>
                  <td className="py-3 font-semibold text-[#5a4136]">
                    {o.routeFrom}
                  </td>
                  <td className="py-3">
                    <select
                      value={o.vehicleType}
                      onChange={(e) => onUpdateVehicle(o.id, e.target.value as any)}
                      className="bg-[#fff1eb] border-none text-[11px] font-bold text-[#261812] rounded px-2 py-1 focus:outline-none"
                    >
                      <option value="Truck">🚛 Heavy Truck</option>
                      <option value="Van">🚐 Transport Van</option>
                      <option value="Bike">🛵 Motor Courier</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <select
                      value={o.picName}
                      onChange={(e) => onUpdatePIC(o.id, e.target.value as any)}
                      className="bg-[#fff1eb] border-none text-[11px] font-bold text-[#a04100] rounded px-2 py-1 focus:outline-none"
                    >
                      <option value="Bagus">Bagus (Lead)</option>
                      <option value="Dhani">Dhani (Senior)</option>
                      <option value="Syarif">Syarif (Routes Analyst)</option>
                      <option value="Chen">Chen (Local Ops)</option>
                    </select>
                  </td>
                  <td className="py-3 text-center font-mono font-bold text-[#261812]">
                    {o.estimationDays} Points
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-[10px] font-extrabold uppercase bg-[#f8ddd2] text-[#ff6b00] px-2 py-1 rounded">
                      {o.orderStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {planningOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#8e7164]">
                    Semua kargo penugasan telah diterbangkan dan dalam pengiriman aktif!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
