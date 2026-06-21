/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Order, ActivityLog, FuelReportValue } from '../types';

export const productsList: Product[] = [
  {
    id: "PROD-OBD",
    name: "SIMOR IoT OBD-II Telematics OBD Tracker",
    description: "Compact plug-and-play OBD terminal. Directly reports vehicle diagnostic registers and telemetry like precise real-time location and fuel levels to the SIMOR workspace.",
    category: "Hardware",
    price: 1450000,
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=500&q=80",
    rating: 4.8,
    stock: 45,
    specs: ["Plug-and-play OBD-II interface", "Real-time GPRS GPS location tracking", "Engine diagnostics status synchronization", "Built-in backup alert systems battery"]
  },
  {
    id: "PROD-LOCK",
    name: "SIMOR Smart-Transit Heavy Cargo GPS Lock",
    description: "Industrial strength waterproof alloy lock designed for container doors. Features smart RFID, Bluetooth remote unlock capabilities, and real-time tampering alarm transmission.",
    category: "Cargo Safe",
    price: 2890000,
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=500&q=80",
    rating: 4.9,
    stock: 20,
    specs: ["Waterproof IP67 aluminum protection", "RFID & Bluetooth remote unlocking controls", "Up to 30 days active battery lifecycle", "Active geolocation monitoring system"]
  },
  {
    id: "PROD-SHIELD",
    name: "SIMOR Cargo Shield Pro Insurance",
    description: "Zero-stress premium shipping coverage. Safeguards heavy or expensive electronic dispatches against transit accidents, natural disruptions, and unexpected route delays.",
    category: "Insurance",
    price: 350000,
    image: "https://images.unsplash.com/photo-1510519138101-570d1dca3d66?auto=format&fit=crop&w=500&q=80",
    rating: 4.7,
    stock: 9999,
    specs: ["Valuation coverage up to Rp 50,000,000", "Instant digital claim auditor processing", "Comprehensive cargo fire, water, impact safeguards", "Auto-issued digital insurance policy document"]
  },
  {
    id: "PROD-SHIP",
    name: "SIMOR Same-Day Double-Decker Premium Dispatch",
    description: "Premium shipping priority reservation. Perfect for urgent heavy equipment cargo, scheduling double-decker fleet storage with same-day sorting and dedicated dispatcher access.",
    category: "Premium Service",
    price: 5500000,
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=500&q=80",
    rating: 5.0,
    stock: 12,
    specs: ["Guaranteed next-day delivery slots", "Double-decker heavy container storage space", "Personal assigned fleet dispatch manager", "High-frequency 3-second live mapping precision telemetry"]
  },
  {
    id: "PROD-CAM",
    name: "SIMOR Driver Collision AI Dashcam Pro",
    description: "Advanced dashboard camera recording in brilliant crisp detail. Packs advanced AI-assisted collision warning systems logs, syncing incidents instantly to dispatcher alerts.",
    category: "Hardware",
    price: 1950000,
    image: "https://images.unsplash.com/photo-1611244419377-b0a721a50091?auto=format&fit=crop&w=500&q=80",
    rating: 4.6,
    stock: 32,
    specs: ["UHD 1440p camera with active night vision", "G-sensor shock automatic video backup locker", "Driver drowsiness and lane deviation alerts", "Automated cellular cloud data upload integration"]
  },
  {
    id: "PROD-COLD",
    name: "SIMOR Thermoelectric cold-Chain Smart Vault",
    description: "Next-generation cellular cargo vault. Ensures sensitive biological or temperature-sensitive payloads stay perfectly preserved, sending active live thermal telemetry.",
    category: "Cargo Safe",
    price: 6200000,
    image: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=500&q=80",
    rating: 4.9,
    stock: 8,
    specs: ["Continuous automatic temperature controls (-5°C to 15°C)", "72 hours backup internal cell performance", "Real-time thermal alarms and alert notifications", "Double gas-strut quick-access secure door"]
  }
];

export const initialOrders: Order[] = [
  {
    id: "SIM-89210",
    customerName: "Andi Saputra",
    customerEmail: "andi.saputra@telkom.com",
    customerPhone: "081234567890",
    customerAddress: "Gedung Telkom Bandung, Jl. PH.H. Mustofa No.15, Bandung",
    items: [
      { product: productsList[0], quantity: 2 },
      { product: productsList[2], quantity: 1 }
    ],
    totalAmount: 3250000,
    paymentMethod: "CREDIT_CARD",
    paymentStatus: "PAID",
    orderStatus: "DELIVERED",
    trackingCode: "TRK-JAKBDG-90",
    orderDate: "2026-06-18",
    createdAt: "2026-06-18T10:00:00Z",
    routeFrom: "Hub JKT-01",
    routeTo: "Hub BDG-02",
    priority: "HIGH",
    picName: "Bagus",
    vehicleType: "Truck",
    estimationDays: 5,
    completedAt: "2026-06-20T17:30:00Z"
  },
  {
    id: "SIM-89211",
    customerName: "Rudi Wahyudi",
    customerEmail: "rudi.wahyudi@gojek.com",
    customerPhone: "081122334455",
    customerAddress: "Hub Gojek Surabaya, Jl. Bubutan No.15, Surabaya",
    items: [
      { product: productsList[1], quantity: 1 },
      { product: productsList[4], quantity: 2 }
    ],
    totalAmount: 6790000,
    paymentMethod: "QRIS",
    paymentStatus: "PAID",
    orderStatus: "DISPATCHED",
    trackingCode: "TRK-SUB-441",
    orderDate: "2026-06-19",
    createdAt: "2026-06-19T08:15:00Z",
    routeFrom: "Hub SUB-03",
    routeTo: "Hub SOLO-01",
    priority: "HIGH",
    picName: "Dhani",
    vehicleType: "Van",
    estimationDays: 7
  },
  {
    id: "SIM-89215",
    customerName: "Bambang M.",
    customerEmail: "bambang.m@indofood.com",
    customerPhone: "081377889900",
    customerAddress: "Pabrik Indofood Medan, Kawasan Industri Mabar, Medan",
    items: [
      { product: productsList[5], quantity: 1 }
    ],
    totalAmount: 6200000,
    paymentMethod: "BANK_TRANSFER",
    paymentStatus: "PAID",
    orderStatus: "DELIVERED",
    trackingCode: "TRK-MED-881",
    orderDate: "2026-06-19",
    createdAt: "2026-06-19T13:45:00Z",
    routeFrom: "Hub MED-01",
    routeTo: "Hub BINJAI-02",
    priority: "MEDIUM",
    picName: "Bagus",
    vehicleType: "Truck",
    estimationDays: 5,
    completedAt: "2026-06-21T09:00:00Z"
  },
  {
    id: "SIM-89220",
    customerName: "Dedi Wijaya",
    customerEmail: "dedi_wijaya@astra.co.id",
    customerPhone: "081928374652",
    customerAddress: "Dealer Astra Semarang, Jl. Pemuda No.100, Semarang",
    items: [
      { product: productsList[0], quantity: 4 },
      { product: productsList[4], quantity: 2 }
    ],
    totalAmount: 9700000,
    paymentMethod: "GOOGLE_PAY",
    paymentStatus: "PAID",
    orderStatus: "PLANNING",
    trackingCode: "TRK-SEM-120",
    orderDate: "2026-06-20",
    createdAt: "2026-06-20T09:00:00Z",
    routeFrom: "Hub SEM-02",
    routeTo: "Hub JOGJA-04",
    priority: "MEDIUM",
    picName: "Dhani",
    vehicleType: "Van",
    estimationDays: 4
  },
  {
    id: "SIM-89225",
    customerName: "Siti Rahma",
    customerEmail: "siti.rahma@shopee.co.id",
    customerPhone: "082188227744",
    customerAddress: "Shopee Express Cirebon, Jl. Siliwangi No.88, Cirebon",
    items: [
      { product: productsList[1], quantity: 3 }
    ],
    totalAmount: 8670000,
    paymentMethod: "QRIS",
    paymentStatus: "PAID",
    orderStatus: "BACKLOG",
    trackingCode: "TRK-CRB-31",
    orderDate: "2026-06-21",
    createdAt: "2026-06-21T01:20:00Z",
    routeFrom: "Hub CRB-01",
    routeTo: "Hub JKT-02",
    priority: "LOW",
    picName: "Bagus",
    vehicleType: "Truck",
    estimationDays: 3
  }
];

export const initialActivities: ActivityLog[] = [
  {
    id: "ACT-01",
    type: "success",
    title: "Delivery ID #SIM-89210 Completed",
    description: "Zone A BDG • Driver: S. Chen • Cargo Obd Tracker x2 Delivered",
    timeAgo: "2 mins ago"
  },
  {
    id: "ACT-02",
    type: "critical",
    title: "Delayed: Route SIM-89211",
    description: "Heavy rain and high congestion reported in Solo highway Sector 4",
    timeAgo: "8 mins ago"
  },
  {
    id: "ACT-03",
    type: "info",
    title: "New Dispatch Scheduled: SIM-89215",
    description: "Cargo Safe temperature vault assigned to Driver M. Syarif",
    timeAgo: "15 mins ago"
  },
  {
    id: "ACT-04",
    type: "info",
    title: "Driver Signed In: J. Doe",
    description: "Manual checklist check-in approved at Hub Jakarta JKT-01",
    timeAgo: "22 mins ago"
  }
];

export const initialFuelHistory: FuelReportValue[] = [
  { month: "Jan", fuelLitres: 2100, distanceKm: 3200 },
  { month: "Feb", fuelLitres: 2400, distanceKm: 4000 },
  { month: "Mar", fuelLitres: 2800, distanceKm: 4400 },
  { month: "Apr", fuelLitres: 2200, distanceKm: 3600 },
  { month: "Mei", fuelLitres: 3100, distanceKm: 5200 },
  { month: "Jun", fuelLitres: 2900, distanceKm: 4800 }
];
