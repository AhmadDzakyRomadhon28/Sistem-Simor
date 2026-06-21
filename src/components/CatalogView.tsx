/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingCart, ShoppingBag, Search, Plus, Minus, Trash2, CreditCard, ChevronRight, CheckCircle, Mail, MapPin, Truck, ShieldAlert, Star, Terminal } from 'lucide-react';
import { Product, CartItem, Order, PaymentMethodType, EmailLog } from '../types';
import { productsList } from '../data/mockData';

interface CatalogViewProps {
  orders: Order[];
  onAddOrder: (newOrder: Order) => void;
  emailLogs: EmailLog[];
  onAddEmailLog: (log: EmailLog) => void;
}

export default function CatalogView({ orders, onAddOrder, emailLogs, onAddEmailLog }: CatalogViewProps) {
  // Navigation & filters
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [productSearch, setProductSearch] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Checkout form fields
  const [checkoutName, setCheckoutName] = useState<string>('');
  const [checkoutEmail, setCheckoutEmail] = useState<string>('');
  const [checkoutPhone, setCheckoutPhone] = useState<string>('');
  const [checkoutAddress, setCheckoutAddress] = useState<string>('');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodType>('QRIS');
  
  // Checkout process visual state
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'receipt'>('cart');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Self Tracking Order State
  const [trackingIdInput, setTrackingIdInput] = useState<string>('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState<string>('');

  // Toast alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const categories = ['Semua', 'Hardware', 'Cargo Safe', 'Premium Service', 'Insurance'];

  const filteredProducts = productsList.filter(p => {
    const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.description.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  };

  const addToCart = (product: Product) => {
    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    triggerToast(`"${product.name}" berhasil ditambahkan ke keranjang!`);
  };

  const updateCartQuantity = (id: string, amount: number) => {
    const updated = cart.map(item => {
      if (item.product.id === id) {
        const nextQty = item.quantity + amount;
        return nextQty > 0 ? { ...item, quantity: nextQty } : item;
      }
      return item;
    });
    setCart(updated.filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string, name: string) => {
    setCart(cart.filter(item => item.product.id !== id));
    triggerToast(`"${name}" dihapus dari keranjang.`);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName || !checkoutEmail || !checkoutPhone || !checkoutAddress) {
      triggerToast("Mohon lengkapi seluruh formulir profil pengiriman!");
      return;
    }

    setIsCheckingOut(true);

    // Simulate Payment Validation process
    setTimeout(() => {
      const freshOrderId = `SIM-${Math.floor(10000 + Math.random() * 90000)}`;
      const randomTracks = [
        { from: 'Hub JKT-01', to: 'Hub BDG-02', est: 3 },
        { from: 'Hub CRB-01', to: 'Hub BDG-02', est: 4 },
        { from: 'Hub JKT-01', to: 'Hub SEM-02', est: 5 },
        { from: 'Hub SUB-03', to: 'Hub JOGJA-04', est: 6 },
        { from: 'Hub MED-01', to: 'Hub BINJAI-02', est: 2 }
      ];
      const selectedTrack = randomTracks[Math.floor(Math.random() * randomTracks.length)];

      const finalOrder: Order = {
        id: freshOrderId,
        customerName: checkoutName,
        customerEmail: checkoutEmail,
        customerPhone: checkoutPhone,
        customerAddress: checkoutAddress,
        items: [...cart],
        totalAmount: getCartTotal(),
        paymentMethod: selectedPayment,
        paymentStatus: 'PAID',
        orderStatus: 'BACKLOG', // Admin starts it in backlog
        trackingCode: `TRK-CUST-${Math.floor(100 + Math.random() * 899)}`,
        orderDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        routeFrom: selectedTrack.from,
        routeTo: selectedTrack.to,
        priority: 'MEDIUM',
        picName: Math.random() > 0.5 ? 'Bagus' : 'Dhani',
        vehicleType: Math.random() > 0.6 ? 'Truck' : 'Van',
        estimationDays: selectedTrack.est
      };

      onAddOrder(finalOrder);
      setPlacedOrder(finalOrder);
      
      // Clear dynamic inputs/cart
      setCart([]);
      setCheckoutStep('receipt');
      setIsCheckingOut(false);
      triggerToast("Pembayaran Sukses! Selamat Belanja!");

      // Trigger automatic simulated email confirmation logs as requested
      const welcomeEmail: EmailLog = {
        id: `EMAIL-${Math.floor(1000 + Math.random() * 8999)}`,
        orderId: freshOrderId,
        to: checkoutEmail,
        subject: `[SIMOR] Pembayaran Berhasil - Pesanan ${freshOrderId}`,
        body: `Halo ${checkoutName},\n\nTerima kasih telah berbelanja di SIMOR Logistics & Tech Hub! Pembayaran Anda sebesar Rp ${finalOrder.totalAmount.toLocaleString('id-ID')} menggunakan metode ${selectedPayment} telah divalidasi secara otomatis.\n\nPesanan Anda telah terdaftar sebagai Backlog Pengiriman dan rute logistik sedang dianalisis oleh algoritma SIMOR.\n\nDetail Rute:\n- Keberangkatan: ${finalOrder.routeFrom}\n- Tujuan: ${finalOrder.routeTo}\n- Kode Pelacakan Real-time: ${finalOrder.trackingCode}\n\nLacak kapan saja di portal SIMOR dengan ID Pesanan Anda!`,
        sentAt: new Date().toLocaleTimeString(),
        icon: 'check_circle'
      };
      onAddEmailLog(welcomeEmail);

    }, 2000);
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingError('');
    setTrackedOrder(null);

    const found = orders.find(o => o.id.toLowerCase() === trackingIdInput.trim().toLowerCase());
    if (found) {
      setTrackedOrder(found);
      triggerToast(`Pesanan ${found.id} ditemukan!`);
    } else {
      setTrackingError("Nomor ID Pesanan tidak ditemukan dalam jaringan SIMOR.");
    }
  };

  // Helper payment layouts
  const renderPaymentFields = () => {
    switch (selectedPayment) {
      case 'QRIS':
        return (
          <div className="bg-[#fff1eb] border border-[#e2bfb0] p-4 rounded-xl flex flex-col items-center gap-2 text-center animate-[fadeIn_0.15s_ease-out]">
            <span className="text-[10px] font-bold text-[#ff6b00] tracking-widest uppercase mb-1">QRIS PEMBAYARAN OTOMATIS</span>
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDzIIzii0wrOdpGpIgnTMUaTTd7i9J4bKlItTI19CYb5BY8G-_LdaNdp-drHCD7fWhsxiYUVCyIDUvTcKFB97_Nu-r_vngcB372oj5zOYrrBqTcgh0dgN2l2hBJ5Y52Whmz35t1mpJ695V4gt2prZCXcmE5hwzkNCPOGPYtjSYF2g8fjqJU8Cfrru_0g8yOKAVkrTUKEKOaZRwiC67eQ_SwmYIDrxTiDxJ1FH4jW2r0PkwKjAE3vYn7aFbEbXNV7lCLGnejVvdODkg" 
              alt="QRIS Code" 
              className="w-32 h-32 object-contain bg-white p-2 rounded-lg border border-[#e2bfb0]" 
            />
            <p className="text-[10.5px] text-[#5a4136] max-w-xs mt-1">Scan QR Code di atas menggunakan dompet digital Anda (Gopay, OVO, Dana, LinkAja) untuk mendeteksi status checkout instan.</p>
          </div>
        );
      case 'CREDIT_CARD':
        return (
          <div className="bg-white border border-[#e2bfb0] p-4 rounded-xl space-y-3 animate-[fadeIn_0.15s_ease-out]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#261812] uppercase tracking-wider">Secure Credit Card Gateway</span>
              <CreditCard className="w-5 h-5 text-[#ff6b00]" />
            </div>
            <div className="space-y-2">
              <input 
                type="text" 
                placeholder="Nomor Kartu (e.g. 4111 2222 3333 4444)" 
                defaultValue="4111 8890 2231 1042"
                className="w-full bg-[#fff1eb] border-none rounded-lg p-2.5 text-xs text-[#261812] placeholder-[#8e7164]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="text" 
                  placeholder="MM/YY" 
                  defaultValue="12/29" 
                  className="w-full bg-[#fff1eb] border-none rounded-lg p-2.5 text-xs text-[#261812]"
                />
                <input 
                  type="password" 
                  placeholder="CVV" 
                  defaultValue="192" 
                  className="w-full bg-[#fff1eb] border-none rounded-lg p-2.5 text-xs text-[#261812]"
                />
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="bg-[#fff1eb] border border-[#e2bfb0] p-3 rounded-xl text-xs text-[#5a4136] animate-[fadeIn_0.15s_ease-out]">
            <p className="font-bold mb-1 text-[#261812]">SIMOR Bank Mandiri Virtual Account</p>
            <p className="font-mono text-sm font-semibold text-[#a04100] tracking-wide mb-1">120-8809-5341-21</p>
            <p className="text-[10.5px]">Konfirmasi otomatis aktif. Pembayaran akan terverifikasi secara real-time dalam 3-5 detik setelah transfer selesai dilakukan.</p>
          </div>
        );
    }
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#27ae60] text-white">TERKIRIM (DELIVERED)</span>;
      case 'DISPATCHED':
        return <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#ff6b00] text-white animate-pulse">ARMADA DIJALAN (EN ROUTE)</span>;
      case 'PLANNING':
        return <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#ebb300] text-[#1b1c1c]">SORTING &amp; PACKING (PLANNING)</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#5f5e5e] text-white">MENUNGGU ANTRIAN (BACKLOG)</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8 relative">
      {/* Dynamic Toast feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[100] bg-[#3d2d26] text-[#ffede6] px-5 py-3 rounded-lg shadow-2xl border border-[#e2bfb0] flex items-center gap-2 text-xs font-semibold animate-[slideIn_0.2s_ease-out]">
          <CheckCircle className="w-4.5 h-4.5 text-[#ffb693]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Grid: Main storefront body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Product Selector (Col span 8) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Welcome Promo / Visual Identity */}
          <div className="bg-[#ffeae1] border border-[#e2bfb0] p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="px-2.5 py-0.5 bg-[#ffdbcc] text-[#a04100] font-bold text-[10px] uppercase tracking-wider rounded">METERAN LOGISTIK SMART</span>
              <h1 className="text-2xl font-bold tracking-tight text-[#261812]">SIMOR Logistics &amp; IoT Store</h1>
              <p className="text-xs text-[#5a4136] max-w-md">Beli instrumen telemetri canggih, container cold-chain, gembok GPS, dan paket asuransi cargo pengiriman instan terlengkap untuk bisnis Anda.</p>
            </div>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="bg-[#ff6b00] hover:bg-[#a04100] text-white p-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-bold transition-all transform active:scale-95"
              >
                <ShoppingCart className="w-4.5 h-4.5" />
                <span>({cart.reduce((s, i) => s + i.quantity, 0)}) Item</span>
              </button>
            </div>
          </div>

          {/* Search, Filter Category Options */}
          <div className="flex flex-col sm:flex-row gap-2 items-center justify-between bg-white p-3 rounded-xl border border-[#e2bfb0]">
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedCategory === cat 
                      ? 'bg-[#ff6b00] text-white shadow-xs' 
                      : 'text-[#8e7164] hover:bg-[#fff1eb]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8e7164] w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Cari item..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-[#fff1eb] border-none rounded-lg text-xs font-semibold pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#ff6b00]"
              />
            </div>
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map((p) => (
              <div 
                key={p.id} 
                className="bg-white rounded-xl border border-[#e2bfb0] shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group cursor-pointer"
                onClick={() => setSelectedProduct(p)}
              >
                {/* Product Image Panel */}
                <div className="h-40 relative bg-[#ffeae1] overflow-hidden">
                  <span className="absolute top-2 left-2 z-10 text-[9.5px] font-bold uppercase tracking-wider bg-[#ffffff]/90 px-2 py-0.5 rounded text-[#a04100] border border-[#e2bfb0]">
                    {p.category}
                  </span>
                  <img 
                    src={p.image} 
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#ebb300] fill-current" /> {p.rating}
                  </div>
                </div>

                {/* Details Container */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-xs text-[#261812] group-hover:text-[#ff6b00] transition-colors line-clamp-2 h-8">
                      {p.name}
                    </h3>
                    <p className="text-[10.5px] text-[#5a4136] line-clamp-2 mt-1">
                      {p.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-[#ffeae1]">
                    <span className="text-xs font-bold text-[#a04100]">
                      Rp {p.price.toLocaleString('id-ID')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(p);
                      }}
                      className="bg-[#fff1eb] text-[#ff6b00] hover:bg-[#ff6b00] hover:text-white border border-[#ffdbcc] px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Keranjang
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-16 text-center text-xs text-[#8e7164]">
                <ShieldAlert className="w-8 h-8 text-[#ff6b00] mx-auto mb-2 opacity-50" />
                Tidak ada produk logistik sesuai filter pencari Anda.
              </div>
            )}
          </div>

          {/* SIMOR Tracking Engine Area */}
          <div className="bg-white rounded-2xl border border-[#e2bfb0] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-[#ffdbcc] rounded-lg text-[#ff6b00]">
                <Truck className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-sm text-[#261812]">Pelacakan Kargo Real-time Pelanggan</h3>
                <p className="text-[11px] text-[#5a4136]">Masukkan kode pesanan anda untuk memantau radar penyerahan armada dan driver di map secara langsung.</p>
              </div>
            </div>

            <form onSubmit={handleTrackSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Masukkan ID Pesanan (e.g., SIM-89211)"
                value={trackingIdInput}
                onChange={(e) => setTrackingIdInput(e.target.value)}
                className="flex-1 bg-[#fff1eb] border-none rounded-xl text-xs font-semibold px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#ff6b00] placeholder-[#8e7164]"
              />
              <button 
                type="submit" 
                className="bg-[#261812] text-white font-bold hover:bg-[#3d2d26] px-5 py-2.5 rounded-xl text-xs transition-colors"
              >
                Cari Kargo
              </button>
            </form>

            {trackingError && (
              <p className="text-xs text-[#ba1a1a] font-semibold">{trackingError}</p>
            )}

            {trackedOrder && (
              <div className="bg-[#fff1eb] border border-[#e2bfb0] p-4 rounded-xl space-y-3 animate-[fadeIn_0.15s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ffd2bf] pb-2">
                  <div>
                    <h4 className="font-bold text-xs text-[#261812]">Pesanan {trackedOrder.id}</h4>
                    <span className="text-[10px] text-[#8e7164]">Pelacak: {trackedOrder.trackingCode}</span>
                  </div>
                  {getOrderStatusBadge(trackedOrder.orderStatus)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="text-[#5a4136]">Nama Penerima: <b className="text-[#261812]">{trackedOrder.customerName}</b></p>
                    <p className="text-[#5a4136]">Tujuan: <b className="text-[#261812]">{trackedOrder.customerAddress}</b></p>
                    <p className="text-[#5a4136]">Status Pembayaran: <b className="text-[#27ae60]">{trackedOrder.paymentStatus}</b></p>
                  </div>
                  <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-[#ffd2bf] pt-2 sm:pt-0 sm:pl-4">
                    <p className="text-[#5a4136]">Rute: <b className="text-[#ff6b00]">{trackedOrder.routeFrom} → {trackedOrder.routeTo}</b></p>
                    <p className="text-[#5a4136]">Alat Dispatch: <b className="text-[#261812]">{trackedOrder.vehicleType}</b></p>
                    <p className="text-[#5a4136]">Petugas Penanggung Jawab: <b className="text-[#a04100]">{trackedOrder.picName}</b></p>
                  </div>
                </div>

                {/* Progress Tracker bar visual indicators */}
                <div className="pt-2 space-y-1">
                  <div className="flex justify-between text-[10px] text-[#8e7164]">
                    <span>Pembayaran</span>
                    <span className={trackedOrder.orderStatus !== 'BACKLOG' ? 'text-[#ff6b00] font-bold' : ''}>Planning</span>
                    <span className={trackedOrder.orderStatus === 'DISPATCHED' || trackedOrder.orderStatus === 'DELIVERED' ? 'text-[#ff6b00] font-bold' : ''}>En Route</span>
                    <span className={trackedOrder.orderStatus === 'DELIVERED' ? 'text-[#27ae60] font-bold' : ''}>Diterima</span>
                  </div>
                  <div className="w-full bg-[#f8ddd2] h-2 rounded-full overflow-hidden flex">
                    <div className="bg-[#27ae60] h-full" style={{ width: '25%' }}></div>
                    <div 
                      className={`h-full transition-all duration-500 ${trackedOrder.orderStatus !== 'BACKLOG' ? 'bg-[#ebb300]' : 'bg-transparent'}`} 
                      style={{ width: '25%' }}
                    ></div>
                    <div 
                      className={`h-full transition-all duration-500 ${trackedOrder.orderStatus === 'DISPATCHED' || trackedOrder.orderStatus === 'DELIVERED' ? 'bg-[#ff6b00]' : 'bg-transparent'}`} 
                      style={{ width: '25%' }}
                    ></div>
                    <div 
                      className={`h-full transition-all duration-500 ${trackedOrder.orderStatus === 'DELIVERED' ? 'bg-[#27ae60]' : 'bg-transparent'}`} 
                      style={{ width: '25%' }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Side Column (Col span 4) containing Simulated Email Logs and Active Shopping Cart Panel */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active Shopping Cart Card panel */}
          <div className="bg-white rounded-2xl border border-[#e2bfb0] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#ffeae1] pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <ShoppingBag className="w-5 h-5 text-[#ff6b00]" />
                  <h2 className="font-bold text-sm text-[#261812]">Keranjang Belanja</h2>
                </div>
                <span className="bg-[#ffdbcc] text-[#a04100] text-xs font-bold px-2 py-0.5 rounded-full">
                  {cart.reduce((s, i) => s + i.quantity, 0)} Item
                </span>
              </div>

              {checkoutStep === 'cart' && (
                <div className="space-y-4">
                  {cart.length === 0 ? (
                    <div className="py-8 text-center space-y-2">
                      <ShoppingCart className="w-8 h-8 text-[#8e7164] mx-auto opacity-35" />
                      <p className="text-xs text-[#8e7164]">Keranjang belanja kosong. Silakan tambah item logistik telemetri di sebelah kiri.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[250px] overflow-y-auto customize-scrollbar pr-1">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#fff1eb]/60 border border-[#e2bfb0]">
                          <div className="flex-1">
                            <h4 className="font-bold text-[11px] text-[#261812] line-clamp-1">{item.product.name}</h4>
                            <span className="text-[10px] text-[#a04100]">Rp {item.product.price.toLocaleString('id-ID')}</span>
                          </div>
                          <div className="flex items-center gap-1 bg-white border border-[#e2bfb0] rounded-md px-1 py-0.5">
                            <button onClick={() => updateCartQuantity(item.product.id, -1)} className="p-0.5 text-[#8e7164] hover:text-[#ff6b00]">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono font-bold text-xs px-1 text-[#261812]">{item.quantity}</span>
                            <button onClick={() => updateCartQuantity(item.product.id, 1)} className="p-0.5 text-[#8e7164] hover:text-[#ff6b00]">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button 
                            type="button"
                            onClick={() => removeFromCart(item.product.id, item.product.name)}
                            className="text-[#8e7164] hover:text-[#ba1a1a] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {cart.length > 0 && (
                    <div className="border-t border-[#ffeae1] pt-3 space-y-3">
                      <div className="flex justify-between font-bold text-xs">
                        <span className="text-[#5a4136]">Subtotal Pembayaran:</span>
                        <span className="text-[#ff6b00]">Rp {getCartTotal().toLocaleString('id-ID')}</span>
                      </div>
                      <button
                        onClick={() => setCheckoutStep('form')}
                        className="w-full bg-[#ff6b00] hover:bg-[#a04100] text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all mt-1"
                      >
                        Lanjut ke Pembayaran <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {checkoutStep === 'form' && (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-[#5a4136] uppercase">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                        className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-xs text-[#261812]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-[#5a4136] uppercase">Email Penerima</label>
                      <input
                        type="email"
                        required
                        placeholder="john.doe@logistics.com"
                        value={checkoutEmail}
                        onChange={(e) => setCheckoutEmail(e.target.value)}
                        className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-xs text-[#261812]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-[#5a4136] uppercase">Nomor HP</label>
                        <input
                          type="tel"
                          required
                          placeholder="081234567890"
                          value={checkoutPhone}
                          onChange={(e) => setCheckoutPhone(e.target.value)}
                          className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-xs text-[#261812]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#5a4136] uppercase">Tipe Bayar</label>
                        <select
                          value={selectedPayment}
                          onChange={(e) => setSelectedPayment(e.target.value as PaymentMethodType)}
                          className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-xs text-[#261812] select-[#fff1eb]"
                        >
                          <option value="QRIS">QRIS</option>
                          <option value="CREDIT_CARD">Kartu Kredit</option>
                          <option value="BANK_TRANSFER">Transfer Bank</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-[#5a4136] uppercase">Alamat Tujuan Pengiriman</label>
                      <textarea
                        required
                        rows={2}
                        placeholder="e.g. Kantor Cabang Indosat Tbk, Lantai 5, JKT"
                        value={checkoutAddress}
                        onChange={(e) => setCheckoutAddress(e.target.value)}
                        className="w-full bg-[#fff1eb] border-none rounded-lg p-2 text-xs text-[#261812] resize-none"
                      />
                    </div>
                  </div>

                  {renderPaymentFields()}

                  <div className="border-t border-[#ffeae1] pt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="w-1/3 bg-white hover:bg-[#fff1eb] text-[#8e7164] border border-[#e2bfb0] font-bold text-xs py-2 rounded-lg"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isCheckingOut}
                      className="w-2/3 bg-[#ff6b00] text-white hover:bg-[#a04100] font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1 transition-all"
                    >
                      {isCheckingOut ? "Memproses..." : "Selesaikan Bayar"}
                    </button>
                  </div>
                </form>
              )}

              {checkoutStep === 'receipt' && placedOrder && (
                <div className="space-y-4 animate-[fadeIn_0.15s_ease-out] text-center">
                  <div className="w-12 h-12 bg-[#27ae60]/10 rounded-full flex items-center justify-center mx-auto text-[#27ae60]">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#261812]">Pembayaran Terkonfirmasi!</h3>
                    <p className="text-[10px] text-[#8e7164]">ID Pesanan: <b className="text-[#a04100] font-mono">{placedOrder.id}</b></p>
                  </div>
                  <div className="bg-[#fff1eb] border border-[#e2bfb0] p-3 rounded-xl text-left text-[11px] space-y-1">
                    <p className="text-[#5a4136]">Nama: <span className="font-bold text-[#261812]">{placedOrder.customerName}</span></p>
                    <p className="text-[#5a4136]">Total: <span className="font-bold text-[#a04100]">Rp {placedOrder.totalAmount.toLocaleString('id-ID')}</span></p>
                    <p className="text-[#5a4136]">Rute: <span className="font-bold text-[#261812] text-xs">{placedOrder.routeFrom} → {placedOrder.routeTo}</span></p>
                    <p className="text-[#5a4136]">Asal Pelacakan: <span className="font-mono text-[#ff6b00] font-bold">{placedOrder.trackingCode}</span></p>
                  </div>
                  <p className="text-[10px] text-[#5a4136]">Email konfirmasi instan dan kwitansi elektronik telah berhasil dikirim ke <span className="font-bold text-[#261812]">{placedOrder.customerEmail}</span>.</p>
                  
                  <button
                    onClick={() => {
                      setTrackingIdInput(placedOrder.id);
                      setTrackedOrder(placedOrder);
                      setCheckoutStep('cart');
                    }}
                    className="w-full bg-[#261812] hover:bg-[#3d2d26] text-white font-bold text-xs py-2 rounded-lg"
                  >
                    Lacak Pengiriman Kargo saya
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Simulated Email Notification logs matching Inbox requested */}
          <div className="bg-white rounded-2xl border border-[#e2bfb0] p-4 flex flex-col max-h-[300px]">
            <div className="flex items-center justify-between border-b border-[#ffeae1] pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Mail className="w-5 h-5 text-[#ff6b00]" />
                <h3 className="font-bold text-sm text-[#261812]">Inbox Email Otomatis</h3>
              </div>
              <span className="text-[9.5px] bg-[#ffdbcc] text-[#a04100] font-bold px-1.5 py-0.5 rounded-full uppercase">SINKRON</span>
            </div>
            
            <div className="space-y-2 overflow-y-auto pr-1 customize-scrollbar max-h-[220px]">
              {emailLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#8e7164]">
                  Belum ada notifikasi email. Email otomatis akan terkirim setelah anda berbelanja atau admin memperbarui status pengiriman kargo.
                </div>
              ) : (
                [...emailLogs].reverse().map((log) => (
                  <div key={log.id} className="bg-[#fff1eb]/40 border border-[#e2bfb0] p-3 rounded-xl space-y-1.5 hover:bg-[#fff1eb] transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-[#ff6b00] bg-[#ffdbcc] px-1.5 py-0.5 rounded uppercase">noreply@simor.com</span>
                      <span className="text-[9px] text-[#8e7164] font-mono">{log.sentAt}</span>
                    </div>
                    <div>
                      <p className="font-bold text-[10.5px] text-[#261812] line-clamp-1">{log.subject}</p>
                      <p className="text-[10px] text-[#5a4136] whitespace-pre-line line-clamp-3 mt-1 font-mono leading-relaxed bg-white p-1.5 rounded border border-[#e2bfb0]/60">
                        {log.body}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-[#fff8f6] rounded-2xl max-w-lg w-full overflow-hidden border border-[#e2bfb0] shadow-2xl animate-[scaleUp_0.18s_ease-out]">
            <div className="relative h-48 bg-[#fff1eb]">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
              <button 
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full p-1.5 transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <span className="px-2 py-0.5 bg-[#ffdbcc] text-[#a04100] text-[9.5px] font-bold rounded uppercase tracking-wider">
                  {selectedProduct.category}
                </span>
                <h3 className="font-bold text-base text-[#261812] mt-1.5">{selectedProduct.name}</h3>
                <p className="text-xs text-[#a04100] font-bold mt-1">Rp {selectedProduct.price.toLocaleString('id-ID')}</p>
              </div>
              
              <div className="space-y-1 text-xs">
                <p className="font-bold text-[#5a4136]">Deskripsi Produk:</p>
                <p className="text-[#5a4136] leading-relaxed">{selectedProduct.description}</p>
              </div>

              <div className="space-y-1 text-xs bg-white p-3 rounded-xl border border-[#e2bfb0]">
                <p className="font-bold text-[#261812] flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-[#ff6b00]" /> Spesifikasi Teknis:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-1 text-[#5a4136]">
                  {selectedProduct.specs.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#ffeae1]">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="w-1/3 bg-white hover:bg-[#fff1eb] text-[#8e7164] border border-[#e2bfb0] font-bold text-xs py-2 rounded-lg"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="w-2/3 bg-[#ff6b00] text-white hover:bg-[#a04100] font-bold text-xs py-2 rounded-lg"
                >
                  Tambah Ke Keranjang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
