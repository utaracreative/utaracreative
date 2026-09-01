'use client';
import { useState } from 'react';

const FAQS = [
    { q: 'Saya pemula tanpa skill edit video, apa bisa ikut?', a: 'Bisa banget! Materi dirancang dari nol dengan tools AI otomatis. Mayoritas alumni sukses kami awalnya tidak punya pengalaman editing sama sekali.' },
    { q: 'Apa keuntungan masuk ke Grup VIP Member?', a: 'Kamu mendapat akses seumur hidup untuk konsultasi, tanya jawab langsung bareng mentor, dan bocoran update algoritma harian bersama 1.200+ kreator.' },
    { q: 'Apa saja jalur monetisasi yang dipelajari?', a: 'Lengkap: FB PRO (In-Stream Ads untuk dapat dollar), endorse brand, jasa pembuatan video untuk bisnis/UMKM, hingga produk digital dan affiliate.' },
    { q: 'Kenapa materinya Video Modul, bukan Live Zoom?', a: 'Supaya kamu bisa belajar fleksibel kapan saja tanpa terikat jam, bisa diulang sepuasnya, dan gratis update video saat ada fitur/tools AI baru.' },
    { q: 'Berapa lama masa aktif akses materi?', a: 'Akses seumur hidup (Lifetime). Cukup bayar 1x tanpa biaya bulanan atau tahunan.' },
    { q: 'Berapa lama akses dikirim setelah transfer?', a: 'Akses diproses cepat dan langsung dikirim ke email kamu setelah konfirmasi pembayaran.' },
    { q: 'Apakah benar bisa gajian dollar dari Indonesia?', a: 'Bisa. Modul 6 memandu step-by-step setup pajak W-8BEN & penarikan dollar langsung ke rekening bank lokal (BCA, Mandiri, BRI, dll).' },
    { q: 'Apakah ada garansi?', a: 'Ya, kami menyediakan garansi uang kembali sesuai syarat dan ketentuan yang berlaku.' },
];

/**
 * Komponen FAQ accordion.
 * Client component karena memerlukan state untuk melacak item yang terbuka.
 */
export default function FAQSection() {
    const [openFaq, setOpenFaq] = useState(null);
    const toggleFaq = i => setOpenFaq(openFaq === i ? null : i);

    return (
        <section id="faq" style={{ textAlign: 'center' }}>
            <div className="section-tag">FAQ</div>
            <h2 className="section-title">Pertanyaan yang<br />Sering Ditanyain</h2>
            <div className="faq-list">
                {FAQS.map((f, i) => (
                    <div key={i} className={`faq-item${openFaq === i ? ' open' : ''}`}>
                        <div className="faq-q" onClick={() => toggleFaq(i)}>
                            {f.q}
                            <span className="faq-icon">+</span>
                        </div>
                        <div className="faq-a">{f.a}</div>
                    </div>
                ))}
            </div>
        </section>
    );
}
