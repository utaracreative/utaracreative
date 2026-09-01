'use client';
import { useEffect, useState } from 'react';

const TESTIMONIALS = [
    { text: 'Bulan pertama langsung <strong>tembus 8 juta view</strong>. Yang tadinya cuma 200 view, sekarang video rutin FYP dan menghasilkan.', name: 'Rizky Darmawan', role: 'Content Creator, Surabaya', initials: 'RD', color: '#ff9f43' },
    { text: 'Beneran gaptek tapi materinya simpel banget. Sekarang udah <strong>dapat $400/bulan dari FB PRO</strong> cuma modal HP dari rumah.', name: 'Siti Fadilah', role: 'Ibu Rumah Tangga & Kreator, Jakarta', initials: 'SF', color: '#4d96ff' },
    { text: 'Dulu 1 video seharian. Sekarang <strong>2 jam udah beres 10 konten</strong>. View naik 40x lipat dalam 6 minggu!', name: 'Andi Prasetyo', role: 'Digital Marketer, Bandung', initials: 'AP', color: '#c77dff' },
    { text: 'Konten pertama setelah ikut kelas langsung <strong>viral 2 juta view</strong>. Formula hook di Modul 1 beneran game changer!', name: 'Maya Kusuma', role: 'Kreator Pemula, Yogyakarta', initials: 'MK', color: '#6bcb77' },
    { text: 'Dalam 3 bulan, income konten AI udah <strong>lebih besar dari gaji kantoran</strong>. Sekarang full-time fokus di rumah.', name: 'Budi Santoso', role: 'Full-time Creator, Medan', initials: 'BS', color: '#ff6b9d' },
    { text: 'Semua tools AI langsung bisa dipraktekkan hari itu juga. Dalam seminggu akun saya udah <strong>rutin dapet 100K+ view</strong>!', name: 'Lina Rahayu', role: 'Mahasiswi, Makassar', initials: 'LR', color: '#38d9a9' },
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
