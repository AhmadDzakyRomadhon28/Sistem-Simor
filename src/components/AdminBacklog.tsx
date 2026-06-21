/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, Plus, Search, Filter, AlertCircle, Clock, CheckCircle2, User, MoreVertical, Edit2 } from 'lucide-react';
import { Order, PriorityType, OrderStatusType, EmailLog } from '../types';

interface AdminBacklogProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatusType) => void;
  onAddOrder: (newOrder: Order) => void;
  onAddEmailLog: (log: EmailLog) => void;
}

export default function AdminBacklog({ orders, onUpdateOrderStatus, onAddOrder, onAddEmailLog }: AdminBacklogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | PriorityType>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New story form fields
  const [storyName, setStoryName] = useState('');
  const [storyStakeholder, setStoryStakeholder] = useState('');
  const [storyPriority, setStoryPriority] = useState<PriorityType>('MEDIUM');
  const [storyEstimate, setStoryEstimate] = useState<number>(5);

  // Active Selected Dropdown Row ID to customize status updates
  const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = 
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.routeFrom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.routeTo.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === 'all' || o.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  // Calculate Metrics from orders
  const totalStories = orders.length;
  const totalDaysEstimate = orders.reduce((total, o) => total + o.estimationDays, 0);
  const highPriorityCount = orders.filter(o => o.priority === 'HIGH').length;
  const completedCount = orders.filter(o => o.orderStatus === 'DELIVERED').length;
  const velocityPercentage = totalStories > 0 ? Math.round((completedCount / totalStories) * 100) : 0;

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyName || !storyStakeholder) return;

    const freshStoryId = `SIM-${Math.floor(10000 + Math.random() * 90000)}`;
    const newStoryOrder: Order = {
      id: freshStoryId,
      customerName: storyStakeholder,
      customerEmail: `${storyStakeholder.toLowerCase().replace(/\s+/g, '')}@internal.simor.com`,
      customerPhone: '0812-0000-0000',
      customerAddress: 'SIMOR Depot-A, Kawasan Mandiri, Jakarta',
      items: [],
      totalAmount: 0,
      paymentMethod: 'BANK_TRANSFER',
      paymentStatus: 'PAID',
      orderStatus: 'BACKLOG',
      trackingCode: `TRK-STORY-${Math.floor(100 + Math.random() * 899)}`,
      orderDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      routeFrom: 'Depot Jakarta',
      routeTo: 'Hub Bandung SB-12',
      priority: storyPriority,
      picName: 'Chen',
      vehicleType: 'Truck',
      estimationDays: storyEstimate
    };

    onAddOrder(newStoryOrder);
    setIsCreateModalOpen(false);

    // reset fields
    setStoryName('');
    setStoryStakeholder('');
    setStoryPriority('MEDIUM');
    setStoryEstimate(5);

    // Trigger instant mock internal notification log
    const internalEmail: EmailLog = {
      id: `EMAIL-${Math.floor(1000 + Math.random() * 8999)}`,
      orderId: freshStoryId,
      to: 'operations@simor-logistics.com',
      subject: `[INTERNAL-SIMOR] Backlog Terkirim: User Story ${freshStoryId}`,
      body: `PERINGATAN OPERASIONAL:\n\nUser Story Baru telah berhasil dijadwalkan ke dalam Logistical Backlog SIMOR.\n\nID: ${freshStoryId}\nStakeholder: ${storyStakeholder}\nPrioritas: ${storyPriority}\nEstimasi: ${storyEstimate} hari kerja.\n\nHarap laksanakan Sprint Planning pembahasan tugas kargo ini.`,
      sentAt: new Date().toLocaleTimeString(),
      icon: 'alert'
    };
    onAddEmailLog(internalEmail);
  };

  const updateStatusAndNotify = (orderId: string, nextStatus: OrderStatusType) => {
    onUpdateOrderStatus(orderId, nextStatus);
    setActiveRowMenu(null);

    // Fetch details to make the email logs extremely real as requested
    const updatedOrder = orders.find(o => o.id === orderId);
    if (!updatedOrder) return;

    let emailSubject = '';
    let emailBody = '';

    switch (nextStatus) {
      case 'PLANNING':
        emailSubject = `[SIMOR] Pembaruan Status: Penjadwalan Rute Pesanan ${orderId}`;
        emailBody = `Halo ${updatedOrder.customerName},\n\nPesanan Anda ${orderId} telah bergerak ke tahap SORTING, PACKING & SPRINT PLANNING.\n\nTim Dispatcher SIMOR yang dipimpin oleh PIC ${updatedOrder.picName} sedang meninjau kelayakan kargo, asuransi, serta melakukan optimalisasi rute jalan raya.\n\nEstimasi Waktu Sampai: ${updatedOrder.estimationDays} hari.\n\nKami akan mengabari Anda setelah armada resmi diberangkatkan.`;
        break;
      case 'DISPATCHED':
        emailSubject = `[SIMOR] Pembaruan Status: Armada Kargo Resmi Keberangkatan ${orderId}`;
        emailBody = `Halo ${updatedOrder.customerName},\n\nKabar baik! Paket kargo Anda ${orderId} telah resmi diberangkatkan (DISPATCHED).\n\nDetail Pengiriman:\n- Armada: ${updatedOrder.vehicleType} Fleet\n- Driver Penanggung Jawab: ${updatedOrder.picName}\n- Kode Pelacakan Real-time: ${updatedOrder.trackingCode}\n- Jalur Hub: ${updatedOrder.routeFrom} menuju ${updatedOrder.routeTo}\n\nAnda dapat memantau pergerakan radar GPS pengiriman ini secara real-time di Dashboard Pelanggan kami.`;
        break;
      case 'DELIVERED':
        emailSubject = `[SIMOR] Sukses Terkirim! Bukti Penerimaan Kargo ${orderId}`;
        emailBody = `Halo ${updatedOrder.customerName},\n\nPengiriman logistik Anda dengan ID ${orderId} telah dinyatakan SELESAI TERKIRIM (DELIVERED) dengan sukses dan selamat.\n\nCargo penyerahan telah ditandatangani oleh penerima di ${updatedOrder.customerAddress}.\n\nTerima kasih telah memercayakan logistik modern Anda kepada sistem SIMOR Cargo & Logistics Suite!`;
        break;
      default:
        emailSubject = `[SIMOR] Pembaruan Status: Antrian Logistik ${orderId}`;
        emailBody = `Halo ${updatedOrder.customerName},\n\nPesanan Anda ${orderId} telah dialihkan kembali ke log antrian (BACKLOG) karena penjadwalan ulang armada.`;
    }

    const automatedNotice: EmailLog = {
      id: `EMAIL-${Math.floor(1000 + Math.random() * 8999)}`,
      orderId: orderId,
      to: updatedOrder.customerEmail,
      subject: emailSubject,
      body: emailBody,
      sentAt: new Date().toLocaleTimeString(),
      icon: 'mail'
    };
    onAddEmailLog(automatedNotice);
  };

  const getPriorityColor = (p: PriorityType) => {
    switch (p) {
      case 'HIGH':
        return 'bg-[#ffdad6] text-[#ba1a1a]';
      case 'MEDIUM':
        return 'bg-[#ffe4d4] text-[#a04100]';
      default:
        return 'bg-[#d6f5e1] text-[#1e7a44]';
    }
  };

  const getStatusLabelText = (status: OrderStatusType) => {
    switch (status) {
      case 'DELIVERED':
        return 'Delivered';
      case 'DISPATCHED':
        return 'En Route';
      case 'PLANNING':
        return 'Planning';
      default:
        return 'Backlog';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#e2bfb0] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#261812] tracking-tight">Product Backlog</h1>
          <p className="text-xs text-[#5a4136]">Kelola, prioritaskan, dan perbarui status operasional antrian pengantaran logistik pelanggan secara live.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-[#ff6b00] hover:bg-[#a04100] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4" /> Create Story
        </button>
      </div>

      {/* Bento Grid Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Stories card */}
        <div className="bg-white rounded-xl border border-[#e2bfb0] p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#8e7164] uppercase tracking-wider">Total Backlogs</span>
            <h3 className="text-2xl font-bold text-[#261812] mt-1">{totalStories.toString().padStart(2, '0')}</h3>
          </div>
          <span className="text-[10px] text-[#27ae60] font-semibold mt-2 block">
            +12% vs last sprint cycle
          </span>
        </div>

        {/* Total Effort Estimate */}
        <div className="bg-white rounded-xl border border-[#e2bfb0] p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#8e7164] uppercase tracking-wider">Estimated Effort</span>
            <h3 className="text-2xl font-bold text-[#261812] mt-1">{totalDaysEstimate} Days</h3>
          </div>
          <span className="text-[10px] text-[#5a4136] mt-2 block">
            3 active fleet contributors
          </span>
        </div>

        {/* Urgent High Priorities */}
        <div className="bg-white rounded-xl border border-[#e2bfb0] p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#ba1a1a] uppercase tracking-wider flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> High Priority Alert
            </span>
            <h3 className="text-2xl font-bold text-[#ba1a1a] mt-1">{highPriorityCount.toString().padStart(2, '0')} kargo</h3>
          </div>
          <span className="text-[10px] text-[#5a4136] mt-2 block">
            Immediate dispatch focus required
          </span>
        </div>

        {/* Velocity Indicator */}
        <div className="bg-white rounded-xl border border-[#e2bfb0] p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#8e7164] uppercase tracking-wider">Sprint Velocity ratio</span>
            <h3 className="text-2xl font-bold text-[#261812] mt-1">{velocityPercentage}%</h3>
          </div>
          <div className="w-full bg-[#f8ddd2] h-1.5 rounded-full overflow-hidden mt-3">
            <div className="bg-[#27ae60] h-full" style={{ width: `${velocityPercentage}%` }}></div>
          </div>
        </div>

      </div>

      {/* Filter and Search Action Row */}
      <div className="flex flex-col sm:flex-row gap-2 items-center justify-between bg-white p-3 rounded-xl border border-[#e2bfb0]">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8e7164] w-3.5 h-3.5" />
          <input
            type="text"
            placeholder="Search backlog kargo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#fff1eb] border-none rounded-lg text-xs font-semibold pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#ff6b00]"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setPriorityFilter(priorityFilter === 'HIGH' ? 'all' : 'HIGH')}
            className={`px-3 py-1.5 border border-[#e2bfb0] hover:bg-[#fff1eb] rounded-lg text-xs font-bold transition-all ${priorityFilter === 'HIGH' ? 'bg-[#ffdad6] text-[#ba1a1a] border-[#ba1a1a]' : 'text-[#8e7164]'}`}
          >
            Fokus High Priority
          </button>
        </div>
      </div>

      {/* Datatable Backlog List items */}
      <div className="bg-white rounded-xl border border-[#e2bfb0] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fff1eb] text-[#8e7164] uppercase text-[10px] font-bold tracking-wider border-b border-[#e2bfb0]">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">User Story Description &amp; Destination</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Estimation</th>
                <th className="py-3 px-4">Active Status</th>
                <th className="py-3 px-4 text-center">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-[#ffeae1]">
              {filteredOrders.map((itm) => (
                <tr key={itm.id} className="hover:bg-[#fffcfb] transition-all">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#ff6b00]">
                    {itm.id}
                  </td>
                  <td className="py-3.5 px-4 max-w-sm">
                    <p className="font-bold text-[#261812] line-clamp-1">
                      Kirim kargo ke {itm.customerName}
                    </p>
                    <span className="text-[10px] text-[#5a4136]">
                      Rute: {itm.routeFrom} → {itm.routeTo} | {itm.customerAddress}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityColor(itm.priority)}`}>
                      {itm.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#261812]">
                    {itm.estimationDays} Days Effort
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 font-bold text-[#5a4136]">
                      {itm.orderStatus === 'DELIVERED' && <CheckCircle2 className="w-3.5 h-3.5 text-[#27ae60]" />}
                      {itm.orderStatus === 'DISPATCHED' && <Clock className="w-3.5 h-3.5 text-[#ff6b00]" />}
                      {getStatusLabelText(itm.orderStatus)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center relative">
                    <div className="inline-flex rounded-lg border border-[#e2bfb0] overflow-hidden bg-white">
                      <button
                        onClick={() => updateStatusAndNotify(itm.id, 'PLANNING')}
                        className={`px-2.5 py-1 text-[10px] font-bold transition-all ${itm.orderStatus === 'PLANNING' ? 'bg-[#ebb300] text-[#1b1c1c]' : 'text-[#8e7164] hover:bg-[#fff1eb]'}`}
                        title="Move to Planning / Sorting"
                      >
                        Plan
                      </button>
                      <button
                        onClick={() => updateStatusAndNotify(itm.id, 'DISPATCHED')}
                        className={`px-2.5 py-1 text-[10px] font-bold transition-all ${itm.orderStatus === 'DISPATCHED' ? 'bg-[#ff6b00] text-white' : 'text-[#8e7164] hover:bg-[#fff1eb]'}`}
                        title="Move to Dispatched / On the Road"
                      >
                        En Route
                      </button>
                      <button
                        onClick={() => updateStatusAndNotify(itm.id, 'DELIVERED')}
                        className={`px-2.5 py-1 text-[10px] font-bold transition-all ${itm.orderStatus === 'DELIVERED' ? 'bg-[#27ae60] text-white' : 'text-[#8e7164] hover:bg-[#fff1eb]'}`}
                        title="Mark Completed"
                      >
                        Done
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#8e7164]">
                    Tidak ada backlog pengiriman kargo dalam filter penelusuran.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Story Create Popup Dialog */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <form 
            onSubmit={handleCreateStory} 
            className="bg-[#fff8f6] rounded-2xl max-w-md w-full border border-[#e2bfb0] shadow-2xl p-6 space-y-4 animate-[scaleUp_0.15s_ease-out]"
          >
            <div className="flex justify-between items-center border-b border-[#e2bfb0] pb-2">
              <h3 className="font-bold text-sm text-[#261812] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#ff6b00]" /> Draft New Logistics Story
              </h3>
              <button 
                type="button" 
                onClick={() => setIsCreateModalOpen(false)} 
                className="text-[#8e7164] hover:text-[#ff6b00] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#5a4136] mb-1">User Story &amp; Objective</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kirim 20 Kotak Vaksin Medis ke Sub-Hub Jogja"
                  value={storyName}
                  onChange={(e) => setStoryName(e.target.value)}
                  className="w-full bg-[#fff1eb] border-none rounded-lg p-2.5 font-semibold text-[#261812]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#5a4136] mb-1">Stakeholder Client</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RS Sardjito Yogyakarta"
                  value={storyStakeholder}
                  onChange={(e) => setStoryStakeholder(e.target.value)}
                  className="w-full bg-[#fff1eb] border-none rounded-lg p-2.5 text-[#261812]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#5a4136] mb-1">Prioritas Kerja</label>
                  <select
                    value={storyPriority}
                    onChange={(e) => setStoryPriority(e.target.value as PriorityType)}
                    className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-[#261812]"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#5a4136] mb-1">Estimasi Hari Kerja</label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={storyEstimate}
                    onChange={(e) => setStoryEstimate(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-[#261812]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#ffeae1] flex gap-2">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="w-1/3 bg-white hover:bg-[#fff1eb] text-[#8e7164] border border-[#e2bfb0] font-bold text-xs py-2 rounded-lg"
              >
                Kembali
              </button>
              <button
                type="submit"
                className="w-2/3 bg-[#ff6b00] text-white hover:bg-[#a04100] font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1"
              >
                Simpan Backlog
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
