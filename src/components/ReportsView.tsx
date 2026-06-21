/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TrendingUp, Award, Zap, AlertTriangle, ShieldCheck, CornerDownRight, BarChart2 } from 'lucide-react';
import { FuelReportValue } from '../types';
import { initialFuelHistory } from '../data/mockData';

export default function ReportsView() {
  const [selectedMonth, setSelectedMonth] = useState<string>('Jun');

  // Hardcoded target values for efficiency milestone
  const currentSavings = 1.2; // in Billions Rp
  const targetSavings = 1.4; // in Billions Rp
  const progressPercent = Math.round((currentSavings / targetSavings) * 100);

  // Active Month Telemetries
  const currentMonthData = initialFuelHistory.find(d => d.month === selectedMonth) || initialFuelHistory[3];

  return (
    <div className="space-y-6">
      
      {/* Header Description */}
      <div className="border-b border-[#e2bfb0] pb-4">
        <h1 className="text-xl font-bold text-[#261812] tracking-tight">Laporan Efisiensi Bahan Bakar &amp; Rute</h1>
        <p className="text-xs text-[#5a4136]">Laporan kuantitatif performa armada, riwayat konsumsi liter BBM harian, rasio kilometer jarak serta ringkasan rekomendasi asisten kecerdasan buatan.</p>
      </div>

      {/* Numerical Metrics Cards Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Average Efficiency Card */}
        <div className="bg-white rounded-2xl border border-[#e2bfb0] p-5 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-[#8e7164] tracking-wider">Rata-rata Efisiensi</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#261812]">14.2 Km</span>
              <span className="text-xs text-[#a04100] font-bold">/ Liter</span>
            </div>
          </div>
          <p className="text-[10.5px] text-[#27ae60] font-bold mt-3">
            ▲ +8.1% vs Bulan Lalu (Eco-Driving Aktif)
          </p>
        </div>

        {/* Total Consumption Card */}
        <div className="bg-white rounded-2xl border border-[#e2bfb0] p-5 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-[#8e7164] tracking-wider">Total Konsumsi BBM</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#261812]">12,450</span>
              <span className="text-xs text-[#5a4136]">Litres</span>
            </div>
          </div>
          <p className="text-[10.5px] text-[#261812]/75 font-semibold mt-3">
            ▼ Terkoreksi hemat 2.1% lewat bypass rute macet
          </p>
        </div>

        {/* Saved Costs Target (Rp 1.2B / target 1.4B) */}
        <div className="bg-[#fff1eb] rounded-2xl border border-[#e2bfb0] p-5 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-[#ff6b00] tracking-wider block">Efisiensi Biaya Armada</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-[#261812]">Rp 1.2B</span>
              <span className="text-[10.5px] text-[#5a4136]">dari Rp 1.4B Target</span>
            </div>
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[10px] font-bold text-[#261812]">
              <span>Progress Keberhasilan</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="w-full bg-[#f8ddd2] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#ff6b00] h-full rounded-full transition-all duration-500" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid: Comparison Graph + Smart Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Graph comparison: Fuel vs distance - Span 8 */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e2bfb0] p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-[#ffeae1] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#261812]">Efisiensi Bulanan: Konsumsi BBM vs Jarak Rute</h3>
              <p className="text-[10.5px] text-[#5a4136]">Komparasi grafik volume bahan bakar (Litre) terhadap total kilometer rute jalan bebas hambatan.</p>
            </div>
            <div className="flex gap-1.5">
              {initialFuelHistory.map(d => (
                <button
                  key={d.month}
                  onClick={() => setSelectedMonth(d.month)}
                  className={`px-2 py-1 text-[10px] font-extrabold rounded transition-all ${selectedMonth === d.month ? 'bg-[#ff6b00] text-white' : 'text-[#8e7164] hover:bg-[#fff1eb] bg-[#fff1eb]/40'}`}
                >
                  {d.month}
                </button>
              ))}
            </div>
          </div>

          {/* High polished Interactive Vector SVG Chart representation */}
          <div className="h-64 w-full relative flex items-end justify-between pt-6 px-4">
            <div className="absolute top-0 right-0 flex gap-4 text-[10px] font-bold">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#18110e] rounded"></span> Bahan Bakar (L)</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#ff6b00] rounded"></span> Jarak Tempuh (Km)</span>
            </div>

            <div className="w-full h-full flex items-end justify-between gap-1 border-b border-[#ffd2bf] pb-1">
              {initialFuelHistory.map((d, index) => {
                // scale factor to fit inside max-height 180px
                const fuelHeight = (d.fuelLitres / 6000) * 160;
                const distHeight = (d.distanceKm / 6000) * 160;
                const isSelected = d.month === selectedMonth;

                return (
                  <div key={d.month} className="flex flex-col items-center flex-1 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-14 bg-[#18110e] text-[#ffffff] px-2 py-1 rounded text-[10px] shadow-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex flex-col z-20 text-center">
                      <span className="font-bold border-b border-white/20 pb-0.5 mb-0.5">{d.month}</span>
                      <span>BBM: {d.fuelLitres} Liter</span>
                      <span>Jarak: {d.distanceKm} Km</span>
                    </div>

                    <div className="flex items-end gap-1.5 h-44 justify-center">
                      {/* Fuel Bar */}
                      <div 
                        className={`w-4 sm:w-6 transition-all duration-500 rounded-t-sm ${isSelected ? 'bg-[#18110e]' : 'bg-[#18110e]/75 group-hover:bg-[#18110e]'}`}
                        style={{ height: `${fuelHeight}px` }}
                      ></div>
                      
                      {/* Distance Bar */}
                      <div 
                        className={`w-4 sm:w-6 transition-all duration-500 rounded-t-sm ${isSelected ? 'bg-[#ff6b00]' : 'bg-[#ff6b00]/75 group-hover:bg-[#ff6b00]'}`}
                        style={{ height: `${distHeight}px` }}
                      ></div>
                    </div>

                    <span className={`text-[10px] font-bold mt-2 ${isSelected ? 'text-[#ff6b00] underline' : 'text-[#8e7164]'}`}>
                      {d.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs bg-[#fff1eb] p-3 rounded-xl border border-[#e2bfb0]">
            <div>
              <p className="text-[10px] font-bold text-[#8e7164]">Volume BBM Terpakai ({selectedMonth}):</p>
              <h4 className="text-sm font-bold text-[#18110e]">{currentMonthData.fuelLitres.toLocaleString('id-ID')} Liter</h4>
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#8e7164]">Ekspedisi Jarak Tempuh ({selectedMonth}):</p>
              <h4 className="text-sm font-bold text-[#ff6b00]">{currentMonthData.distanceKm.toLocaleString('id-ID')} Kilometers</h4>
            </div>
          </div>
        </div>

        {/* AI Smart Assistant Insights - Span 4 */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#e2bfb0] p-6 space-y-4">
          <div className="flex items-center gap-1 border-b border-[#ffeae1] pb-3">
            <Zap className="w-5 h-5 text-[#ff6b00] fill-current" />
            <h3 className="font-bold text-sm text-[#261812]">SIMOR AI Smart Insights</h3>
          </div>

          <div className="space-y-4 text-xs">
            {/* Intel 1 */}
            <div className="border border-[#e2bfb0] p-3.5 rounded-xl bg-[#fffcfb] space-y-1">
              <span className="flex items-center gap-1 font-bold text-[#ba1a1a]">
                <AlertTriangle className="w-4 h-4" /> Anomali BBM: Jakarta-Bandung
              </span>
              <p className="text-[#5a4136] leading-relaxed">
                Terdapat lonjakan pemakaian solar sebesar 15% pada truk logistik SIM-4412 di jalur Hub JKT-01. Terjadi akibat macet parah di kilometer 14.
              </p>
            </div>

            {/* Intel 2 */}
            <div className="border border-[#e2bfb0] p-3.5 rounded-xl bg-[#fffcfb] space-y-1">
              <span className="flex items-center gap-1 font-bold text-[#27ae60]">
                <ShieldCheck className="w-4 h-4" /> Tips Hemat BBM: Eco-Driving
              </span>
              <p className="text-[#5a4136] leading-relaxed">
                Menerapkan latihan Eco-Driving bagi pengemudi motor-bike kurir berpotensi memotong biaya BBM instan rata-rata hingga 5% dalam tempo 14 hari kedepan.
              </p>
            </div>

            <div className="pt-2">
              <p className="text-[10.5px] font-bold text-[#a04100] flex items-center gap-1">
                <CornerDownRight className="w-3.5 h-3.5" /> Rekomendasi Rute Hijau :
              </p>
              <p className="text-[11px] text-[#5a4136] italic pl-4 mt-1">
                Gunakan Jalur Express Pantai Utara (Cirebon-Semarang) untuk menekan konsumsi BBM hingga 8% dibanding rute nasional.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
