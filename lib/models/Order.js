import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    productName: { type: String, default: 'Kelas AI Konten Viral' },
    amount: { type: Number, required: true },
    uniqueCode: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    bankId: { type: mongoose.Schema.Types.ObjectId, ref: 'BankAccount' },
    bankName: { type: String },
    bankNumber: { type: String },
    bankHolder: { type: String },
    paymentProofUrl: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    approvedAt: { type: Date },
    pixelEventFired: { type: Boolean, default: false },
    tiktokEventFired: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    reminderSent: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    clientIp: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    fbp: { type: String, default: '' },
    fbc: { type: String, default: '' },
    ttclid: { type: String, default: '' },
    source: { type: String, default: 'organic' },
    fuForStatus: { type: String, default: '' }, // Status order saat terakhir di-FU (pending/approved/rejected)
}, {
    timestamps: true,
});

// Indexes for Admin Dashboard Performance
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ email: 1 });
OrderSchema.index({ phone: 1 });


export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
