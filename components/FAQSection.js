'use client';
import { useState } from 'react';

const FAQS = [
    { q: 'Saya benar-benar pemula, belum pernah edit video sama sekali — bisa ikut?', a: 'Justru ini dirancang untuk kamu yang dari nol. Semua tools yang diajarkan bisa dipakai tanpa pengalaman editing apapun. Materi VIDEO modul disampaikan step-by-step dengan sangat jelas. Peserta yang paling cepat hasilnya justru yang mulai dari nol — karena tidak ada kebiasaan lama yang harus diubah.' },
    { q: 'Apa itu Grup VIP dan apa bedanya dengan kelas biasa?', a: 'Grup VIP adalah komunitas eksklusif khusus member Dunia Konten yang bisa kamu akses seumur hidup. Di sana kamu bisa diskusi strategi, tanya jawab langsung dengan mentor, dapat update info tools & algoritma terbaru, dan terhubung dengan sesama kreator. Ini bukan grup biasa — aktif dan dimoderasi langsung oleh tim kami.' },
    { q: 'Apa saja platform monetisasi yang diajarkan?', a: 'Lengkap! FB PRO (In-Stream Ads untuk dapat dollar), strategi endorse & brand deal, jasa pembuatan konten untuk UMKM/bisnis, jualan produk digital, hingga affiliate marketing dari tools AI yang kamu pakai. Satu skill konten AI bisa jadi banyak sumber income.' },
    { q: 'Kenapa sistemnya pakai VIDEO modul, bukan live class?', a: 'VIDEO modul jauh lebih fleksibel — kamu bisa belajar kapan saja, diulang berkali-kali, dan tidak perlu hadir di jam tertentu. Dan yang terpenting: setiap kali ada update materi atau tools baru, video langsung diperbarui dan kamu dapat aksesnya gratis tanpa bayar lagi.' },
    { q: 'Berapa lama saya bisa akses materinya?', a: 'Seumur hidup. Bayar sekali, akses selamanya — termasuk semua update materi yang akan terus ditambahkan. Bukan langganan, bukan paket tahunan.' },
    { q: 'Bagaimana cara daftar dan bayarnya?', a: 'Klik tombol daftar, isi data, pilih metode bayar (transfer bank atau QRIS). Setelah konfirmasi transfer, akses langsung dikirim ke emailmu. Prosesnya sekitar 5 menit.' },
    { q: 'Berapa lama setelah bayar saya dapat aksesnya?', a: 'Rata-rata kurang dari 2 jam. Maksimal 1x24 jam di hari kerja. Kami verifikasi cepat — kamu tidak akan dibiarkan menunggu lama.' },
    { q: 'Apakah beneran bisa dapat dollar dari Indonesia?', a: 'Ya, bisa. Di Modul 6 kita bahas langkah demi langkah cara daftar Facebook PRO dari Indonesia, syarat minimum yang sering disalahpahami, dan cara menarik dollar ke rekening lokal. Sudah banyak alumni kami yang membuktikan — cek saja #duniakontenmember di Instagram.' },
    { q: 'Ada garansinya?', a: 'Ada garansi uang kembali dengan syarat dan ketentuan berlaku.' },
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
