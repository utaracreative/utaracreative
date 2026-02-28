import mongoose from 'mongoose';

const BankAccountSchema = new mongoose.Schema({
    bankName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    accountHolder: { type: String, required: true },
    logoEmoji: { type: String, default: '🏦' },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.BankAccount || mongoose.model('BankAccount', BankAccountSchema);
