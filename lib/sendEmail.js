import nodemailer from 'nodemailer';
import dbConnect from './db.js';
import Settings from './models/Settings.js';

export async function sendEmail({ to, subject, html }) {
  await dbConnect();

  const smtpHostSetting = await Settings.findOne({ key: 'smtpHost' });
  const smtpPortSetting = await Settings.findOne({ key: 'smtpPort' });
  const smtpUserSetting = await Settings.findOne({ key: 'smtpUser' });
  const smtpPassSetting = await Settings.findOne({ key: 'smtpPass' });
  const smtpFromSetting = await Settings.findOne({ key: 'smtpFrom' });

  const host = smtpHostSetting?.value || process.env.SMTP_HOST;
  const port = smtpPortSetting?.value || process.env.SMTP_PORT || 587;
  const user = smtpUserSetting?.value || process.env.SMTP_USER;
  const pass = smtpPassSetting?.value || process.env.SMTP_PASS;
  const from = smtpFromSetting?.value || process.env.SMTP_FROM || user;

  if (!host || !user || !pass) {
    console.warn('[Email] SMTP not configured, skipping email.');
    return { success: false, error: 'SMTP not configured' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false, // tolerate self-signed certs on some SMTP hosts
    },
    connectionTimeout: 10000, // 10s timeout
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  // Retry up to 3 times on transient errors
  const MAX_RETRIES = 3;
  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const info = await transporter.sendMail({ from, to, subject, html });
      console.log(`[Email] Sent to ${to} on attempt ${attempt}. MessageId: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      lastError = err;
      console.error(`[Email] Attempt ${attempt} failed for ${to}:`, err.message);
      
      // Stop retrying if the email address is invalid, blocked, or has permanent routing error
      const isPermanentError = err.responseCode >= 500 || err.code === 'EENVELOPE' || err.code === 'EDNS';
      if (isPermanentError) {
        console.warn(`[Email] Permanent error detected for ${to}. Skipping further retries.`);
        break;
      }

      if (attempt < MAX_RETRIES) {
        await new Promise(r => setTimeout(r, 1000 * attempt)); // exponential backoff
      }
    }
  }

  console.error(`[Email] All ${MAX_RETRIES} attempts failed for ${to}:`, lastError?.message);
  return { success: false, error: lastError?.message };
}

export async function sendApprovalEmail({ order, productLink }) {
  await dbConnect();
  const templateSetting = await Settings.findOne({ key: 'emailTemplate' });

  let links = [];
  try {
    links = JSON.parse(productLink);
    if (!Array.isArray(links)) links = [productLink];
  } catch {
    links = [productLink];
  }
  links = links.filter(l => {
    if (typeof l === 'string') return l && l.trim() !== '';
    if (l && typeof l === 'object') return l.url && l.url.trim() !== '';
    return false;
  });
  if (links.length === 0) links = ['#'];

  let productButtonsHtml = links.map((linkObj, i) => {
    const url = typeof linkObj === 'string' ? linkObj : linkObj.url;
    const name = typeof linkObj === 'string' ? '' : linkObj.name;
    const btnText = name ? name : `🚀 Akses Kelas ${links.length > 1 ? `Bagian ${i + 1}` : 'Sekarang'}`;
    
    return `
    <div style="margin-bottom: 16px;">
      <a href="${url}" class="btn">${btnText}</a>
      <p style="font-size: 0.88rem; color: #888; margin-top: 8px; line-height: 1.4;">Jika tombol tidak berfungsi, copy link ini:<br><a href="${url}" style="word-break: break-all; color: #3a3abf;">${url}</a></p>
    </div>
  `}).join('');

  let html = templateSetting?.value || getDefaultTemplate();

  html = html
    .replace(/{{name}}/g, order.name)
    .replace(/{{email}}/g, order.email)
    .replace(/{{orderId}}/g, order._id.toString())
    .replace(/{{amount}}/g, `Rp ${order.totalAmount.toLocaleString('id-ID')}`);

  if (html.includes('{{productButtonsBlock}}')) {
    html = html.replace(/{{productButtonsBlock}}/g, productButtonsHtml);
  } else {
    // Fallback in case old custom template was saved without the block variable
    const firstUrl = typeof links[0] === 'string' ? links[0] : links[0].url;
    html = html.replace(/{{productLink}}/g, firstUrl);
  }

  return sendEmail({
    to: order.email,
    subject: '🎉 Pembayaran Dikonfirmasi – Akses Kelas Kamu Sudah Siap!',
    html,
  });
}

export async function sendPendingPaymentEmail({ order }) {
  await dbConnect();

  const html = `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; }
  .container { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #ff9f43, #ff6b6b); padding: 40px 30px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 1.8rem; }
  .header p { color: rgba(255,255,255,0.9); margin: 8px 0 0; }
  .body { padding: 36px 30px; }
  .body h2 { color: #1a1a2e; margin-top: 0; }
  .body p { color: #555; line-height: 1.7; }
  .info-box { background: #fff8e6; border-left: 4px solid #ff9f43; padding: 16px 20px; border-radius: 8px; margin: 20px 0; }
  .footer { background: #f8f8f8; padding: 20px 30px; text-align: center; color: #999; font-size: 0.82rem; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>⚡ UtaraCreative</h1>
    <p>Menunggu Pembayaran</p>
  </div>
  <div class="body">
    <h2>Halo, ${order.name}! 👋</h2>
    <p>Terima kasih telah memesan <strong>Kelas AI Konten Viral</strong>. Order kamu berhasil kami catat.</p>
    <p>Langkah selanjutnya, silakan selesaikan pembayaran sesuai rincian di bawah ini:</p>
    
    <div class="info-box">
      <p style="margin:0 0 8px 0;"><strong>💳 Tujuan Transfer:</strong></p>
      <p style="margin:0; font-size: 1.2rem; color: #1a1a2e; font-weight:800;">${order.bankName}</p>
      <p style="margin:5px 0; font-size: 1.4rem; color: #ff6b6b; font-weight:900;">${order.bankNumber}</p>
      <p style="margin:0;">a.n <strong>${order.bankHolder}</strong></p>
    </div>

    <div class="info-box" style="background: #eef0ff; border-color: #845ef7;">
      <p style="margin:0 0 8px 0;"><strong>💰 Nominal Transfer:</strong></p>
      <p style="margin:0; font-size: 1.5rem; color: #3a3abf; font-weight:900;">Rp ${order.totalAmount.toLocaleString('id-ID')}</p>
      <p style="margin:8px 0 0 0; font-size: 0.8rem; color: #555;"><i>*Transfer persis hingga 3 digit terakhir (kode unik ${order.uniqueCode}) agar sistem dapat memverifikasi lebih cepat.</i></p>
    </div>

    <p>Setelah transfer, kamu bisa <strong>upload bukti transfer</strong> di halaman tagihan kamu agar admin bisa langsung memproses pesananmu.</p>
  </div>
  <div class="footer">© ${new Date().getFullYear()} UtaraCreative &middot; utaracreative.com</div>
</div>
</body>
</html>
`;

  return sendEmail({
    to: order.email,
    subject: `[Menunggu Pembayaran] Tagihan Kelas AI Konten Viral #${order._id.toString().slice(-6)}`,
    html,
  });
}

export async function sendReminderEmail({ order }) {
  await dbConnect();

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://utaracreative.com';
  const paymentUrl = `${baseUrl}/payment/${order._id}`;

  const html = `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; }
  .container { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #e74c3c, #c0392b); padding: 40px 30px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 1.8rem; }
  .header p { color: rgba(255,255,255,0.9); margin: 8px 0 0; }
  .body { padding: 36px 30px; }
  .body h2 { color: #1a1a2e; margin-top: 0; }
  .body p { color: #555; line-height: 1.7; }
  .info-box { background: #fff8e6; border-left: 4px solid #e74c3c; padding: 16px 20px; border-radius: 8px; margin: 20px 0; }
  .btn { display: inline-block; background: linear-gradient(135deg, #ff6b6b, #e74c3c); color: #fff; padding: 16px 36px; border-radius: 100px; text-decoration: none; font-weight: 700; font-size: 1rem; margin: 20px 0; }
  .footer { background: #f8f8f8; padding: 20px 30px; text-align: center; color: #999; font-size: 0.82rem; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>⚡ UtaraCreative</h1>
    <p>Pengingat Pembayaran</p>
  </div>
  <div class="body">
    <h2>Halo, ${order.name}! ⏰</h2>
    <p>Kami perhatikan kamu belum menyelesaikan pembayaran untuk <strong>Kelas AI Konten Viral</strong>.</p>
    <p>Kesempatan untuk belajar langsung cara monetisasi konten sudah di depan mata. Jangan lewatkan harga promo ini sebelum kembali normal!</p>
    
    <div class="info-box">
      <strong>Total Tagihan:</strong><br>
      <span style="font-size: 1.4rem; color: #e74c3c; font-weight:900;">Rp ${order.totalAmount.toLocaleString('id-ID')}</span><br>
      Tujuan Transfer: ${order.bankName} - ${order.bankNumber} a.n ${order.bankHolder}
    </div>

    <p>Klik tombol di bawah ini untuk melihat detail tagihan dan upload bukti transfer jika kamu sudah membayar:</p>
    <a href="${paymentUrl}" class="btn">💳 Bayar / Upload Bukti Transfer</a>
  </div>
  <div class="footer">© ${new Date().getFullYear()} UtaraCreative &middot; utaracreative.com</div>
</div>
</body>
</html>
`;

  return sendEmail({
    to: order.email,
    subject: `⏰ Pengingat: Selesaikan Pembayaran Kelas AI Konten Viral Kamu!`,
    html,
  });
}

function getDefaultTemplate() {
  return `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; }
  .container { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #ff6b6b, #c77dff); padding: 40px 30px; text-align: center; }
  .header h1 { color: #fff; margin: 0; font-size: 1.8rem; }
  .header p { color: rgba(255,255,255,0.9); margin: 8px 0 0; }
  .body { padding: 36px 30px; }
  .body h2 { color: #1a1a2e; margin-top: 0; }
  .body p { color: #555; line-height: 1.7; }
  .btn { display: inline-block; background: linear-gradient(135deg, #ff6b6b, #c77dff); color: #fff; padding: 16px 36px; border-radius: 100px; text-decoration: none; font-weight: 700; font-size: 1rem; margin: 20px 0; }
  .info-box { background: #f8f4ff; border-left: 4px solid #c77dff; padding: 16px 20px; border-radius: 8px; margin: 20px 0; }
  .footer { background: #f8f8f8; padding: 20px 30px; text-align: center; color: #999; font-size: 0.82rem; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>⚡ UtaraCreative</h1>
    <p>Kelas AI Konten Viral</p>
  </div>
  <div class="body">
    <h2>Halo, {{name}}! 🎉</h2>
    <p>Pembayaran kamu telah <strong>dikonfirmasi</strong>. Selamat bergabung di <strong>Kelas AI Konten Viral</strong>!</p>
    <div class="info-box">
      <strong>Detail Order:</strong><br>
      📧 Email: {{email}}<br>
      🆔 Order ID: {{orderId}}<br>
      💰 Total: {{amount}}
    </div>
    <p>Klik tombol di bawah untuk mengakses materi kelas kamu:</p>
    {{productButtonsBlock}}
  </div>
  <div class="footer">© ${new Date().getFullYear()} UtaraCreative &middot; utaracreative.com</div>
</div>
</body>
</html>
`;
}

export async function sendRejectionEmail({ order }) {
  const waAdminSetting = await Settings.findOne({ key: 'waAdmin' }).catch(() => null);
  const waAdmin = waAdminSetting?.value || '6281234567890';
  const waLink = `https://wa.me/${waAdmin}?text=${encodeURIComponent(`Halo, saya ${order.name} ingin konfirmasi mengenai pesanan saya (ID: ${order._id}) yang ditolak.`)}`;

  const html = `
<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
  body { margin: 0; font-family: 'Segoe UI', sans-serif; background: #f9f5f0; }
  .wrap { max-width: 560px; margin: 32px auto; background: #fff; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
  .header { background: linear-gradient(135deg, #ff6b6b, #ff9f43); padding: 32px 28px; text-align: center; color: #fff; }
  .header h1 { margin: 0 0 8px; font-size: 1.4rem; }
  .header p { margin: 0; opacity: .9; font-size: .9rem; }
  .body { padding: 28px 28px 20px; }
  .info-box { background: #fff8ed; border-left: 4px solid #ff9f43; border-radius: 10px; padding: 14px 18px; margin: 18px 0; font-size: .88rem; line-height: 1.8; color: #5a4020; }
  .btn { display: inline-block; margin: 18px auto; padding: 14px 32px; background: #25d366; color: #fff; border-radius: 50px; text-decoration: none; font-weight: 800; font-size: .95rem; }
  .footer { background: #f9f5f0; text-align: center; padding: 16px; font-size: .78rem; color: #aaa; }
</style></head><body>
<div class="wrap">
  <div class="header">
    <h1>⚠️ Pembayaran Tidak Terverifikasi</h1>
    <p>Ada kendala dengan konfirmasi pesanan kamu</p>
  </div>
  <div class="body">
    <p>Halo <strong>${order.name}</strong>,</p>
    <p>Kami memeriksa bukti pembayaran yang kamu kirimkan, namun sayangnya <strong>pembayaran tidak dapat kami verifikasi</strong> saat ini.</p>
    <p>Kemungkinan penyebabnya:</p>
    <ul style="color:#5a5a7a;line-height:2;font-size:.9rem;">
      <li>Jumlah transfer tidak sesuai (termasuk kode unik)</li>
      <li>Bukti transfer tidak jelas / tidak terbaca</li>
      <li>Transfer ke rekening yang berbeda</li>
    </ul>
    <div class="info-box">
      <strong>Detail Pesanan:</strong><br>
      🆔 Order ID: ${order._id}<br>
      💰 Total Tagihan: Rp ${order.totalAmount?.toLocaleString('id-ID')}<br>
      🏦 Bank: ${order.bankName} - ${order.bankNumber}
    </div>
    <p>Jika kamu yakin sudah melakukan transfer dengan benar, silakan hubungi kami melalui WhatsApp dan sertakan bukti transfer yang jelas.</p>
    <center><a href="${waLink}" class="btn">💬 Hubungi CS via WhatsApp</a></center>
    <p style="font-size:.82rem;color:#aaa;text-align:center;">Tim UtaraCreative akan membantu kamu dalam 1x24 jam.</p>
  </div>
  <div class="footer">© ${new Date().getFullYear()} UtaraCreative &middot; utaracreative.com</div>
</div>
</body></html>
`;

  return sendEmail({
    to: order.email,
    subject: `⚠️ Pembayaran Tidak Terverifikasi – Order ${order._id}`,
    html,
  });
}
