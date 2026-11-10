import React from 'react';
import DestinLogo from './DestinLogo';
import { formatCurrency } from '../utils/formatters';
import { extractDriverDetails, extractTripDetails } from '../utils/voucherAdapter';
import './TripVoucherPrint.css';

/**
 * Dedicated Print Component for Destin Cabs Trip Voucher
 * Renders ONLY during browser printing (window.print()) on standard A4 portrait.
 * Clean, pure white corporate theme with original logo preserved.
 * 
 * @param {Object} props
 * @param {Object} props.voucher - The voucher data object to print
 */
const TripVoucherPrint = ({ voucher = {} }) => {
  const driver = extractDriverDetails(voucher);
  const trip = extractTripDetails(voucher);

  const voucherNumber = voucher.voucherNumber || '—';
  const journeyDate = trip.journeyDate || '—';
  const vehicleNumber = trip.vehicleNumber || '—';
  const vehicleDetails = trip.vehicleDetails || 'Corporate Cab';

  const taxiCharges = Number(voucher.taxiCharges) || 0;
  const tollParking = Number(voucher.tollParking) || 0;
  const nightBata = Number(voucher.nightBata) || 0;
  const totalAmount = Number(voucher.totalAmount) || (taxiCharges + tollParking + nightBata);
  const advance = Number(voucher.advance) || 0;
  const balance = voucher.balance !== undefined ? Number(voucher.balance) : (totalAmount - advance);

  const hasGuestSig = Boolean(
    voucher &&
    voucher.guestSignature &&
    typeof voucher.guestSignature === 'string' &&
    voucher.guestSignature.length > 20
  );
  const hasDriverSig = Boolean(
    voucher &&
    voucher.driverSignature &&
    typeof voucher.driverSignature === 'string' &&
    voucher.driverSignature.length > 20
  );

  return (
    <div className="tv-print-doc">
      
      {/* ============================================================== */}
      {/* 1. CORPORATE HEADER: Official Logo, Legal Name & Contact       */}
      {/* ============================================================== */}
      <div className="tv-print-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          
          {/* Logo & Legal Entity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ shrink: 0 }}>
              <DestinLogo variant="square" style={{ height: '36px', width: 'auto', display: 'block' }} />
            </div>
            <div>
              <div style={{ fontSize: '11pt', fontWeight: 900, color: '#222222', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                DESTIN PRIVATE LIMITED
              </div>
              <div style={{ fontSize: '8pt', fontWeight: 700, color: '#666666', letterSpacing: '0.5px', textTransform: 'uppercase', marginTop: '2px' }}>
                DESTIN CABS • PREMIUM CORPORATE MOBILITY
              </div>
              <div style={{ fontSize: '7.5pt', color: '#666666', marginTop: '3px', maxWidth: '380px', lineHeight: 1.25 }}>
                Suite No.1067, 2nd, Kc Arcade, 24/1701, near TV Centre, P.O, CSEZ, Kakkanad, Kochi, Keralam 682037
              </div>
            </div>
          </div>

          {/* Document Title & Contact */}
          <div style={{ textAlign: 'right', shrink: 0 }}>
            <div style={{ display: 'inline-block', backgroundColor: '#F8F9FA', color: '#222222', border: '1px solid #E5E5E5', padding: '4px 12px', borderRadius: '4px', fontWeight: 900, fontSize: '11pt', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              TRIP VOUCHER
            </div>
            <div style={{ fontSize: '9pt', fontWeight: 800, color: '#222222', marginTop: '5px' }}>
              📞 +91 95268 86600
            </div>
            <div style={{ fontSize: '7pt', color: '#666666', fontWeight: 600, letterSpacing: '0.8px', marginTop: '2px' }}>
              SAFE • COMFORTABLE • ON TIME
            </div>
          </div>

        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. METADATA STRIP: Voucher No, Journey Date, Vehicle Details   */}
      {/* ============================================================== */}
      <table className="tv-print-table" style={{ borderTop: 'none' }}>
        <tbody>
          <tr>
            <th style={{ width: '33.33%' }}>Voucher Number</th>
            <th style={{ width: '33.33%' }}>Journey Date</th>
            <th style={{ width: '33.34%' }}>Vehicle Details</th>
          </tr>
          <tr>
            <td style={{ fontSize: '11pt', fontWeight: 800, color: '#222222', fontFamily: 'Arial, Helvetica, sans-serif' }}>
              {voucherNumber}
            </td>
            <td style={{ fontSize: '10pt', fontWeight: 600, color: '#222222' }}>
              {journeyDate}
            </td>
            <td style={{ fontSize: '10pt', fontWeight: 800, color: '#222222', textTransform: 'uppercase' }}>
              {vehicleNumber} {vehicleDetails !== 'Corporate Cab' && <span style={{ fontSize: '8pt', fontWeight: 500, color: '#666666' }}>({vehicleDetails})</span>}
            </td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 3. CUSTOMER & DRIVER DETAILS (2-Column Grid)                  */}
      {/* ============================================================== */}
      <table className="tv-print-table" style={{ borderTop: 'none' }}>
        <tbody>
          <tr>
            <th style={{ width: '50%' }}>Guest / Passenger Details</th>
            <th style={{ width: '50%' }}>Driver Information</th>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top', height: '64px', wordBreak: 'break-word' }}>
              <div style={{ fontSize: '9.5pt', fontWeight: 800, color: '#222222' }}>
                {trip.passengerName}
              </div>
              <div style={{ fontSize: '8.5pt', color: '#222222', marginTop: '2px' }}>
                <strong>Contact:</strong> {trip.passengerPhone}
              </div>
              {trip.passengerAddress && (
                <div style={{ fontSize: '8pt', color: '#666666', marginTop: '2px', lineHeight: 1.25 }}>
                  <strong>Address:</strong> {trip.passengerAddress}
                </div>
              )}
            </td>
            <td style={{ verticalAlign: 'top', height: '64px', wordBreak: 'break-word' }}>
              <div style={{ fontSize: '9.5pt', fontWeight: 800, color: '#222222' }}>
                {driver.name || '—'}
              </div>
              <div style={{ fontSize: '8.5pt', color: '#222222', marginTop: '2px' }}>
                <strong>Mobile / Contact:</strong> {driver.phone || 'Not provided'}
              </div>
              <div style={{ fontSize: '7.5pt', color: '#222222', fontWeight: 700, marginTop: '4px' }}>
                ✓ Authorized Corporate Chauffeur
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 4. TRIP DETAILS, ROUTE & TIME DURATION LOG                     */}
      {/* ============================================================== */}
      <table className="tv-print-table" style={{ borderTop: 'none' }}>
        <tbody>
          <tr>
            <th colSpan="3" style={{ width: '50%' }}>
              Journey Route ({trip.tripType})
            </th>
            <th colSpan="3" style={{ width: '50%' }}>
              Time & Duration Log
            </th>
          </tr>
          <tr>
            <td colSpan="3" style={{ verticalAlign: 'top', wordBreak: 'break-word' }}>
              <div style={{ fontSize: '8.5pt', color: '#222222', lineHeight: 1.35 }}>
                <strong>Pickup / From:</strong> {trip.pickupLocation}
              </div>
              {trip.intermediateStops && trip.intermediateStops.length > 0 && (
                <div style={{ fontSize: '8pt', color: '#666666', marginTop: '2px', lineHeight: 1.25 }}>
                  <strong>Via Stops:</strong> {trip.intermediateStops.join(', ')}
                </div>
              )}
              <div style={{ fontSize: '8.5pt', color: '#222222', marginTop: '2px', lineHeight: 1.35 }}>
                <strong>Drop / To:</strong> {trip.dropLocation}
              </div>
            </td>
            <td colSpan="3" style={{ verticalAlign: 'top' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8.5pt' }}>
                <span><strong>Start:</strong> {trip.pickupTime}</span>
                <span><strong>End:</strong> {trip.dropTime}</span>
                <span><strong>Duration:</strong> <strong style={{ color: '#222222' }}>{trip.duration}</strong></span>
              </div>
              <div style={{ fontSize: '7.5pt', color: '#666666', marginTop: '6px' }}>
                Trip Type: <strong>{trip.tripType}</strong> • Vehicle: <strong>{vehicleNumber}</strong>
              </div>
            </td>
          </tr>
          <tr>
            <th style={{ width: '16.66%' }}>Starting KM</th>
            <th style={{ width: '16.66%' }}>Closing KM</th>
            <th style={{ width: '16.68%' }}>Total KM</th>
            <th style={{ width: '16.66%' }}>Starting Time</th>
            <th style={{ width: '16.66%' }}>Closing Time</th>
            <th style={{ width: '16.68%' }}>Trip Duration</th>
          </tr>
          <tr style={{ textAlign: 'center' }}>
            <td style={{ fontWeight: 600 }}>{trip.startingKM}</td>
            <td style={{ fontWeight: 600 }}>{trip.closingKM}</td>
            <td style={{ fontWeight: 800, color: '#222222', backgroundColor: '#F8F9FA' }}>{trip.totalKM}</td>
            <td>{trip.pickupTime}</td>
            <td>{trip.dropTime}</td>
            <td style={{ fontWeight: 700, color: '#222222' }}>{trip.duration}</td>
          </tr>
        </tbody>
      </table>

      {/* ============================================================== */}
      {/* 5. PAYMENT & CHARGES BREAKDOWN                                */}
      {/* ============================================================== */}
      <table className="tv-print-table" style={{ borderTop: 'none' }}>
        <thead>
          <tr>
            <th style={{ width: '40%' }}>Charge Description</th>
            <th style={{ width: '20%', textAlign: 'right' }}>Rate / Type</th>
            <th style={{ width: '40%', textAlign: 'right' }}>Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Taxi Hire Charges (Base / Distance / Time)</td>
            <td style={{ textAlign: 'right', color: '#666666', fontSize: '8.5pt' }}>Tariff</td>
            <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'Arial, Helvetica, sans-serif' }}>
              {formatCurrency(taxiCharges)}
            </td>
          </tr>
          <tr>
            <td>Toll Gates & Parking Charges</td>
            <td style={{ textAlign: 'right', color: '#666666', fontSize: '8.5pt' }}>Actuals</td>
            <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'Arial, Helvetica, sans-serif' }}>
              {formatCurrency(tollParking)}
            </td>
          </tr>
          <tr>
            <td>Night Bata / Driver Allowance</td>
            <td style={{ textAlign: 'right', color: '#666666', fontSize: '8.5pt' }}>Allowance</td>
            <td style={{ textAlign: 'right', fontWeight: 600, fontFamily: 'Arial, Helvetica, sans-serif' }}>
              {formatCurrency(nightBata)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Financial Summary Box */}
      <div style={{ backgroundColor: '#F8F9FA', color: '#222222', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #E5E5E5', borderTop: 'none', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
        <div>
          <div style={{ fontSize: '7.5pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#666666' }}>
            Total Charges
          </div>
          <div style={{ fontSize: '13pt', fontWeight: 900, fontFamily: 'Arial, Helvetica, sans-serif', color: '#222222', marginTop: '1px' }}>
            {formatCurrency(totalAmount)}
          </div>
        </div>

        <div style={{ borderLeft: '1px solid #E5E5E5', paddingLeft: '20px' }}>
          <div style={{ fontSize: '7.5pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#666666' }}>
            Advance Paid
          </div>
          <div style={{ fontSize: '11pt', fontWeight: 800, fontFamily: 'Arial, Helvetica, sans-serif', color: '#222222', marginTop: '1px' }}>
            {formatCurrency(advance)}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', color: '#222222', border: '2px solid #222222', padding: '6px 14px', borderRadius: '6px', textAlign: 'right', minWidth: '160px', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          <div style={{ fontSize: '7pt', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Net Balance Due
          </div>
          <div style={{ fontSize: '14pt', fontWeight: 900, fontFamily: 'Arial, Helvetica, sans-serif', marginTop: '1px' }}>
            {formatCurrency(balance)}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 6. SIGNATURES (Guest & Driver)                                */}
      {/* ============================================================== */}
      <table className="tv-print-table" style={{ borderTop: 'none' }}>
        <tbody>
          <tr>
            <th style={{ width: '50%', textAlign: 'center' }}>Authorized Guest Signature</th>
            <th style={{ width: '50%', textAlign: 'center' }}>Driver / Representative Signature</th>
          </tr>
          <tr>
            <td style={{ height: '70px', verticalAlign: 'bottom', textAlign: 'center', padding: '8px' }}>
              {hasGuestSig ? (
                <img
                  src={voucher.guestSignature}
                  alt="Guest Signature"
                  style={{ maxHeight: '52px', maxWidth: '180px', display: 'block', margin: '0 auto' }}
                />
              ) : (
                <div style={{ color: '#CCCCCC', fontSize: '8pt', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px dashed #CCCCCC', margin: '0 30px' }}>
                  (Physical Sign Above)
                </div>
              )}
              <div style={{ fontSize: '7.5pt', fontWeight: 700, color: '#222222', textTransform: 'uppercase', marginTop: '4px' }}>
                Customer Signature
              </div>
            </td>
            <td style={{ height: '70px', verticalAlign: 'bottom', textAlign: 'center', padding: '8px' }}>
              {hasDriverSig ? (
                <img
                  src={voucher.driverSignature}
                  alt="Driver Signature"
                  style={{ maxHeight: '52px', maxWidth: '180px', display: 'block', margin: '0 auto' }}
                />
              ) : (
                <div style={{ color: '#CCCCCC', fontSize: '8pt', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px dashed #CCCCCC', margin: '0 30px' }}>
                  (Physical Sign Above)
                </div>
              )}
              <div style={{ fontSize: '7.5pt', fontWeight: 700, color: '#222222', textTransform: 'uppercase', marginTop: '4px' }}>
                Driver Signature
              </div>
            </td>
          </tr>
        </tbody>
      </table>

    </div>
  );
};

export default TripVoucherPrint;
