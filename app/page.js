'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const SALE_POPUPS = [
    { name: 'Rizky D.', city: 'Surabaya', time: '2 menit lalu' },
    { name: 'Siti F.', city: 'Jakarta', time: '5 menit lalu' },
    { name: 'Andi P.', city: 'Bandung', time: '8 menit lalu' },
    { name: 'Maya K.', city: 'Yogyakarta', time: '12 menit lalu' },
    { name: 'Budi S.', city: 'Medan', time: '18 menit lalu' },
    { name: 'Lina R.', city: 'Makassar', time: '23 menit lalu' },
];

const DEFAULT_VIDEOS = [
    { label: 'Video AI Cinematic - Behind-the-scenes travel', src: null, placeholder: '🎬', views: '8.2 Juta', gradient: 'linear-gradient(140deg, #ff6b6b 0%, #ff9f43 100%)' },
    { label: 'Tutorial: 1 Prompt jadi 10 Konten', src: null, placeholder: '🎥', views: '4.7 Juta', gradient: 'linear-gradient(140deg, #4d96ff 0%, #845ef7 100%)' },
    { label: 'Hasil nyata: 8 Juta View dari AI', src: null, placeholder: '🚀', views: '12.1 Juta', gradient: 'linear-gradient(140deg, #20c997 0%, #6bcb77 100%)' },
];

const MODULES = [
    { num: '01', title: 'Blueprint "Dunia Konten" Jutaan View', desc: 'Bongkar tuntas rahasia di balik akun-akun faceless (tanpa wajah) yang rutin FYP. Bagaimana mereka memancing rasa penasaran dari 3 detik pertama dan tembus jutaan view.', color: 'mc-1', checks: ['Anatomy Video Jutaan View', 'Trik Hook Gaya "Dunia Konten"', 'Psikologi Penonton FB'] },
    { num: '02', title: 'Pabrik Script AI Auto-Viral', desc: 'Stop pusing cari ide! Cukup masukkan 1 kalimat, biarkan AI menyusun naskah lengkap, fakta unik, dan alur storytelling yang bikin penonton tidak bisa berhenti nonton.', color: 'mc-2', checks: ['Prompt Rahasia Storytelling', 'Cari Fakta Unik Auto-Viral', 'Gak Akan Kehabisan Ide'] },
    { num: '03', title: 'Sulap Teks Jadi Video Sinematik', desc: 'Step-by-step mengubah naskah AI menjadi visual memukau dan voiceover realistis tanpa perlu rekam suara. Full otomatis menggunakan berbagai tools AI super canggih lewat HP/Laptop kamu.', color: 'mc-3', checks: ['AI Image & Video Generator', 'Voiceover Natural Alami', 'Editing Cepat Tapi Kelas Pro'] },
    { num: '04', title: 'Algoritma FB PRO & Taktik Upload', desc: 'Video bagus percuma kalau salah upload. Pahami bocoran algoritma Facebook PRO terbaru agar videomu terus disebar & direkomendasikan algoritma secara agresif tanpa modal iklan.', color: 'mc-4', checks: ['Jam Upload Paling Efektif', 'Cara Manul Algoritma FB', 'Taktik Repurpose ke TikTok/IG'] },
    { num: '05', title: 'Monetisasi: Keruk Dollar Tanpa Jualan', desc: 'Panduan pasti mengaktifkan In-Stream Ads. Ubah jutaan view tadi menjadi mesin penghasil dollar murni dari Iklan di video kamu. Tanpa jualan barang, tanpa afiliasi susah-susah.', color: 'mc-5', checks: ['Syarat Lolos Monetisasi FB', 'Trik Lolos Terkena Pelanggaran', 'Naikkan RPM (Bayaran) Dollar'] },
    { num: '06', title: 'Setup Bank & Cairkan Ribuan Dollar', desc: 'Banyak yang nyangkut di tahap ini! Modul ini membimbing cara mulus menarik saldo dollar yang terkumpul langsung ke rekening BCA/Mandiri/bank lokal kamu tanpa drama pajak rumit.', color: 'mc-6', checks: ['Setup Pajak W-8BEN Benar', 'Link Payout ke Bank Lokal', 'Siap Gajian Dollar Bulanan'] },
];


const BONUS = [
    { icon: '📋', title: 'The Ultimate AI Prompt Vault, 500+ sistem prompt rahasia copy-paste siap produksi', val: 'Rp 197.000', color: '#4d96ff' },
    { icon: '🎬', title: 'Viral Video Blueprint, Struktur hook & script pemancing atensi jutaan view', val: 'Rp 150.000', color: '#ff6b9d' },
    { icon: '💬', title: 'Elite Creator Circle, Akses seumur hidup komunitas premium + sesi tanya jawab', val: 'Rp 300.000', color: '#6bcb77' },
    { icon: '📖', title: 'FB PRO Monetization Playbook, Peta jalan rahasia cairkan dollar pertama', val: 'Rp 127.000', color: '#c77dff' },
];


const TESTIMONIALS = [
    { text: 'Bulan pertama langsung <strong>tembus 8 juta view</strong>. Saya yang tadinya upload tiap hari cuma dapet 200-300 view. Sekarang satu konten bisa self-sustain. Ini bukan keberuntungan , ada formulanya.', name: 'Rizky Darmawan', role: 'Content Creator, Surabaya', initials: 'RD', color: '#ff9f43' },
    { text: 'Gue beneran gaptek. Tapi langkahnya jelas banget, langsung bisa dipraktekkin. Sekarang udah <strong>dapat $400/bulan dari FB PRO</strong> , dari HP, dari rumah, sambil urus anak.', name: 'Siti Fadilah', role: 'Ibu Rumah Tangga & Kreator, Jakarta', initials: 'SF', color: '#4d96ff' },
    { text: 'Sebelumnya satu konten butuh seharian. Sekarang <strong>2 jam udah jadi 10 konten</strong>. View naik 40x lipat dalam 6 minggu. Ini yang paling value buat gue sebagai digital marketer.', name: 'Andi Prasetyo', role: 'Digital Marketer, Bandung', initials: 'AP', color: '#c77dff' },
    { text: 'Jujur awalnya skeptis banget. Tapi konten pertama setelah ikut kelas langsung <strong>viral 2 juta view</strong>. Trick hook-nya beda dari yang pernah gue pelajari sebelumnya. Beneran beda level.', name: 'Maya Kusuma', role: 'Ibu Rumah Tangga → Kreator, Yogyakarta', initials: 'MK', color: '#6bcb77' },
    { text: 'Dalam 3 bulan, income dari konten AI udah <strong>lebih besar dari gaji kantoran</strong> saya. Sekarang udah resign. Kalau tahu ini lebih awal, udah dari dulu saya ikut.', name: 'Budi Santoso', role: 'Ex-Karyawan → Full-time Creator, Medan', initials: 'BS', color: '#ff6b9d' },
    { text: 'Semua tools yang diajarkan langsung bisa dipakai hari itu. Bukan teori, tapi praktek nyata. Dalam seminggu konten saya udah <strong>rutin dapet 100K+ view</strong>. Recommended banget!', name: 'Lina Rahayu', role: 'Mahasiswi, Makassar', initials: 'LR', color: '#38d9a9' },
];

const FAQS = [
    { q: 'Saya benar-benar pemula, belum pernah edit video sama sekali , bisa ikut?', a: 'Justru ini dirancang untuk kamu yang dari nol. Semua tools yang diajarkan bisa dipakai tanpa pengalaman editing apapun. Peserta kami yang paling cepat hasilnya justru yang mulai dari nol , karena tidak ada kebiasaan lama yang harus diubah.' },
    { q: 'Platform apa saja yang diajarkan?', a: 'FB PRO (monetisasi dollar), TikTok, Instagram Reels, dan YouTube Shorts. Plus strategi repurpose agar satu konten bisa kamu sebarkan ke semua platform sekaligus , hemat waktu, hasil maksimal.' },
    { q: 'Berapa lama saya bisa akses materinya?', a: 'Seumur hidup. Dan setiap kali ada update strategi atau tools baru yang kami tambahkan, kamu dapat aksesnya gratis. Ini bukan langganan bulanan , bayar sekali, punya selamanya.' },
    { q: 'Bagaimana cara daftar dan bayarnya?', a: 'Klik tombol daftar, isi data, pilih metode bayar (transfer bank atau QRIS). Setelah konfirmasi transfer, akses langsung dikirim ke emailmu. Prosesnya 5 menit.' },
    { q: 'Berapa lama setelah bayar saya dapat aksesnya?', a: 'Rata-rata kurang dari 2 jam. Maksimal 1x24 jam di hari kerja. Kami verifikasi cepat , kamu tidak akan dibiarkan waiting lama.' },
    { q: 'Ada garansinya? Bagaimana kalau tidak cocok?', a: 'Ada garansi uang kembali dengan syarat dan ketentuan berlaku.' },
    { q: 'Apakah beneran bisa dapat dollar dari Indonesia?', a: 'Ya, bisa. Di Modul 6 kita bahas langkah demi langkah cara daftar Facebook PRO dari Indonesia, syarat minimum yang sering disalahpahami, dan cara menarik dollar ke rekening lokal. Sudah banyak alumni kami yang membuktikan ini.' },
];

const PLATFORMS = [
    { name: 'TikTok', color: '#010101', emoji: '🎵' },
    { name: 'Instagram', color: '#E1306C', emoji: '📸' },
    { name: 'YouTube', color: '#FF0000', emoji: '▶️' },
    { name: 'Facebook', color: '#1877F2', emoji: '👍' },
    { name: 'FB PRO', color: '#0866ff', emoji: '💰' },
];

const PARTICLES = ['🚀', '💰', '🎬', '🔥', '⚡', '🌟', '💎', '🎯'];

function useCountUp(target, duration = 1800, started = false) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!started) return;
        let start = null;
        const step = (ts) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [target, duration, started]);
    return count;
}

export default function HomePage() {
    const [openFaq, setOpenFaq] = useState(null);
    const [statsVisible, setStatsVisible] = useState(false);
    const [customVideos, setCustomVideos] = useState(['', '', '']);
    const [customThumbs, setCustomThumbs] = useState(['', '', '']);
    const [pricing, setPricing] = useState({ hargaAsli: 497000, hargaPromo: 99000, seatTersisa: 23, seatTotal: 50, namaKelas: 'Kelas AI Konten Viral + FB PRO', badgeText: '🔥 Harga Perdana , Hemat 80%', waAdmin: '6281234567890' });
    const [testiIndex, setTestiIndex] = useState(0);
    const [initialPopups, setInitialPopups] = useState([]);
    const [loadVidIframe, setLoadVidIframe] = useState({});
    const statsRef = useRef(null);
    const videoScrollRef = useRef(null);
    const [isVideoHovered, setIsVideoHovered] = useState(false);
    const memberScrollRef = useRef(null);
    const [isMemberHovered, setIsMemberHovered] = useState(false);

    // Smart source detection: auto-detect platform from URL params, referer, UA
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const ref = document.referrer || '';
        const ua = navigator.userAgent || '';

        let src = params.get('utm_source') || params.get('source');

        if (!src) {
            // Detect by click ID params (set automatically by ad platforms)
            if (params.get('fbclid')) src = 'facebook';
            else if (params.get('ttclid')) src = 'tiktok';
            else if (params.get('gclid') || params.get('gad_source')) src = 'google';
            else if (params.get('igshid') || params.get('igsh')) src = 'instagram';
        }

        if (!src) {
            // Detect by in-app browser User-Agent
            if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB|Instagram/.test(ua) && /Instagram/.test(ua)) src = 'instagram';
            else if (/\bFBAN\/|FBAN\/|FBAV\/|FB_IAB/.test(ua)) src = 'facebook';
            else if (/musical_ly|BytedanceWebview|TikTok/.test(ua)) src = 'tiktok';
        }

        if (!src) {
            // Detect by referrer domain
            if (/facebook\.com|fb\.com/.test(ref)) src = 'facebook';
            else if (/instagram\.com/.test(ref)) src = 'instagram';
            else if (/tiktok\.com/.test(ref)) src = 'tiktok';
            else if (/google\.com|google\.co/.test(ref)) src = 'google';
            else if (/youtube\.com|youtu\.be/.test(ref)) src = 'youtube';
            else if (/twitter\.com|t\.co/.test(ref)) src = 'twitter';
            else if (/whatsapp\.com/.test(ref)) src = 'whatsapp';
        }

        if (src) {
            sessionStorage.setItem('utm_source', src.toLowerCase());
        }
    }, []);

    // Fetch public Settings (pricing + videos)
    useEffect(() => {
        fetch('/api/public-settings')
            .then(r => r.json())
            .then(d => {
                const s = d.settings || {};
                setCustomVideos([s.video1Url || '', s.video2Url || '', s.video3Url || '']);
                setCustomThumbs([s.video1Thumb || '', s.video2Thumb || '', s.video3Thumb || '']);
                setPricing(prev => ({
                    hargaAsli: s.hargaAsli ? Number(s.hargaAsli) : prev.hargaAsli,
                    hargaPromo: s.hargaPromo ? Number(s.hargaPromo) : prev.hargaPromo,
                    seatTersisa: s.seatTersisa ? Number(s.seatTersisa) : prev.seatTersisa,
                    seatTotal: s.seatTotal ? Number(s.seatTotal) : prev.seatTotal,
                    namaKelas: s.namaKelas || prev.namaKelas,
                    badgeText: s.badgeText || prev.badgeText,
                    waAdmin: s.waAdmin || prev.waAdmin,
                }));
                if (d.recentOrders && d.recentOrders.length > 0) {
                    setInitialPopups(d.recentOrders);
                }
            }).catch(() => { });
    }, []);

    // Scroll reveal
    useEffect(() => {
        const els = document.querySelectorAll('.reveal');
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.08 });
        els.forEach(el => obs.observe(el));
        return () => obs.disconnect();
    }, []);

    // Stats counter trigger
    useEffect(() => {
        const el = statsRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { setStatsVisible(true); obs.disconnect(); }
        }, { threshold: 0.3 });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    // Video auto-scroll — defer until page is idle to avoid TBT
    useEffect(() => {
        let frameId;
        let cleanup = false;

        const startScroll = () => {
            const el = videoScrollRef.current;
            if (!el || window.innerWidth > 768 || cleanup) return;

            let exactScroll = el.scrollLeft;
            const scroll = () => {
                if (cleanup) return;
                if (!isVideoHovered) {
                    if (Math.abs(exactScroll - el.scrollLeft) > 2) exactScroll = el.scrollLeft;
                    exactScroll += 0.5;
                    el.scrollLeft = Math.floor(exactScroll);
                    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) {
                        exactScroll = 0;
                        el.scrollLeft = 0;
                    }
                } else {
                    exactScroll = el.scrollLeft;
                }
                frameId = requestAnimationFrame(scroll);
            };
            frameId = requestAnimationFrame(scroll);
        };

        // Delay start until after page is interactive
        const idle = typeof requestIdleCallback !== 'undefined'
            ? requestIdleCallback(startScroll, { timeout: 2000 })
            : setTimeout(startScroll, 1500);

        return () => {
            cleanup = true;
            cancelAnimationFrame(frameId);
            typeof requestIdleCallback !== 'undefined' ? cancelIdleCallback(idle) : clearTimeout(idle);
        };
    }, [isVideoHovered]);

    // Member Results auto-scroll — defer until page is idle
    useEffect(() => {
        let frameId;
        let cleanup = false;

        const startScroll = () => {
            const el = memberScrollRef.current;
            if (!el || window.innerWidth > 768 || cleanup) return;

            let exactScroll = el.scrollLeft;
            const scroll = () => {
                if (cleanup) return;
                if (!isMemberHovered) {
                    if (Math.abs(exactScroll - el.scrollLeft) > 2) exactScroll = el.scrollLeft;
                    exactScroll += 0.5;
                    el.scrollLeft = Math.floor(exactScroll);
                    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) {
                        exactScroll = 0;
                        el.scrollLeft = 0;
                    }
                } else {
                    exactScroll = el.scrollLeft;
                }
                frameId = requestAnimationFrame(scroll);
            };
            frameId = requestAnimationFrame(scroll);
        };

        const idle = typeof requestIdleCallback !== 'undefined'
            ? requestIdleCallback(startScroll, { timeout: 2500 })
            : setTimeout(startScroll, 2000);

        return () => {
            cleanup = true;
            cancelAnimationFrame(frameId);
            typeof requestIdleCallback !== 'undefined' ? cancelIdleCallback(idle) : clearTimeout(idle);
        };
    }, [isMemberHovered]);



    // Testimonial auto-scroll
    useEffect(() => {
        const interval = setInterval(() => {
            setTestiIndex(prev => (prev + 1) % TESTIMONIALS.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const fmt = n => String(n).padStart(2, '0');
    const fmtRp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
    const toggleFaq = i => setOpenFaq(openFaq === i ? null : i);

    return (
        <>

            {/* HERO */}
            <section className="hero">
                {/* Wool blobs */}
                <div className="wool-blob wool-blob-1" />
                <div className="wool-blob wool-blob-2" />
                <div className="wool-blob wool-blob-3" />

                <div className="hero-badge" style={{ position: 'relative', zIndex: 1 }}>
                    <span className="hero-badge-dot" />
                    Batch 1 , Tersisa <strong style={{ color: '#9b2020' }}>&nbsp;{pricing.seatTersisa} Seat&nbsp;</strong>
                </div>

                <h1 className="clay-headline" style={{ position: 'relative', zIndex: 1, lineHeight: 1.15, marginBottom: '24px' }}>
                    Stop Bikin Konten Capek-Capek!<br />
                    Biar <strong>AI</strong> yang Kerja, Kamu yang Tarik<br />
                    <span className="text-gradient-primary">Dollar dari FB PRO</span>
                </h1>

                <p className="hero-sub" style={{ position: 'relative', zIndex: 1 }}>
                    Produksi 30 video berkualitas studio dalam 1 jam hanya dari HP. Saatnya kreator pintar yang menguasai AI menang algoritma.
                </p>

                <div className="hero-btns" style={{ position: 'relative', zIndex: 1 }}>
                    <a href="#pricing" className="btn-clay btn-primary btn-pulse">Saya Mau Daftar Sekarang</a>
                    <a href="#modules" className="btn-clay btn-secondary">Lihat Kurikulum</a>
                </div>

                {/* Stats */}
                <div className="stats" ref={statsRef} style={{ position: 'relative', zIndex: 1 }}>
                    {[
                        { num: 500, suffix: '+', label: 'Alumni Puas' },
                        { num: 100, suffix: 'M+', label: 'Total View Alumni' },
                        { num: 4.9, suffix: ' ⭐', label: 'Rating Kelas', isFloat: true },
                        { num: 1200, prefix: '$', label: 'Avg Penghasilan/Bulan' },
                    ].map(s => (
                        <StatCard key={s.label} {...s} started={statsVisible} />
                    ))}
                </div>

                {/* Trust bar */}
                <div className="trust-bar" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="trust-label">Platform yang diajarkan:</div>
                    <div className="trust-logos">
                        {PLATFORMS.map(p => (
                            <div key={p.name} className="trust-badge" style={{ '--p-color': p.color }}>
                                {p.name}
                            </div>
                        ))}
                    </div>
                </div>
            </section>


            <div className="divider" />

            {/* PROBLEM */}
            <section className="reveal" style={{ textAlign: 'center' }}>
                <div className="section-tag">Kenali Masalahnya</div>
                <h2 className="section-title">Kamu Udah Usaha Keras...<br />Tapi Hasilnya Masih Nol?</h2>
                <p className="section-sub" style={{ margin: '0 auto 12px' }}>Kalau kamu pernah ngalamin salah satu ini, kamu di tempat yang tepat.</p>
                <div className="problems-grid">
                    {[
                        { title: '😩 Upload Terus, View Segitu-segitu Aja', desc: 'Rajin posting, ikutin tren, pakai hashtag , tapi viewnya nyangkut di 200-300. Rasanya kayak teriak di ruang kosong.' },
                        { title: '⏳ Satu Konten Makan Seharian', desc: 'Nulis script, cari footage, edit, caption, upload , habis waktu, habis tenaga. Dan hasilnya? Biasa aja. Capek tapi nggak maju.' },
                        { title: '🤦 Buka HP, Nggak Tahu Mau Posting Apa', desc: 'Scroll FYP berjam-jam nyari inspirasi, akhirnya nggak jadi posting. Konsistensi jadi mimpi. Follower nggak tumbuh.' },
                        { title: '💸 Punya Follower Tapi Rekening Kosong', desc: 'Sudah ribuan follower tapi tidak ada yang masuk ke dompet. Orang lain udah narik dollar dari FB PRO, kamu masih bingung mulai dari mana.' },
                    ].map(p => (
                        <div key={p.title} className="problem-card clay-card">
                            <div className="problem-title">{p.title}</div>
                            <div className="problem-desc">{p.desc}</div>
                        </div>
                    ))}
                </div>
                <div className="agitate-box">
                    <p style={{ fontFamily: 'Nunito', fontWeight: 800, fontSize: '1.1rem', color: '#7a3800', marginBottom: 8 }}>
                        Setiap hari tanpa strategi yang benar = uang yang kamu tinggalkan di meja.
                    </p>
                    <p style={{ color: '#9a6020', fontSize: '.93rem', lineHeight: 1.65 }}>
                        Kreator lain yang dulu levelnya sama denganmu,sekarang udah narik <strong>ribuan dollar dari FB PRO</strong> tiap bulan. Bedanya cuma satu: mereka tahu formula yang tepat. Dan kamu bisa pelajari itu hari ini, hanya dengan <strong>Rp 99.000</strong>.
                    </p>
                </div>
            </section>

            <div className="divider" />

            {/* VIDEO SHOWCASE */}
            <section className="reveal">
                <div className="section-tag">Lihat Sendiri Buktinya</div>
                <h2 className="section-title">Ini Hasil Nyata<br />dari Konten Buatan AI</h2>
                <p className="section-sub">Video-video ini dibuat 100% dengan tools AI yang kamu pelajari di kelas. Tanpa kamera. Tanpa studio.</p>
                <div
                    className="video-grid-wrap"
                    ref={videoScrollRef}
                    onMouseEnter={() => setIsVideoHovered(true)}
                    onMouseLeave={() => setIsVideoHovered(false)}
                    onTouchStart={() => setIsVideoHovered(true)}
                    onTouchEnd={() => setIsVideoHovered(false)}
                >
                    <div className="video-grid">
                        {DEFAULT_VIDEOS.map((v, i) => {
                            const actualSrc = customVideos[i] || v.src;
                            const thumbSrc = customThumbs[i] || '';

                            // Parse Instagram links
                            let isIg = actualSrc && (actualSrc.includes('instagram.com') || actualSrc.includes('instagr.am'));
                            let igEmbedUrl = actualSrc;
                            if (isIg) {
                                try {
                                    const urlObj = new URL(actualSrc);
                                    let pathname = urlObj.pathname.replace(/\/$/, "");
                                    if (!pathname.includes('/embed')) pathname += '/embed';
                                    igEmbedUrl = `https://www.instagram.com${pathname}?hidecaption=true`;
                                } catch (e) { }
                            }

                            // Parse YouTube links
                            let isYt = actualSrc && (actualSrc.includes('youtube.com') || actualSrc.includes('youtu.be'));
                            let ytEmbedUrl = actualSrc;
                            let videoId = null;
                            if (isYt) {
                                try {
                                    if (actualSrc.includes('youtu.be/')) {
                                        videoId = actualSrc.split('youtu.be/')[1]?.split('?')[0];
                                    } else if (actualSrc.includes('watch?v=')) {
                                        videoId = new URL(actualSrc).searchParams.get('v');
                                    } else if (actualSrc.includes('/shorts/')) {
                                        videoId = actualSrc.split('/shorts/')[1]?.split('?')[0];
                                    } else if (actualSrc.includes('/embed/')) {
                                        videoId = actualSrc.split('/embed/')[1]?.split('?')[0];
                                    }

                                    if (videoId) {
                                        ytEmbedUrl = `https://www.youtube.com/embed/${videoId}?controls=0&modestbranding=1&rel=0&showinfo=0`;
                                    }
                                } catch (e) { }
                            }

                            return (
                                <div key={i} className={`video-card ${actualSrc ? '' : 'unclickable-video'}`} style={{ '--vgradient': v.gradient }}>
                                    {actualSrc ? (
                                        isIg ? (
                                            thumbSrc ? (
                                                // Show real thumbnail if admin provided one
                                                <a
                                                    href={actualSrc}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ display: 'block', width: '100%', height: '100%', position: 'relative', textDecoration: 'none' }}
                                                >
                                                    <img src={thumbSrc} alt={v.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    <div style={{
                                                        position: 'absolute', inset: 0,
                                                        background: 'linear-gradient(to top, rgba(0,0,0,.6) 0%, transparent 50%)',
                                                        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center',
                                                        padding: '16px 12px', boxSizing: 'border-box',
                                                    }}>
                                                        <div style={{
                                                            width: 52, height: 52, borderRadius: '50%',
                                                            background: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '1.3rem', marginBottom: 8, boxShadow: '0 4px 16px rgba(0,0,0,.4)',
                                                        }}>▶</div>
                                                        <span style={{ color: '#fff', fontWeight: 800, fontSize: '.78rem', textAlign: 'center' }}>Tonton Reels</span>
                                                        <span style={{ color: 'rgba(255,255,255,.7)', fontSize: '.68rem' }}>👁 {v.views} views</span>
                                                    </div>
                                                </a>
                                            ) : loadVidIframe[i] ? (
                                                <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', top: 'calc(50% - 45px)', left: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', top: 'calc(50% - 45px)', right: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                    <iframe
                                                        loading="lazy"
                                                        src={igEmbedUrl}
                                                        width="100%"
                                                        height="100%"
                                                        frameBorder="0"
                                                        scrolling="no"
                                                        allowTransparency="true"
                                                        allowFullScreen
                                                        style={{ objectFit: 'cover' }}
                                                    />
                                                </div>
                                            ) : (
                                                <div 
                                                    onClick={(e) => { e.preventDefault(); setLoadVidIframe(prev => ({...prev, [i]: true})); }}
                                                    style={{ width: '100%', height: '100%', position: 'relative', cursor: 'pointer', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', textDecoration: 'none' }}
                                                >
                                                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: 10, boxShadow: '0 4px 16px rgba(0,0,0,.4)' }}>▶</div>
                                                    <span style={{ fontWeight: 800, fontSize: '.78rem' }}>Tonton Reels</span>
                                                </div>
                                            )
                                        ) : isYt ? (
                                            loadVidIframe[i] ? (
                                                <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 'calc(50% - 45px)', zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', top: 'calc(50% - 45px)', left: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                    <div style={{ position: 'absolute', top: 'calc(50% - 45px)', right: 0, width: 'calc(50% - 45px)', height: 90, zIndex: 10 }}></div>
                                                    <iframe loading="lazy" src={ytEmbedUrl} width="100%" height="100%" frameBorder="0" allowFullScreen style={{ objectFit: 'cover' }}></iframe>
                                                </div>
                                            ) : (
                                                <div 
                                                    onClick={(e) => { e.preventDefault(); setLoadVidIframe(prev => ({...prev, [i]: true})); }}
                                                    style={{ width: '100%', height: '100%', position: 'relative', cursor: 'pointer', background: '#000', overflow: 'hidden' }}
                                                >
                                                    <img 
                                                        src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`} 
                                                        onError={(e) => { e.target.onerror = null; e.target.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`; }}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} 
                                                        loading="lazy" 
                                                        decoding="async" 
                                                        alt={v.label || "Video Preview"} 
                                                    />
                                                    <div style={{
                                                        position: 'absolute', inset: 0,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    }}>
                                                        <div style={{
                                                            width: 68, height: 48, borderRadius: 12,
                                                            background: 'rgba(255, 0, 0, 0.9)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '1.2rem', boxShadow: '0 4px 16px rgba(0,0,0,.5)',
                                                            color: '#fff'
                                                        }}>▶</div>
                                                    </div>
                                                </div>
                                            )
                                        ) : (
                                            <video src={actualSrc} controls playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        )
                                    ) : (
                                        <div className="video-placeholder">
                                            <div className="video-emoji">{v.placeholder}</div>
                                            <div className="video-play-btn" style={{ pointerEvents: 'none' }}>▶</div>
                                            <div className="video-views">👁 {v.views} views</div>
                                            <div className="video-card-label" style={{ pointerEvents: 'none' }}>{v.label}</div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <h3 className="section-title" style={{ fontSize: '1.5rem', marginTop: '64px', marginBottom: '8px' }}>Bukan Cuma Teori, Ini Bukti<br />Nyata dari Akun Kami!</h3>
                <p className="section-sub">Dengan strategi yang sama, akun ini berhasil menembus <strong style={{color: 'var(--clay-orange)'}}>230.000 Followers</strong> dalam waktu <strong>kurang dari 1 bulan</strong>.</p>
                <div
                    className="member-results-grid-wrap"
                    ref={memberScrollRef}
                    onMouseEnter={() => setIsMemberHovered(true)}
                    onMouseLeave={() => setIsMemberHovered(false)}
                    onTouchStart={() => setIsMemberHovered(true)}
                    onTouchEnd={() => setIsMemberHovered(false)}
                >
                    <div className="member-results-grid">
                        <div className="member-result-card">
                            <Image loading="lazy" src="/member1.jpg" alt="Bukti View Member 1" width={800} height={1422} className="member-img" />
                        </div>
                        <div className="member-result-card">
                            <Image loading="lazy" src="/member2.jpg" alt="Bukti View Member 2" width={800} height={1422} className="member-img" />
                        </div>
                        <div className="member-result-card">
                            <Image loading="lazy" src="/member3.jpg" alt="Bukti View Member 3" width={800} height={1422} className="member-img" />
                        </div>
                    </div>
                </div>
            </section>

            <div className="divider" />

            {/* MODULES */}
            <section id="modules" className="reveal">
                <div className="section-tag">Kurikulum</div>
                <h2 className="section-title">5 Modul Praktikal yang<br />Langsung Bisa Kamu Eksekusi</h2>
                <p className="section-sub">Bukan teori kosong. Semua materi langsung praktekin hari itu juga, hasilnya langsung keliatan.</p>
                <div className="modules-grid">
                    {MODULES.map(m => (
                        <div key={m.num} className={`module-card ${m.color}`}>
                            <div className="module-num">{m.num}</div>
                            <div>
                                <div className="module-title">{m.title}</div>
                                <div className="module-desc">{m.desc}</div>
                                <div className="module-checks" style={{ marginTop: 8 }}>
                                    {m.checks.map(c => (
                                        <span key={c} className="module-check">✓ {c}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>


            <div className="divider" />

            {/* WHO IS THIS FOR */}
            <section className="reveal" style={{ textAlign: 'center' }}>
                <div className="section-tag">Untuk Siapa?</div>
                <h2 className="section-title">Kelas Ini Cocok Banget<br />Buat Kamu Yang...</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginTop: 32 }}>
                    {[
                        { text: 'Pemula yang belum pernah bikin konten sama sekali' },
                        { text: 'Hanya punya HP, belum punya kamera atau laptop mahal' },
                        { text: 'Sibuk tapi mau hasilkan income tambahan dari konten' },
                        { text: 'Mau monetisasi dan earning dollar dari FB PRO' },
                        { text: 'Udah punya konten tapi mau scale lebih cepat dengan AI' },
                        { text: 'UMKM atau bisnis yang butuh konten marketing murah dan cepat' },
                    ].map((item, i) => (
                        <div key={i} className="clay-card who-card">
                            <p style={{ fontSize: '.88rem', color: '#5a5a7a', lineHeight: 1.65, fontWeight: 500 }}>{item.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* BONUS */}
            <section className="reveal">
                <div className="section-tag">Bonus Eksklusif</div>
                <h2 className="section-title">Kamu Dapat Ini Semua<br />Tanpa Biaya Tambahan</h2>
                <p className="section-sub">Total nilai bonus lebih dari <strong style={{ color: '#c06000' }}>Rp 871.000</strong>. <strong style={{ color: '#00b894', fontWeight: 900, fontSize: '1.2em' }}>SEMUA GRATIS</strong> kalau daftar sekarang.</p>
                <div className="bonus-grid">
                    {BONUS.map(b => (
                        <div key={b.title} className="bonus-card" style={{ '--bc': b.color }}>
                            <div className="bonus-title">{b.title}</div>
                            <div className="bonus-val">
                                <span style={{ textDecoration: 'line-through', opacity: 0.7, marginRight: 8, fontWeight: 500 }}>Senilai {b.val}</span>
                                <span style={{ color: '#00b894', fontWeight: 900, fontSize: '1.05em' }}>GRATIS</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="divider" />

            {/* EARNINGS PROOF */}
            <section className="reveal" style={{ textAlign: 'center' }}>
                <div className="section-tag">Bukti Nyata</div>
                <h2 className="section-title">Ini Dollar yang<br />Masuk ke Rekening Kami</h2>
                <p className="section-sub" style={{ maxWidth: 480, margin: '0 auto 36px' }}>
                    Bukan janji. Bukan CGI. Ini screenshot langsung dari dashboard <strong>FB PRO</strong> kami.
                </p>

                <div className="proof-card">
                    <div className="proof-img-wrap">
                        <Image
                            src="/earnings-proof.jpg"
                            alt="Bukti penghasilan FB PRO US$8.359 dalam 28 hari"
                            width={420}
                            height={520}
                            style={{ width: '100%', height: 'auto', borderRadius: 16, display: 'block' }}
                            loading="lazy"
                            quality={85}
                        />
                    </div>
                    <div className="proof-stats">
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">US$8.359</div>
                            <div className="proof-stat-label">28 hari terakhir</div>
                        </div>
                        <div className="proof-stat-div" />
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">↑42%</div>
                            <div className="proof-stat-label">dari bulan lalu</div>
                        </div>
                        <div className="proof-stat-div" />
                        <div className="proof-stat-item">
                            <div className="proof-stat-val">Reels</div>
                            <div className="proof-stat-label">US$4.942 sumber terbesar</div>
                        </div>
                    </div>
                    <div className="proof-badge">✅ Screenshot Asli · Tidak Diedit</div>
                </div>
            </section>

            <div className="divider" />

            {/* TESTIMONIALS */}
            <section className="reveal">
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

            <div className="divider" />

            {/* INSTRUCTOR */}
            <section className="reveal" style={{ textAlign: 'center' }}>
                <div className="section-tag">Tentang Mentor</div>
                <h2 className="section-title">Belajar Langsung dari<br />Kreator yang Udah Buktiin</h2>
                <div className="instructor-card">

                    <h3 style={{ fontFamily: 'Nunito', fontWeight: 900, fontSize: '1.3rem', marginBottom: 6 }}>Tim UtaraCreative</h3>
                    <p style={{ color: '#c06000', fontWeight: 700, fontSize: '.88rem', marginBottom: 14 }}>AI Content Strategist & FB PRO Specialist</p>
                    <p style={{ color: '#6a6a8a', fontSize: '.92rem', lineHeight: 1.75, maxWidth: 400, margin: '0 auto 20px' }}>
                        Sudah menghasilkan <strong style={{ color: '#1a1a2e' }}>100M+ views</strong> dari konten AI. Membantu <strong style={{ color: '#1a1a2e' }}>500+ alumni</strong> membangun income dari konten dari nol sampai dollar pertama mereka. Spesialisasi di FB PRO monetization dan AI workflow.
                    </p>
                    <div className="instructor-stats">
                        {[['100M+', 'Total Views'], ['500+', 'Alumni'], ['$50K+', 'Revenue Alumni']].map(([n, l]) => (
                            <div key={l} className="instructor-stat">
                                <div className="instructor-stat-num">{n}</div>
                                <div className="instructor-stat-label">{l}</div>
                            </div>
                        ))}
                    </div>
                    <div className="instructor-badges">
                        {['FB PRO Verified', '100M+ Views', 'Top Creator'].map(b => (
                            <span key={b} className="instructor-badge">{b}</span>
                        ))}
                    </div>
                </div>
            </section>

            <div className="divider" />

            {/* PRICING */}
            <section id="pricing" className="reveal" style={{ textAlign: 'center' }}>
                <div className="section-tag">Investasi</div>
                <h2 className="section-title">Harga Segelas Kopi→ Penghasilan<br />Dollar Seumur Hidup</h2>
                <p className="section-sub" style={{ margin: '0 auto 32px' }}>Harga perdana {fmtRp(pricing.hargaPromo)} , naik ke {fmtRp(pricing.hargaAsli)} setelah {pricing.seatTotal} pendaftar pertama habis.</p>

                {/* Countdown — isolated component, no re-render to parent */}
                <CountdownTimer />

                <div className="pricing-wrap">
                    <div className="pricing-card">
                        <div className="pricing-shine" />
                        <div className="pricing-badge">{pricing.badgeText}</div>
                        <div className="pricing-name">{pricing.namaKelas}</div>
                        <div className="pricing-old">{fmtRp(pricing.hargaAsli)}</div>
                        <div className="pricing-price">{fmtRp(pricing.hargaPromo)}</div>
                        <div className="pricing-period">Akses Seumur Hidup + Semua Bonus</div>

                        {/* Seats Progress */}
                        <div className="seats-bar-wrap">
                            <div className="seats-label">Tersisa <strong style={{ color: '#9b2020' }}>{pricing.seatTersisa} dari {pricing.seatTotal}</strong> seat</div>
                            <div className="seats-bar"><div className="seats-fill" style={{ width: `${Math.round((1 - pricing.seatTersisa / pricing.seatTotal) * 100)}%` }} /></div>
                        </div>

                        <ul className="pricing-list">
                            {[
                                '5 Module Video Konten AI',
                                'Panduan step-by-step dari nol sampai dapat dollar',
                                'Akses Seumur Hidup + Update Materi Gratis',
                                'The Ultimate AI Prompt Vault (Bonus #1)',
                                'Viral Video Blueprint (Bonus #2)',
                                <span key="vip">Elite Creator Circle Lifetime <strong style={{ color: '#e84118', background: '#ffeaa7', padding: '2px 6px', borderRadius: '4px', fontSize: '0.9em' }}>(VIP GRUP)</strong> (Bonus #3)</span>,
                                'FB PRO Monetization Playbook (Bonus #4)',
                            ].map((item, i) => <li key={i}>{item}</li>)}
                        </ul>

                        <Link prefetch={false}
                            href="/checkout"
                            className="btn-clay btn-primary btn-pulse"
                            style={{ display: 'flex', width: '100%', justifyContent: 'center', fontSize: '1.05rem', padding: '18px 24px' }}>
                            Daftar Sekarang - {fmtRp(pricing.hargaPromo)}
                        </Link>



                        <p className="guarantee">Garansi uang kembali dengan syarat dan ketentuan berlaku</p>
                    </div>
                </div>
            </section>

            <div className="divider" />

            {/* FAQ */}
            <section className="reveal">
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

            {/* FINAL CTA */}
            <section className="final-cta reveal">
                <div className="final-cta-particles"></div>
                <h2>Satu Keputusan Kecil yang<br />Bisa Ubah Income-mu Selamanya</h2>
                <p>Harga Rp 99.000 ini tidak akan bertahan lama. Setelah 50 seat habis, harga naik ke Rp 497.000. Ambil sekarang, mulai produksi konten AI-mu hari ini.</p>
                <Link prefetch={false}
                    href="/checkout"
                    className="btn-clay btn-primary btn-pulse"
                    style={{ display: 'inline-flex', fontSize: '1.1rem', padding: '18px 44px' }}>
                    Ya, Saya Mau Mulai Sekarang →
                </Link>
                <p style={{ marginTop: 16, fontSize: '.82rem', color: '#aaaacc' }}>
                    Garansi uang kembali (S&K berlaku) &nbsp;·&nbsp; Pembayaran aman
                </p>
            </section>

            <footer className="footer-pro">
                <div className="footer-pro-inner">
                    {/* Brand */}
                    <div className="footer-col footer-col-brand">
                        <div className="footer-logo">⚡ UtaraCreative</div>
                        <p className="footer-tagline">Platform pembelajaran konten AI terpercaya. Bantu kreator Indonesia hasilkan jutaan view dan monetisasi di FB PRO.</p>
                        <div className="footer-badges">
                            <span className="footer-badge">500+ Alumni</span>
                            <span className="footer-badge">4.9 Rating</span>
                            <span className="footer-badge">Bergaransi</span>
                        </div>
                    </div>

                    {/* Links */}
                    <div className="footer-col">
                        <div className="footer-col-title">Navigasi</div>
                        <a href="#" className="footer-link">Beranda</a>
                        <a href="#modules" className="footer-link">Kurikulum</a>
                        <a href="#pricing" className="footer-link">Harga</a>
                        <a href="#pricing" className="footer-link">Daftar Sekarang</a>
                    </div>

                    {/* Legal & Trust */}
                    <div className="footer-col">
                        <div className="footer-col-title">Dukungan</div>

                        <span className="footer-link-plain">Garansi Uang Kembali (S&K Berlaku)</span>
                        <span className="footer-link-plain">Pembayaran 100% Aman</span>
                        <span className="footer-link-plain">Akses Seumur Hidup</span>
                        <span className="footer-link-plain">Update Materi Gratis</span>
                    </div>
                </div>

                <div className="footer-bottom">
                    <span>© {new Date().getFullYear()} UtaraCreative. Hak Cipta Dilindungi.</span>
                    <span className="footer-divider-dot">·</span>
                    <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Kebijakan Privasi</Link>
                </div>
            </footer>





            {/* SALE POPUP — isolated component */}
            <SalePopupManager initialPopups={initialPopups} />
        </>
    );
}

function StatCard({ num, suffix = '', prefix = '', label, isFloat, started }) {
    const count = useCountUp(isFloat ? Math.floor(num * 10) : num, 1800, started);
    const display = isFloat
        ? `${prefix}${(count / 10).toFixed(1)}${suffix}`
        : `${prefix}${count.toLocaleString()}${suffix}`;

    return (
        <div className="stat-card">
            <div className="stat-num">{started ? display : `${prefix}0${suffix}`}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

// ─── Isolated: hanya komponen ini yg re-render setiap detik ─────────────────
function CountdownTimer() {
    const [countdown, setCountdown] = useState({ h: 0, m: 0, s: 0 });
    const fmt = n => String(n).padStart(2, '0');

    useEffect(() => {
        const KEY = 'uc_deadline';
        const DURATION = 48 * 60 * 60 * 1000;
        let deadline = parseInt(localStorage.getItem(KEY) || '0', 10);
        if (!deadline || deadline < Date.now()) {
            deadline = Date.now() + DURATION;
            localStorage.setItem(KEY, String(deadline));
        }
        const tick = () => {
            const diff = Math.max(0, deadline - Date.now());
            setCountdown({
                h: Math.floor(diff / 3600000),
                m: Math.floor((diff % 3600000) / 60000),
                s: Math.floor((diff % 60000) / 1000),
            });
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <div className="countdown-wrap" style={{ marginBottom: 28 }}>
            <div className="countdown-label">Harga early bird berakhir dalam:</div>
            <div className="countdown-timer">
                {[['Jam', countdown.h], ['Menit', countdown.m], ['Detik', countdown.s]].map(([u, n]) => (
                    <div key={u} className="countdown-block">
                        <div className="num">{fmt(n)}</div>
                        <div className="unit">{u}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Isolated: hanya komponen ini yg re-render saat popup muncul/hilang ─────
function SalePopupManager({ initialPopups }) {
    const [popup, setPopup] = useState(null);
    const [popupHiding, setPopupHiding] = useState(false);
    const indexRef = useRef(0);

    useEffect(() => {
        const activePopups = initialPopups.length > 0 ? initialPopups : SALE_POPUPS;

        const show = () => {
            const p = activePopups[indexRef.current % activePopups.length];
            let displayTime = p.time;
            if (p.timestamp) {
                const diffMins = Math.floor((Date.now() - new Date(p.timestamp).getTime()) / 60000);
                if (diffMins < 1) displayTime = 'baru saja';
                else if (diffMins < 60) displayTime = `${diffMins} menit lalu`;
                else if (diffMins < 1440) displayTime = `${Math.floor(diffMins / 60)} jam lalu`;
                else displayTime = `${Math.floor(diffMins / 1440)} hari lalu`;
            }
            setPopupHiding(false);
            setPopup({ ...p, time: displayTime });
            indexRef.current++;
            setTimeout(() => {
                setPopupHiding(true);
                setTimeout(() => setPopup(null), 450);
            }, 4500);
        };

        const t = setTimeout(show, 3000);
        const interval = setInterval(show, 12000);
        return () => { clearTimeout(t); clearInterval(interval); };
    }, [initialPopups]);

    if (!popup) return null;
    return (
        <div className={`sale-popup${popupHiding ? ' hiding' : ''}`}>
            <div className="sale-popup-icon">🎉</div>
            <div className="sale-popup-text">
                <strong>{popup.name} dari {popup.city}</strong>
                <small>baru saja daftar · {popup.time}</small>
            </div>
        </div>
    );
}
