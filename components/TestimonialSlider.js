'use client';
import { useEffect, useState } from 'react';

const TESTIMONIALS = [
    { text: 'Bulan pertama langsung <strong>tembus 8 juta view</strong>. Saya yang tadinya upload tiap hari cuma dapet 200-300 view. Sekarang satu konten bisa self-sustain. Ini bukan keberuntungan , ada formulanya.', name: 'Rizky Darmawan', role: 'Content Creator, Surabaya', initials: 'RD', color: '#ff9f43' },
    { text: 'Gue beneran gaptek. Tapi langkahnya jelas banget, langsung bisa dipraktekkin. Sekarang udah <strong>dapat $400/bulan dari FB PRO</strong> , dari HP, dari rumah, sambil urus anak.', name: 'Siti Fadilah', role: 'Ibu Rumah Tangga & Kreator, Jakarta', initials: 'SF', color: '#4d96ff' },
    { text: 'Sebelumnya satu konten butuh seharian. Sekarang <strong>2 jam udah jadi 10 konten</strong>. View naik 40x lipat dalam 6 minggu. Ini yang paling value buat gue sebagai digital marketer.', name: 'Andi Prasetyo', role: 'Digital Marketer, Bandung', initials: 'AP', color: '#c77dff' },
    { text: 'Jujur awalnya skeptis banget. Tapi konten pertama setelah ikut kelas langsung <strong>viral 2 juta view</strong>. Trick hook-nya beda dari yang pernah gue pelajari sebelumnya. Beneran beda level.', name: 'Maya Kusuma', role: 'Ibu Rumah Tangga → Kreator, Yogyakarta', initials: 'MK', color: '#6bcb77' },
    { text: 'Dalam 3 bulan, income dari konten AI udah <strong>lebih besar dari gaji kantoran</strong> saya. Sekarang udah resign. Kalau tahu ini lebih awal, udah dari dulu saya ikut.', name: 'Budi Santoso', role: 'Ex-Karyawan → Full-time Creator, Medan', initials: 'BS', color: '#ff6b9d' },
    { text: 'Semua tools yang diajarkan langsung bisa dipakai hari itu. Bukan teori, tapi praktek nyata. Dalam seminggu konten saya udah <strong>rutin dapet 100K+ view</strong>. Recommended banget!', name: 'Lina Rahayu', role: 'Mahasiswi, Makassar', initials: 'LR', color: '#38d9a9' },
];

/**
 * Komponen slider testimoni dengan auto-scroll dan dot navigation.
 * Client component karena memerlukan interval timer dan state index.
 */
export default function TestimonialSlider() {
    const [testiIndex, setTestiIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setTestiIndex(prev => (prev + 1) % TESTIMONIALS.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section id="testimonials">
            <div className="section-tag">Testimoni</div>
            <h2 className="section-title">Kata Mereka yang<br />Udah Buktiin Sendiri</h2>

            {/* Desktop grid */}
            <div className="testi-grid">
                {TESTIMONIALS.map((t, i) => (
                    <div key={i} className="testi-card">
                        <div className="testi-quote">"</div>
                        <div className="testi-stars">★★★★★</div>
                        <p className="testi-text" dangerouslySetInnerHTML={{ __html: t.text }} />
                        <div className="testi-user">
                            <div className="testi-avatar" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}aa)` }}>
                                {t.initials}
                            </div>
                            <div>
                                <div className="testi-name">{t.name}</div>
                                <div className="testi-role">{t.role}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Mobile carousel */}
            <div className="testi-carousel">
                <div className="testi-carousel-track" style={{ transform: `translateX(-${testiIndex * 100}%)` }}>
                    {TESTIMONIALS.map((t, i) => (
                        <div key={i} className="testi-carousel-slide">
                            <div className="testi-card">
                                <div className="testi-quote">"</div>
                                <div className="testi-stars">★★★★★</div>
                                <p className="testi-text" dangerouslySetInnerHTML={{ __html: t.text }} />
                                <div className="testi-user">
                                    <div className="testi-avatar" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}aa)` }}>
                                        {t.initials}
                                    </div>
                                    <div>
                                        <div className="testi-name">{t.name}</div>
                                        <div className="testi-role">{t.role}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="testi-dots">
                    {TESTIMONIALS.map((_, i) => (
                        <button key={i} className={`testi-dot${i === testiIndex ? ' active' : ''}`} onClick={() => setTestiIndex(i)} />
                    ))}
                </div>
            </div>
        </section>
    );
}
