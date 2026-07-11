import dbConnect from './db';
import Order from './models/Order';
import Settings from './models/Settings';
import { sendReminderEmail } from './sendEmail';

// Flag to prevent multiple instances in development / Next.js Fast Refresh
if (!global.__cronInitialized) {
    global.__cronInitialized = false;
}

export const initBackgroundCrons = () => {
    if (global.__cronInitialized) return;
    global.__cronInitialized = true;

    console.log('✅ [Background Crons] Initialized');

    // 1. Keep-Alive Ping every 5 minutes to prevent MongoDB connection drop
    const pingTimer = setInterval(async () => {
        try {
            await dbConnect();
            await Settings.findOne({ key: 'ping' }).lean();
        } catch (err) {
            // silent ignore
        }
    }, 5 * 60 * 1000); // 5 mins
    pingTimer.unref(); // Prevent blocking Node.js process exit

    // 2. Daily Tasks (Cleanup & Reminders)
    // Cek setiap 1 jam, lakukan eksekusi jika hari sudah berganti.
    let lastExecutedDay = new Date().getDate(); // Mulai hitung hari ini
    
    // Taruh timeout ringan agar eksekusi instan pertama kali server up tidak membebani start
    const startTimeout = setTimeout(() => {
        runDailyTasks(); 
    }, 10000);
    startTimeout.unref();

    const dailyTimer = setInterval(() => {
        const currentDay = new Date().getDate();
        if (currentDay !== lastExecutedDay) {
            lastExecutedDay = currentDay;
            runDailyTasks();
        }
    }, 60 * 60 * 1000); // 1 hour check
    dailyTimer.unref();
};

async function runDailyTasks() {
    try {
        await dbConnect();
        console.log('⏳ [Background Crons] Running daily tasks (Cleanup & Reminders)...');

        // ==== CLEANUP TASK ====
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        await Order.updateMany(
            {
                status: 'approved',
                paymentProofUrl: { $ne: '' },
                $or: [
                    { approvedAt: { $lt: oneDayAgo } },
                    { approvedAt: { $exists: false }, updatedAt: { $lt: oneDayAgo } }
                ]
            },
            { $set: { paymentProofUrl: '' } }
        );

        const autoRejectSetting = await Settings.findOne({ key: 'autoRejectDays' }).lean();
        let autoRejectDays = 3;
        if (autoRejectSetting && autoRejectSetting.value && !isNaN(parseInt(autoRejectSetting.value, 10))) {
            autoRejectDays = parseInt(autoRejectSetting.value, 10);
        }

        const rejectThresholdDate = new Date(Date.now() - autoRejectDays * 24 * 60 * 60 * 1000);
        await Order.updateMany(
            {
                status: 'pending',
                createdAt: { $lt: rejectThresholdDate },
                reminderSent: true
            },
            { $set: { status: 'rejected' } }
        );

        // ==== REMINDER TASK ====
        const pendingOrders = await Order.find({
            status: 'pending',
            createdAt: { $lt: oneDayAgo },
            reminderSent: { $ne: true }
        });

        for (const order of pendingOrders) {
            try {
                const res = await sendReminderEmail({ order });
                order.reminderSent = true;
                await order.save();
            } catch (err) {
                // error seding reminder
            }
        }

        console.log('✅ [Background Crons] Daily tasks completed successfully');
    } catch (error) {
        console.error('❌ [Background Crons Error]', error);
    }
}
