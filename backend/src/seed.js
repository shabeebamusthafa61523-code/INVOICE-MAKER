const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Invoice = require('./models/Invoice');
const Counter = require('./models/Counter');

dotenv.config({ path: __dirname + '/../.env' });

const seedSampleInvoice = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/destin_cabs');
    console.log('[Seed] Connected to MongoDB');

    const existing = await Invoice.findOne({ invoiceNumber: 'SX-2026-0001' });
    if (!existing) {
      await Invoice.create({
        invoiceNumber: 'SX-2026-0001',
        date: new Date(),
        paymentStatus: 'Partial',
        paymentMode: 'UPI',
        customerName: 'Arjun Menon',
        customerAddress: 'Changaramkulam, Malappuram, Kerala 679575',
        customerPhone: '9846458514',
        items: [
          { description: '550W Solar Panel', quantity: 6, unitPrice: 14500, total: 87000 },
          { description: '3kW Solar Inverter', quantity: 1, unitPrice: 38000, total: 38000 },
          { description: 'Installation & Wiring', quantity: 1, unitPrice: 12000, total: 12000 }
        ],
        subtotal: 137000,
        taxPercent: 0,
        taxAmount: 0,
        discount: 2000,
        totalAmount: 135000,
        advance: 50000,
        balance: 85000,
        notes: 'Standard 5-year inverter warranty included.',
        customerSignature: '',
        authorizedSignature: ''
      });
      console.log('[Seed] Sample invoice SX-2026-0001 created.');
    } else {
      console.log('[Seed] Sample invoice already present.');
    }

    await Counter.findOneAndUpdate(
      { id: 'invoice_2026' },
      { $max: { seq: 1 } },
      { upsert: true }
    );

    console.log('[Seed] Done');
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exit(1);
  }
};

seedSampleInvoice();
