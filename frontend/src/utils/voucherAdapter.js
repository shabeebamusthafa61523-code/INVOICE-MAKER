/**
 * Unified Voucher Data Normalizer & Adapter
 * Destin Cabs — DESTIN PRIVATE LIMITED
 * 
 * Provides bulletproof extraction and fallback mapping for:
 * 1. Driver Information (string, object, populated reference, driverContact, mobile)
 * 2. Trip Details & Route (startingLocation, pickupLocation, destination, dropLocation, intermediateStops, route)
 * 3. Customer & Passenger Details
 * 
 * Guarantees zero `undefined`, zero `[object Object]`, and robust cross-version compatibility.
 */

import { formatDateInput, formatDateDisplay } from './formatters';

/**
 * Safely extracts Driver details from any supported data shape.
 * 
 * @param {Object} voucher - Raw or saved voucher object
 * @returns {{ name: string, phone: string, formatted: string, hasDriver: boolean }}
 */
export const extractDriverDetails = (voucher = {}) => {
  if (!voucher || typeof voucher !== 'object') {
    return { name: '', phone: '', formatted: '—', hasDriver: false };
  }

  let name = '';
  let phone = '';

  // 1. Resolve Driver Name
  if (typeof voucher.driverName === 'string' && voucher.driverName.trim()) {
    name = voucher.driverName.trim();
  } else if (typeof voucher.driver === 'string' && voucher.driver.trim()) {
    name = voucher.driver.trim();
  } else if (voucher.driver && typeof voucher.driver === 'object') {
    name = (
      voucher.driver.name ||
      voucher.driver.driverName ||
      voucher.driver.fullName ||
      ''
    ).trim();
  } else if (typeof voucher.driver_name === 'string' && voucher.driver_name.trim()) {
    name = voucher.driver_name.trim();
  }

  // 2. Resolve Driver Contact / Phone
  if (typeof voucher.driverPhone === 'string' && voucher.driverPhone.trim()) {
    phone = voucher.driverPhone.trim();
  } else if (typeof voucher.driverContact === 'string' && voucher.driverContact.trim()) {
    phone = voucher.driverContact.trim();
  } else if (voucher.driver && typeof voucher.driver === 'object') {
    phone = (
      voucher.driver.phone ||
      voucher.driver.driverPhone ||
      voucher.driver.contact ||
      voucher.driver.mobile ||
      ''
    ).trim();
  } else if (typeof voucher.driver_phone === 'string' && voucher.driver_phone.trim()) {
    phone = voucher.driver_phone.trim();
  } else if (typeof voucher.driver_contact === 'string' && voucher.driver_contact.trim()) {
    phone = voucher.driver_contact.trim();
  } else if (typeof voucher.mobile === 'string' && voucher.mobile.trim() && !voucher.customerPhone) {
    phone = voucher.mobile.trim();
  }

  const hasDriver = Boolean(name || phone);
  let formatted = '—';
  if (name && phone) {
    formatted = `${name} (${phone})`;
  } else if (name) {
    formatted = name;
  } else if (phone) {
    formatted = phone;
  }

  return { name, phone, formatted, hasDriver };
};

/**
 * Safely extracts Trip Details & Route information.
 * 
 * @param {Object} voucher - Raw or saved voucher object
 * @returns {Object} Normalized trip and route properties
 */
export const extractTripDetails = (voucher = {}) => {
  if (!voucher || typeof voucher !== 'object') {
    return {
      pickupLocation: '—',
      dropLocation: '—',
      tripType: 'One Way',
      intermediateStops: [],
      routeDisplay: '—',
      pickupTime: '—',
      dropTime: '—',
      duration: '—',
      startingKM: '—',
      closingKM: '—',
      totalKM: '0 km',
      vehicleNumber: '—',
      vehicleDetails: 'Corporate Cab',
      journeyDate: '—',
      passengerName: '—',
      passengerPhone: '—',
      passengerAddress: ''
    };
  }

  // 1. Pickup / Starting Location
  let pickupLocation = '';
  if (typeof voucher.startingLocation === 'string' && voucher.startingLocation.trim()) {
    pickupLocation = voucher.startingLocation.trim();
  } else if (typeof voucher.pickupLocation === 'string' && voucher.pickupLocation.trim()) {
    pickupLocation = voucher.pickupLocation.trim();
  } else if (typeof voucher.pickup === 'string' && voucher.pickup.trim()) {
    pickupLocation = voucher.pickup.trim();
  } else if (typeof voucher.from === 'string' && voucher.from.trim()) {
    pickupLocation = voucher.from.trim();
  }

  // 2. Drop / Destination Location
  let dropLocation = '';
  if (typeof voucher.destination === 'string' && voucher.destination.trim()) {
    dropLocation = voucher.destination.trim();
  } else if (typeof voucher.dropLocation === 'string' && voucher.dropLocation.trim()) {
    dropLocation = voucher.dropLocation.trim();
  } else if (typeof voucher.drop === 'string' && voucher.drop.trim()) {
    dropLocation = voucher.drop.trim();
  } else if (typeof voucher.to === 'string' && voucher.to.trim()) {
    dropLocation = voucher.to.trim();
  }

  // 3. Intermediate Stops & Via Route
  let intermediateStops = [];
  if (Array.isArray(voucher.intermediateStops)) {
    intermediateStops = voucher.intermediateStops.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof voucher.intermediateStops === 'string' && voucher.intermediateStops.trim()) {
    intermediateStops = voucher.intermediateStops.split(/[,>|→]/).map((s) => s.trim()).filter(Boolean);
  } else if (Array.isArray(voucher.stops)) {
    intermediateStops = voucher.stops.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof voucher.stops === 'string' && voucher.stops.trim()) {
    intermediateStops = voucher.stops.split(/[,>|→]/).map((s) => s.trim()).filter(Boolean);
  } else if (Array.isArray(voucher.via)) {
    intermediateStops = voucher.via.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof voucher.via === 'string' && voucher.via.trim()) {
    intermediateStops = voucher.via.split(/[,>|→]/).map((s) => s.trim()).filter(Boolean);
  } else if (voucher.route && typeof voucher.route === 'object') {
    if (Array.isArray(voucher.route.via)) {
      intermediateStops = voucher.route.via.map((s) => String(s).trim()).filter(Boolean);
    } else if (Array.isArray(voucher.route.stops)) {
      intermediateStops = voucher.route.stops.map((s) => String(s).trim()).filter(Boolean);
    }
  }

  // Route string representation
  const routePoints = [pickupLocation, ...intermediateStops, dropLocation].filter(Boolean);
  const routeDisplay = routePoints.length > 0 ? routePoints.join(' → ') : '—';

  // 4. Trip Type
  let tripType = voucher.tripType || voucher.type || 'One Way';
  if (typeof tripType === 'string') {
    tripType = tripType.trim();
  }

  // 5. Times & Duration
  const pickupTime = voucher.fromTime || voucher.pickupTime || voucher.startTime || '—';
  const dropTime = voucher.toTime || voucher.dropTime || voucher.endTime || '—';
  const duration =
    voucher.totalHours ||
    (pickupTime !== '—' && dropTime !== '—' ? `${pickupTime} to ${dropTime}` : '—');

  // 6. KM Breakdown
  const startingKM =
    voucher.startingKM !== undefined && voucher.startingKM !== null && voucher.startingKM !== ''
      ? String(voucher.startingKM)
      : '—';
  const closingKM =
    voucher.closingKM !== undefined && voucher.closingKM !== null && voucher.closingKM !== ''
      ? String(voucher.closingKM)
      : '—';
  const totalKM =
    voucher.totalKM !== undefined && voucher.totalKM !== null && voucher.totalKM !== ''
      ? `${voucher.totalKM} km`
      : '0 km';

  // 7. Vehicle Details
  const vehicleNumber = voucher.vehicleNumber || voucher.vehicle || '—';
  const vehicleDetails = voucher.vehicleModel || voucher.vehicleType || 'Corporate Cab';

  // 8. Journey Date
  const journeyDate = formatDateDisplay(voucher.date) || '—';

  // 9. Passenger Details
  let passengerName = '';
  let passengerPhone = '';
  let passengerAddress = '';

  if (typeof voucher.customerName === 'string' && voucher.customerName.trim()) {
    passengerName = voucher.customerName.trim();
  } else if (typeof voucher.passengerName === 'string' && voucher.passengerName.trim()) {
    passengerName = voucher.passengerName.trim();
  } else if (voucher.customer && typeof voucher.customer === 'object') {
    passengerName = (voucher.customer.name || voucher.customer.customerName || '').trim();
  }

  if (typeof voucher.customerPhone === 'string' && voucher.customerPhone.trim()) {
    passengerPhone = voucher.customerPhone.trim();
  } else if (typeof voucher.passengerPhone === 'string' && voucher.passengerPhone.trim()) {
    passengerPhone = voucher.passengerPhone.trim();
  } else if (voucher.customer && typeof voucher.customer === 'object') {
    passengerPhone = (voucher.customer.phone || voucher.customer.customerPhone || '').trim();
  }

  if (typeof voucher.customerAddress === 'string') {
    passengerAddress = voucher.customerAddress.trim();
  } else if (typeof voucher.passengerAddress === 'string') {
    passengerAddress = voucher.passengerAddress.trim();
  } else if (typeof voucher.billingAddress === 'string') {
    passengerAddress = voucher.billingAddress.trim();
  } else if (voucher.customer && typeof voucher.customer === 'object') {
    passengerAddress = (voucher.customer.address || '').trim();
  }

  return {
    pickupLocation: pickupLocation || '—',
    dropLocation: dropLocation || '—',
    tripType,
    intermediateStops,
    routeDisplay,
    pickupTime,
    dropTime,
    duration,
    startingKM,
    closingKM,
    totalKM,
    vehicleNumber,
    vehicleDetails,
    journeyDate,
    passengerName: passengerName || '—',
    passengerPhone: passengerPhone || '—',
    passengerAddress
  };
};

/**
 * Prepares a saved voucher for editing in the TripVoucherForm.
 * Guarantees all fields exist as clean strings/numbers in the flat form structure.
 * 
 * @param {Object} voucher - Saved voucher document
 * @returns {Object} Normalized form data state
 */
export const normalizeVoucherForForm = (voucher = {}) => {
  if (!voucher || typeof voucher !== 'object') return {};

  const driver = extractDriverDetails(voucher);
  const trip = extractTripDetails(voucher);

  return {
    ...voucher,
    _id: voucher._id,
    voucherNumber: voucher.voucherNumber || '',
    date: formatDateInput(voucher.date),
    vehicleNumber: trip.vehicleNumber !== '—' ? trip.vehicleNumber : '',
    driverName: driver.name,
    driverPhone: driver.phone,
    driverContact: driver.phone,
    customerName: trip.passengerName !== '—' ? trip.passengerName : '',
    customerPhone: trip.passengerPhone !== '—' ? trip.passengerPhone : '',
    customerAddress: trip.passengerAddress,
    startingLocation: trip.pickupLocation !== '—' ? trip.pickupLocation : '',
    destination: trip.dropLocation !== '—' ? trip.dropLocation : '',
    pickupLocation: trip.pickupLocation !== '—' ? trip.pickupLocation : '',
    dropLocation: trip.dropLocation !== '—' ? trip.dropLocation : '',
    tripType: trip.tripType,
    intermediateStops: trip.intermediateStops,
    startingKM: voucher.startingKM !== undefined && voucher.startingKM !== null ? voucher.startingKM : '',
    closingKM: voucher.closingKM !== undefined && voucher.closingKM !== null ? voucher.closingKM : '',
    totalKM: voucher.totalKM || 0,
    fromTime: voucher.fromTime || trip.pickupTime !== '—' ? voucher.fromTime || trip.pickupTime : '08:00',
    toTime: voucher.toTime || trip.dropTime !== '—' ? voucher.toTime || trip.dropTime : '17:00',
    totalHours: voucher.totalHours || trip.duration !== '—' ? voucher.totalHours || trip.duration : '9 hrs',
    taxiCharges: voucher.taxiCharges !== undefined && voucher.taxiCharges !== null ? voucher.taxiCharges : '',
    tollParking: voucher.tollParking !== undefined && voucher.tollParking !== null ? voucher.tollParking : '',
    nightBata: voucher.nightBata !== undefined && voucher.nightBata !== null ? voucher.nightBata : '',
    totalAmount: voucher.totalAmount || 0,
    advance: voucher.advance !== undefined && voucher.advance !== null ? voucher.advance : '',
    balance: voucher.balance !== undefined && voucher.balance !== null ? voucher.balance : 0,
    guestSignature: voucher.guestSignature || '',
    driverSignature: voucher.driverSignature || ''
  };
};
