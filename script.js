// =====================================================
// 1. BACKGROUND CANVAS ANIMATION
// =====================================================
(function() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    
    const symbols = ['∑', '∫', '√', 'π', '∞', '±', '÷', '×', 'θ', 'α', 'β', 'Δ', '∂', '≠', '≈', '≤', '≥',
        'x²', 'y=', 'f(x)', 'a+b', '∈', '∩', '∪', '∀', '∃', 'log', 'sin', 'cos', 'tan', 'lim',
        '2+2', 'ab', 'n!', '%', '°', '∮', 'ℝ', 'ℕ'
    ];
    const colorPalette = ['rgba(91,95,239,', 'rgba(59,130,246,', 'rgba(31,174,107,', 'rgba(236,72,153,',
        'rgba(245,158,11,', 'rgba(139,92,246,', 'rgba(20,184,166,'
    ];
    
    let particles = [];
    let scrollY = 0;
    let width, height;
    let animationId = null;
    let isVisible = true;

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    function createParticle() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            symbol: symbols[Math.floor(Math.random() * symbols.length)],
            size: 12 + Math.random() * 20,
            opacity: 0.10 + Math.random() * 0.18,
            speedX: (Math.random() - 0.5) * 0.25,
            speedY: -0.15 - Math.random() * 0.35,
            parallax: 0.08 + Math.random() * 0.55,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.004,
            color: colorPalette[Math.floor(Math.random() * colorPalette.length)]
        };
    }

    function initParticles() {
        particles = [];
        const count = Math.min(80, Math.max(40, Math.floor((width * height) / 12000)));
        for (let i = 0; i < count; i++) particles.push(createParticle());
    }

    function draw() {
        if (!isVisible) {
            animationId = requestAnimationFrame(draw);
            return;
        }
        
        ctx.clearRect(0, 0, width, height);
        const grad = ctx.createLinearGradient(0, 0, width * 0.6, height);
        grad.addColorStop(0, '#EAECf8');
        grad.addColorStop(0.45, '#EDE9FF');
        grad.addColorStop(1, '#E6EFFF');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        for (const p of particles) {
            const parallaxOffset = scrollY * p.parallax;
            const rawY = p.y - parallaxOffset;
            const drawY = ((rawY % (height + 120)) + height + 120) % (height + 120) - 60;
            ctx.save();
            ctx.translate(p.x, drawY);
            ctx.rotate(p.rotation);
            ctx.font = `bold ${p.size}px 'Poppins', sans-serif`;
            ctx.fillStyle = `${p.color}${p.opacity})`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.symbol, 0, 0);
            ctx.restore();
            p.x += p.speedX;
            p.rotation += p.rotationSpeed;
            if (p.x < -40) p.x = width + 40;
            if (p.x > width + 40) p.x = -40;
        }
        animationId = requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
        if (isVisible && !animationId) {
            draw();
        }
    });

    window.addEventListener('scroll', () => { scrollY = window.pageYOffset; }, { passive: true });
    window.addEventListener('resize', () => { resize(); initParticles(); });
    resize();
    initParticles();
    draw();
})();

// =====================================================
// 2. SCROLL REVEAL ANIMATION
// =====================================================
document.addEventListener('DOMContentLoaded', function() {
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.05
        };

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    requestAnimationFrame(() => {
                        entry.target.classList.add('revealed');
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        const batchSize = 3;
        for (let i = 0; i < revealElements.length; i += batchSize) {
            const batch = Array.from(revealElements).slice(i, i + batchSize);
            batch.forEach(el => observer.observe(el));
        }
    } else {
        revealElements.forEach(el => el.classList.add('revealed'));
    }

    const containers = document.querySelectorAll('.materi-row, .quiz-cards, .feature-strip');
    
    if ('IntersectionObserver' in window) {
        containers.forEach(container => {
            const children = container.children;
            const containerObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        Array.from(children).forEach((child, index) => {
                            child.style.transitionDelay = (index * 0.08) + 's';
                            child.classList.add('animated');
                        });
                        containerObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            containerObserver.observe(container);
        });
    }

    const heroImage = document.getElementById('heroImage');
    if (heroImage) {
        let ticking = false;
        window.addEventListener('scroll', function() {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrolled = window.pageYOffset;
                    const rate = scrolled * 0.03;
                    heroImage.style.transform = `translateY(${rate}px)`;
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    animateCounters();
    console.log('✅ Scroll Reveal Active (Optimized)');
});

function animateCounters() {
    const counters = document.querySelectorAll('.stat-item .num');
    
    counters.forEach(counter => {
        const text = counter.textContent;
        const match = text.match(/([\d,.]+)(.*)/);
        if (!match) return;
        
        const target = parseFloat(match[1].replace(/,/g, ''));
        const suffix = match[2] || '';
        
        if ('IntersectionObserver' in window) {
            const counterObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        let current = 0;
                        const duration = 800;
                        const startTime = performance.now();
                        
                        function updateCounter(time) {
                            const elapsed = time - startTime;
                            const progress = Math.min(elapsed / duration, 1);
                            const ease = 1 - Math.pow(1 - progress, 3);
                            current = Math.floor(ease * target);
                            const formatted = current.toLocaleString('id-ID');
                            counter.textContent = formatted + suffix;
                            if (progress < 1) {
                                requestAnimationFrame(updateCounter);
                            } else {
                                counter.textContent = target.toLocaleString('id-ID') + suffix;
                            }
                        }
                        requestAnimationFrame(updateCounter);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });
            counterObserver.observe(counter);
        }
    });
}

// =====================================================
// 3. NAVIGATION
// =====================================================
const sectionIds = ['beranda', 'tentang', 'materi', 'quiz', 'kontak'];

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
        const headerHeight = document.querySelector('header').offsetHeight;
        const targetPosition = el.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
    closeMobileNav();
    updateActiveNav();
}

function updateActiveNav() {
    const headerHeight = document.querySelector('header').offsetHeight;
    const scrollPos = window.pageYOffset + headerHeight + 20;
    let currentSection = 'beranda';
    for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
            const offsetTop = el.offsetTop;
            const offsetBottom = offsetTop + el.offsetHeight;
            if (scrollPos >= offsetTop && scrollPos < offsetBottom) {
                currentSection = id;
                break;
            }
        }
    }
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.section === currentSection);
    });
}

function toggleMobileNav() {
    const nav = document.getElementById('mobileNav');
    if (nav) nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
}

function closeMobileNav() {
    const nav = document.getElementById('mobileNav');
    if (nav) nav.style.display = 'none';
}

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        if (this.dataset.section) scrollToSection(this.dataset.section);
    });
});

let scrollTimeout;
window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(updateActiveNav, 50);
}, { passive: true });
updateActiveNav();

// =====================================================
// 4. MATERI DATA
// =====================================================
const MATERI_DATA = {
    'sd': {
        name: 'SD',
        classes: {
            '1': {
                name: 'Kelas 1',
                topics: [
                    { id: 'sd1-bilangan', title: 'Bilangan', desc: 'Mengenal angka, membaca, membandingkan, mengurutkan' },
                    { id: 'sd1-penjumlahan', title: 'Penjumlahan & Pengurangan', desc: 'Operasi dasar penjumlahan dan pengurangan' },
                    { id: 'sd1-bangun-datar', title: 'Bangun Datar', desc: 'Persegi, persegi panjang, segitiga, lingkaran' },
                    { id: 'sd1-waktu', title: 'Waktu', desc: 'Jam, hari, minggu, bulan, tahun' },
                ]
            },
            '2': {
                name: 'Kelas 2',
                topics: [
                    { id: 'sd2-perkalian', title: 'Perkalian & Pembagian', desc: 'Operasi perkalian dan pembagian dasar' },
                    { id: 'sd2-pecahan', title: 'Pecahan Sederhana', desc: 'Mengenal 1/2, 1/3, 1/4, pembilang dan penyebut' },
                    { id: 'sd2-pengukuran', title: 'Pengukuran', desc: 'Panjang, berat, waktu, dan uang' },
                    { id: 'sd2-bangun-ruang', title: 'Bangun Ruang', desc: 'Kubus, balok, tabung sederhana' },
                ]
            },
            '3': {
                name: 'Kelas 3',
                topics: [
                    { id: 'sd3-pecahan', title: 'Pecahan', desc: 'Mengenal, membandingkan, dan pecahan senilai' },
                    { id: 'sd3-keliling', title: 'Keliling Bangun Datar', desc: 'Keliling persegi dan persegi panjang' },
                    { id: 'sd3-luas', title: 'Luas Bangun Datar', desc: 'Luas persegi dan persegi panjang' },
                    { id: 'sd3-waktu', title: 'Satuan Waktu', desc: 'Konversi jam, menit, detik' },
                ]
            },
            '4': {
                name: 'Kelas 4',
                topics: [
                    { id: 'sd4-fpb-kpk', title: 'FPB dan KPK', desc: 'Faktor, kelipatan, FPB, dan KPK' },
                    { id: 'sd4-pecahan-operasi', title: 'Operasi Pecahan', desc: 'Penjumlahan, pengurangan, perkalian, pembagian' },
                    { id: 'sd4-luas-keliling', title: 'Luas dan Keliling', desc: 'Segitiga, persegi, persegi panjang' },
                    { id: 'sd4-pembulatan', title: 'Pembulatan', desc: 'Pembulatan ke puluhan, ratusan, ribuan' },
                ]
            },
            '5': {
                name: 'Kelas 5',
                topics: [
                    { id: 'sd5-pecahan-desimal', title: 'Pecahan dan Desimal', desc: 'Pecahan biasa, campuran, desimal, persentase' },
                    { id: 'sd5-perbandingan', title: 'Perbandingan', desc: 'Konsep perbandingan a : b' },
                    { id: 'sd5-volume', title: 'Volume', desc: 'Volume kubus dan balok' },
                    { id: 'sd5-koordinat', title: 'Koordinat Kartesius', desc: 'Sumbu x dan sumbu y' },
                ]
            },
            '6': {
                name: 'Kelas 6',
                topics: [
                    { id: 'sd6-skala', title: 'Skala', desc: 'Skala = jarak pada gambar / jarak sebenarnya' },
                    { id: 'sd6-lingkaran', title: 'Lingkaran', desc: 'Keliling dan luas lingkaran' },
                    { id: 'sd6-statistika', title: 'Statistika Dasar', desc: 'Mean, median, modus' },
                    { id: 'sd6-bangun-ruang', title: 'Bangun Ruang', desc: 'Volume tabung, kerucut, bola' },
                ]
            }
        }
    },
    'smp': {
        name: 'SMP',
        classes: {
            '7': {
                name: 'Kelas 7',
                topics: [
                    { id: 'smp7-bilangan', title: 'Bilangan Bulat & Pecahan', desc: 'Operasi penjumlahan, pengurangan, perkalian, pembagian' },
                    { id: 'smp7-aljabar', title: 'Aljabar', desc: 'Variabel, koefisien, konstanta, suku' },
                    { id: 'smp7-plsv', title: 'Persamaan Linear Satu Variabel', desc: 'ax + b = c' },
                    { id: 'smp7-perbandingan', title: 'Perbandingan', desc: 'Perbandingan senilai dan berbalik nilai' },
                    { id: 'smp7-garis-sudut', title: 'Garis dan Sudut', desc: 'Jenis sudut, hubungan antar sudut' },
                ]
            },
            '8': {
                name: 'Kelas 8',
                topics: [
                    { id: 'smp8-pola', title: 'Pola Bilangan', desc: 'Mengenal pola, menentukan suku berikutnya' },
                    { id: 'smp8-garis', title: 'Persamaan Garis Lurus', desc: 'y = mx + c' },
                    { id: 'smp8-pythagoras', title: 'Teorema Pythagoras', desc: 'a² + b² = c²' },
                    { id: 'smp8-lingkaran', title: 'Lingkaran', desc: 'Unsur-unsur, keliling, luas' },
                    { id: 'smp8-statistika', title: 'Statistika', desc: 'Mean, median, modus, diagram' },
                ]
            },
            '9': {
                name: 'Kelas 9',
                topics: [
                    { id: 'smp9-pangkat', title: 'Bilangan Berpangkat & Bentuk Akar', desc: 'Sifat-sifat pangkat' },
                    { id: 'smp9-kuadrat', title: 'Persamaan Kuadrat', desc: 'ax² + bx + c = 0, Rumus ABC' },
                    { id: 'smp9-bangun-ruang', title: 'Bangun Ruang', desc: 'Tabung, kerucut, bola' },
                    { id: 'smp9-peluang', title: 'Peluang', desc: 'P(A) = n(A)/n(S)' },
                    { id: 'smp9-transformasi', title: 'Transformasi', desc: 'Translasi, rotasi, refleksi, dilatasi' },
                ]
            }
        }
    },
    'sma': {
        name: 'SMA',
        classes: {
            '10': {
                name: 'Kelas 10',
                topics: [
                    { id: 'sma10-eksponen', title: 'Eksponen', desc: 'Sifat-sifat eksponen' },
                    { id: 'sma10-logaritma', title: 'Logaritma', desc: 'Sifat-sifat logaritma' },
                    { id: 'sma10-barisan', title: 'Barisan & Deret Aritmetika', desc: 'Un dan Sn' },
                    { id: 'sma10-trigonometri', title: 'Trigonometri Dasar', desc: 'Sin, cos, tan, sec, csc, cot' },
                    { id: 'sma10-vektor', title: 'Vektor', desc: 'Operasi vektor dalam bidang' },
                    { id: 'sma10-relasi-fungsi', title: 'Relasi dan Fungsi', desc: 'Domain, kodomain, range' },
                ]
            },
            '11': {
                name: 'Kelas 11',
                topics: [
                    { id: 'sma11-matriks', title: 'Matriks', desc: 'Pengertian, ordo, operasi sederhana' },
                    { id: 'sma11-turunan', title: 'Turunan', desc: 'Konsep dasar dan aturan turunan' },
                    { id: 'sma11-integral', title: 'Integral', desc: 'Aturan dasar integral' },
                    { id: 'sma11-geometri-ruang', title: 'Geometri Ruang', desc: 'Jarak titik ke garis, titik ke bidang' },
                    { id: 'sma11-statistika', title: 'Statistika', desc: 'Data kelompok, ukuran pemusatan' },
                    { id: 'sma11-peluang', title: 'Peluang', desc: 'Kaidah pencacahan, peluang kejadian' },
                ]
            },
            '12': {
                name: 'Kelas 12',
                topics: [
                    { id: 'sma12-limit', title: 'Limit', desc: 'Konsep limit fungsi' },
                    { id: 'sma12-peluang', title: 'Peluang', desc: 'P(A) = n(A)/n(S)' },
                    { id: 'sma12-permutasi', title: 'Permutasi & Kombinasi', desc: 'P(n,r) dan C(n,r)' },
                    { id: 'sma12-transformasi', title: 'Transformasi Geometri', desc: 'Translasi, rotasi, refleksi' },
                    { id: 'sma12-dimensi-tiga', title: 'Dimensi Tiga', desc: 'Jarak dan sudut dalam ruang' },
                    { id: 'sma12-statistika-inferensia', title: 'Statistika Inferensia', desc: 'Uji hipotesis' },
                ]
            }
        }
    },
    'smk': {
        name: 'SMK',
        classes: {
            'tambahan': {
                name: 'Materi Tambahan',
                topics: [
                    { id: 'smk-persentase', title: 'Persentase', desc: 'Persentase = bagian/keseluruhan × 100%' },
                    { id: 'smk-diskon', title: 'Diskon', desc: 'Diskon dan harga setelah diskon' },
                    { id: 'smk-untung-rugi', title: 'Untung dan Rugi', desc: 'Untung = HJ - HB, Rugi = HB - HJ' },
                    { id: 'smk-bilangan', title: 'Sistem Bilangan', desc: 'Desimal, biner, oktal, heksadesimal' },
                    { id: 'smk-logika', title: 'Logika Matematika', desc: 'Pernyataan, negasi, konjungsi, disjungsi, implikasi' },
                    { id: 'smk-keuangan', title: 'Matematika Keuangan', desc: 'Bunga tunggal, bunga majemuk, anuitas' },
                    { id: 'smk-himpunan', title: 'Himpunan', desc: 'Irisan, gabungan, komplemen, selisih' },
                    { id: 'smk-barisan-deret', title: 'Barisan & Deret', desc: 'Aritmetika dan geometri' },
                ]
            }
        }
    }
};

// =====================================================
// 5. RENDER MATERI
// =====================================================
function renderMateri() {
    const container = document.getElementById('materiContainer');
    if (!container) return;

    const levelNames = {
        'sd': 'SD (Kelas 1-6)',
        'smp': 'SMP (Kelas 7-9)',
        'sma': 'SMA (Kelas 10-12)',
        'smk': 'SMK'
    };
    const levelClasses = {
        'sd': 'materi-level-sd',
        'smp': 'materi-level-smp',
        'sma': 'materi-level-sma',
        'smk': 'materi-level-smk'
    };

    let html = '';
    const pairs = [
        ['sd', 'smp'],
        ['sma', 'smk']
    ];

    for (const pair of pairs) {
        html += `<div class="materi-row">`;
        for (const level of pair) {
            const data = MATERI_DATA[level];
            if (!data) continue;

            html += `<div class="materi-level ${levelClasses[level]}">`;
            html += `<div class="materi-level-title">${levelNames[level]}</div>`;

            for (const [classKey, classData] of Object.entries(data.classes)) {
                html += `<div class="materi-class-group">`;
                html += `<div class="materi-class-name">${classData.name}</div>`;
                html += `<div class="materi-sub-grid">`;

                for (const topic of classData.topics) {
                    html += `
                        <div class="materi-sub-item" onclick="openMateri('${topic.id}')">
                            <div class="sub-title">${topic.title}</div>
                            <div class="sub-desc">${topic.desc}</div>
                            <div class="sub-class">${data.name} ${classData.name}</div>
                        </div>
                    `;
                }
                html += `</div></div>`;
            }
            html += `</div>`;
        }
        html += `</div>`;
    }
    container.innerHTML = html;
}

// =====================================================
// 6. MATERI CONTENT
// =====================================================
const MATERI_CONTENT = {};

function addMateriContent(id, title, body) {
    MATERI_CONTENT[id] = { title: title, body: body };
}

// SD - KELAS 1
addMateriContent('sd1-bilangan', 'Bilangan - Kelas 1 SD', `
    <h3>📚 Mengenal Angka</h3>
    <p>Angka adalah simbol untuk menyatakan jumlah. Angka dasar: <strong>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</strong></p>
    <h3>🔢 Membaca Bilangan</h3>
    <p>Bilangan dibaca dari kiri ke kanan.</p>
    <div class="example-box"><div class="ex-label">Contoh</div><p>25 = "dua puluh lima"</p><p>37 = "tiga puluh tujuh"</p><p>102 = "seratus dua"</p></div>
    <h3>⚖️ Membandingkan Bilangan</h3>
    <p>Gunakan tanda:</p>
    <ul><li><strong>></strong> = lebih besar dari</li><li><strong><</strong> = lebih kecil dari</li><li><strong>=</strong> = sama dengan</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>5 > 3 (5 lebih besar dari 3)</p><p>2 < 7 (2 lebih kecil dari 7)</p><p>4 = 4 (4 sama dengan 4)</p></div>
    <h3>📏 Mengurutkan Bilangan</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3, 1, 5, 2 → 1, 2, 3, 5</p><p>8, 3, 6, 4 → 3, 4, 6, 8</p></div>
`);

addMateriContent('sd1-penjumlahan', 'Penjumlahan & Pengurangan - Kelas 1 SD', `
    <h3>➕ Penjumlahan</h3>
    <p>Penjumlahan adalah menggabungkan dua atau lebih bilangan.</p>
    <div class="formula-box">a + b = hasil</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3 + 5 = 8</p><p>7 + 2 = 9</p><p>4 + 6 = 10</p></div>
    <h3>➖ Pengurangan</h3>
    <p>Pengurangan adalah mengambil atau mengurangi nilai suatu bilangan.</p>
    <div class="formula-box">a - b = hasil</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>8 - 3 = 5</p><p>10 - 4 = 6</p><p>15 - 7 = 8</p></div>
`);

addMateriContent('sd1-bangun-datar', 'Bangun Datar - Kelas 1 SD', `
    <h3>🔷 Persegi</h3>
    <p>Memiliki 4 sisi sama panjang dan 4 sudut siku-siku (90°).</p>
    <ul><li>Semua sisi sama panjang</li><li>Setiap sudut 90°</li><li>Memiliki 2 diagonal sama panjang</li></ul>
    <h3>📐 Persegi Panjang</h3>
    <p>Memiliki 2 pasang sisi sama panjang dan 4 sudut siku-siku.</p>
    <ul><li>Sisi yang berhadapan sama panjang</li><li>Setiap sudut 90°</li></ul>
    <h3>🔺 Segitiga</h3>
    <p>Memiliki 3 sisi dan 3 sudut. Jumlah sudut = 180°</p>
    <h3>⭕ Lingkaran</h3>
    <p>Tidak memiliki sudut. Jarak pusat ke tepi = jari-jari.</p>
`);

addMateriContent('sd1-waktu', 'Waktu - Kelas 1 SD', `
    <h3>🕐 Satuan Waktu</h3>
    <div class="formula-box">1 hari = 24 jam<br>1 jam = 60 menit<br>1 menit = 60 detik<br>1 minggu = 7 hari</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2 jam = 120 menit</p><p>3 menit = 180 detik</p></div>
`);

// SD - KELAS 2
addMateriContent('sd2-perkalian', 'Perkalian & Pembagian - Kelas 2 SD', `
    <h3>✖️ Perkalian</h3>
    <p>Perkalian adalah penjumlahan berulang.</p>
    <div class="formula-box">a × b = hasil</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3 × 4 = 12 (3+3+3+3)</p><p>5 × 2 = 10 (5+5)</p><p>6 × 3 = 18 (6+6+6)</p></div>
    <h3>➗ Pembagian</h3>
    <p>Pembagian adalah kebalikan dari perkalian.</p>
    <div class="example-box"><div class="ex-label">Contoh</div><p>12 ÷ 3 = 4 (3 × 4 = 12)</p><p>10 ÷ 2 = 5 (2 × 5 = 10)</p></div>
`);

addMateriContent('sd2-pecahan', 'Pecahan Sederhana - Kelas 2 SD', `
    <h3>🍕 Mengenal Pecahan</h3>
    <p>Pecahan adalah bagian dari keseluruhan.</p>
    <div class="formula-box">1/2 = setengah, 1/3 = sepertiga, 1/4 = seperempat</div>
    <h3>📊 Pembilang dan Penyebut</h3>
    <ul><li><strong>Pembilang</strong> = angka di atas (bagian yang diambil)</li><li><strong>Penyebut</strong> = angka di bawah (total bagian)</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2/5 → pembilang = 2, penyebut = 5</p><p>3/8 → pembilang = 3, penyebut = 8</p></div>
`);

addMateriContent('sd2-pengukuran', 'Pengukuran - Kelas 2 SD', `
    <h3>📏 Panjang</h3>
    <div class="formula-box">1 m = 100 cm, 1 km = 1000 m</div>
    <h3>⚖️ Berat</h3>
    <div class="formula-box">1 kg = 1000 g</div>
    <h3>💵 Uang</h3>
    <p>Mata uang Indonesia: Rupiah (Rp)</p>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Rp10.000 = Rp5.000 + Rp5.000</p></div>
`);

addMateriContent('sd2-bangun-ruang', 'Bangun Ruang Sederhana - Kelas 2 SD', `
    <h3>📦 Kubus</h3>
    <p>6 sisi berbentuk persegi yang sama besar.</p>
    <ul><li>12 rusuk sama panjang, 8 titik sudut</li></ul>
    <h3>🧊 Balok</h3>
    <p>6 sisi berbentuk persegi panjang.</p>
    <ul><li>12 rusuk, 8 titik sudut</li></ul>
    <h3>🥫 Tabung</h3>
    <p>3 sisi: 2 lingkaran dan 1 selimut.</p>
`);

// SD - KELAS 3
addMateriContent('sd3-pecahan', 'Pecahan - Kelas 3 SD', `
    <h3>📊 Membandingkan Pecahan</h3>
    <p>Jika penyebut sama, bandingkan pembilang.</p>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3/5 > 2/5, 1/4 < 3/4</p></div>
    <h3>🔄 Pecahan Senilai</h3>
    <div class="formula-box">1/2 = 2/4 = 3/6 = 4/8</div>
`);

addMateriContent('sd3-keliling', 'Keliling - Kelas 3 SD', `
    <h3>📐 Keliling Persegi</h3>
    <div class="formula-box">K = 4 × s</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>s=5 cm → K=20 cm</p></div>
    <h3>📏 Keliling Persegi Panjang</h3>
    <div class="formula-box">K = 2 × (p + l)</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>p=8 cm, l=3 cm → K=22 cm</p></div>
`);

addMateriContent('sd3-luas', 'Luas - Kelas 3 SD', `
    <h3>📐 Luas Persegi</h3>
    <div class="formula-box">L = s × s = s²</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>s=4 cm → L=16 cm²</p></div>
    <h3>📏 Luas Persegi Panjang</h3>
    <div class="formula-box">L = p × l</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>p=6 cm, l=4 cm → L=24 cm²</p></div>
`);

addMateriContent('sd3-waktu', 'Satuan Waktu - Kelas 3 SD', `
    <h3>🕐 Konversi Waktu</h3>
    <div class="formula-box">1 jam = 60 menit<br>1 menit = 60 detik</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2 jam = 120 menit</p><p>150 menit = 2,5 jam</p></div>
`);

// SD - KELAS 4
addMateriContent('sd4-fpb-kpk', 'FPB dan KPK - Kelas 4 SD', `
    <h3>🔢 FPB (Faktor Persekutuan Terbesar)</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Faktor 12: 1,2,3,4,6,12</p><p>Faktor 18: 1,2,3,6,9,18</p><p><strong>FPB = 6</strong></p></div>
    <h3>📊 KPK (Kelipatan Persekutuan Terkecil)</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Kelipatan 4: 4,8,12,16,20,24</p><p>Kelipatan 6: 6,12,18,24</p><p><strong>KPK = 12</strong></p></div>
`);

addMateriContent('sd4-pecahan-operasi', 'Operasi Pecahan - Kelas 4 SD', `
    <h3>➕ Penjumlahan Pecahan</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>1/4 + 2/4 = 3/4</p><p>1/2 + 1/3 = 3/6 + 2/6 = 5/6</p></div>
    <h3>➖ Pengurangan Pecahan</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3/5 - 1/5 = 2/5</p><p>2/3 - 1/4 = 8/12 - 3/12 = 5/12</p></div>
    <h3>✖️ Perkalian Pecahan</h3>
    <div class="formula-box">a/b × c/d = (a×c)/(b×d)</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2/3 × 3/4 = 6/12 = 1/2</p></div>
    <h3>➗ Pembagian Pecahan</h3>
    <div class="formula-box">a/b ÷ c/d = a/b × d/c</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6</p></div>
`);

addMateriContent('sd4-luas-keliling', 'Luas dan Keliling - Kelas 4 SD', `
    <h3>🔺 Segitiga</h3>
    <div class="formula-box">L = ½ × alas × tinggi</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>alas=6 cm, t=4 cm → L=12 cm²</p></div>
    <h3>🔷 Persegi</h3>
    <div class="formula-box">L = s², K = 4s</div>
    <h3>📐 Persegi Panjang</h3>
    <div class="formula-box">L = p × l, K = 2(p+l)</div>
`);

addMateriContent('sd4-pembulatan', 'Pembulatan - Kelas 4 SD', `
    <h3>📊 Pembulatan ke Puluhan</h3>
    <ul><li>0-4 → bulatkan ke bawah</li><li>5-9 → bulatkan ke atas</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>23 → 20, 27 → 30, 35 → 40</p></div>
`);

// SD - KELAS 5
addMateriContent('sd5-pecahan-desimal', 'Pecahan dan Desimal - Kelas 5 SD', `
    <h3>📊 Pecahan dan Desimal</h3>
    <div class="formula-box">1/10 = 0,1<br>1/100 = 0,01<br>1/1000 = 0,001</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3/10 = 0,3</p><p>25/100 = 0,25</p><p>1/2 = 0,5 = 50%</p><p>1/4 = 0,25 = 25%</p></div>
`);

addMateriContent('sd5-perbandingan', 'Perbandingan - Kelas 5 SD', `
    <h3>📊 Perbandingan</h3>
    <div class="formula-box">a : b</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>12:15 = 4:5</p><p>20:25 = 4:5</p></div>
`);

addMateriContent('sd5-volume', 'Volume - Kelas 5 SD', `
    <h3>📦 Volume Kubus</h3>
    <div class="formula-box">V = s³</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>s=3 cm → V=27 cm³</p></div>
    <h3>🧊 Volume Balok</h3>
    <div class="formula-box">V = p × l × t</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>p=4 cm, l=3 cm, t=2 cm → V=24 cm³</p></div>
`);

addMateriContent('sd5-koordinat', 'Koordinat Kartesius - Kelas 5 SD', `
    <h3>📐 Sistem Koordinat</h3>
    <p>Terdiri dari sumbu x (horizontal) dan sumbu y (vertikal).</p>
    <ul><li>Titik pusat = (0,0)</li><li>Bentuk titik = (x,y)</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>A = (3,2) → 3 ke kanan, 2 ke atas</p><p>B = (-2,4) → 2 ke kiri, 4 ke atas</p></div>
`);

// SD - KELAS 6
addMateriContent('sd6-skala', 'Skala - Kelas 6 SD', `
    <h3>📏 Konsep Skala</h3>
    <div class="formula-box">Skala = Jarak pada gambar / Jarak sebenarnya</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Skala 1:100.000 → 1 cm = 1 km</p><p>Jarak 5 cm di peta = 5 km</p></div>
`);

addMateriContent('sd6-lingkaran', 'Lingkaran - Kelas 6 SD', `
    <h3>⭕ Lingkaran</h3>
    <ul><li><strong>r</strong> = jari-jari</li><li><strong>d</strong> = diameter = 2r</li><li><strong>π</strong> = 3,14 atau 22/7</li></ul>
    <div class="formula-box">K = 2πr = πd<br>L = πr²</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>r=7 cm → K=44 cm, L=154 cm²</p></div>
`);

addMateriContent('sd6-statistika', 'Statistika Dasar - Kelas 6 SD', `
    <h3>📊 Mean (Rata-rata)</h3>
    <div class="formula-box">Mean = Jumlah data / Banyak data</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>7,8,9,6,8 → Mean = 38/5 = 7,6</p></div>
    <h3>📈 Median (Nilai Tengah)</h3>
    <p>Urutkan data, ambil nilai tengah.</p>
    <h3>📊 Modus (Nilai Terbanyak)</h3>
    <p>Nilai yang paling sering muncul.</p>
`);

addMateriContent('sd6-bangun-ruang', 'Bangun Ruang - Kelas 6 SD', `
    <h3>📦 Volume Tabung</h3>
    <div class="formula-box">V = πr²t</div>
    <h3>🔺 Volume Kerucut</h3>
    <div class="formula-box">V = ⅓πr²t</div>
    <h3>⭕ Volume Bola</h3>
    <div class="formula-box">V = ⁴⁄₃πr³</div>
`);

// SMP - KELAS 7
addMateriContent('smp7-bilangan', 'Bilangan Bulat - Kelas 7 SMP', `
    <h3>🔢 Bilangan Bulat</h3>
    <p>..., -3, -2, -1, 0, 1, 2, 3, ...</p>
    <div class="example-box"><div class="ex-label">Contoh</div><p>5+(-3)=2</p><p>7-(-2)=9</p><p>(-4)×6=-24</p></div>
`);

addMateriContent('smp7-aljabar', 'Aljabar - Kelas 7 SMP', `
    <h3>📝 Bentuk Aljabar</h3>
    <p>3x + 5</p>
    <ul><li><strong>Variabel</strong> = x</li><li><strong>Koefisien</strong> = 3</li><li><strong>Konstanta</strong> = 5</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>3x + 2x = 5x</p><p>4a + 3b - a + 2b = 3a + 5b</p></div>
`);

addMateriContent('smp7-plsv', 'Persamaan Linear - Kelas 7 SMP', `
    <h3>📐 Bentuk Umum</h3>
    <div class="formula-box">ax + b = c</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2x + 4 = 10</p><p>2x = 6</p><p><strong>x = 3</strong></p></div>
`);

addMateriContent('smp7-perbandingan', 'Perbandingan - Kelas 7 SMP', `
    <h3>📊 Perbandingan Senilai</h3>
    <div class="formula-box">a₁/b₁ = a₂/b₂</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2 kg = Rp20.000 → 5 kg = Rp50.000</p></div>
    <h3>📊 Perbandingan Berbalik Nilai</h3>
    <div class="formula-box">a₁ × b₁ = a₂ × b₂</div>
`);

addMateriContent('smp7-garis-sudut', 'Garis dan Sudut - Kelas 7 SMP', `
    <h3>📐 Jenis Sudut</h3>
    <ul><li><strong>Lancip</strong> = < 90°</li><li><strong>Siku-siku</strong> = 90°</li><li><strong>Tumpul</strong> = 90°-180°</li><li><strong>Lurus</strong> = 180°</li></ul>
`);

// SMP - KELAS 8
addMateriContent('smp8-pola', 'Pola Bilangan - Kelas 8 SMP', `
    <h3>🔢 Pola Bilangan</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Genap: 2,4,6,8,...</p><p>Ganjil: 1,3,5,7,...</p><p>Persegi: 1,4,9,16,25,...</p></div>
`);

addMateriContent('smp8-garis', 'Persamaan Garis Lurus - Kelas 8 SMP', `
    <h3>📐 Bentuk Umum</h3>
    <div class="formula-box">y = mx + c</div>
    <ul><li><strong>m</strong> = gradien</li><li><strong>c</strong> = titik potong y</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>y = 2x + 3 → m=2, c=3</p></div>
`);

addMateriContent('smp8-pythagoras', 'Teorema Pythagoras - Kelas 8 SMP', `
    <h3>📐 Rumus Pythagoras</h3>
    <div class="formula-box">a² + b² = c²</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>a=3, b=4 → c=5</p></div>
    <h3>🔢 Tripel Pythagoras</h3>
    <p>3,4,5 | 5,12,13 | 7,24,25</p>
`);

addMateriContent('smp8-lingkaran', 'Lingkaran - Kelas 8 SMP', `
    <h3>⭕ Unsur Lingkaran</h3>
    <ul><li><strong>Jari-jari (r)</strong></li><li><strong>Diameter (d)</strong> = 2r</li><li><strong>Busur</strong>, <strong>Tali busur</strong></li><li><strong>Juring</strong>, <strong>Tembereng</strong></li></ul>
    <div class="formula-box">K = 2πr = πd<br>L = πr²</div>
`);

addMateriContent('smp8-statistika', 'Statistika - Kelas 8 SMP', `
    <h3>📊 Ukuran Pemusatan</h3>
    <ul><li><strong>Mean</strong> = rata-rata</li><li><strong>Median</strong> = nilai tengah</li><li><strong>Modus</strong> = nilai terbanyak</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Data: 6,7,8,8,9,10,10,10</p><p>Mean = 8,5</p><p>Median = 8,5</p><p>Modus = 10</p></div>
`);

// SMP - KELAS 9
addMateriContent('smp9-pangkat', 'Bilangan Berpangkat - Kelas 9 SMP', `
    <h3>📐 Sifat Pangkat</h3>
    <div class="formula-box">aᵐ×aⁿ=aᵐ⁺ⁿ<br>aᵐ÷aⁿ=aᵐ⁻ⁿ<br>(aᵐ)ⁿ=aᵐⁿ</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2³×2²=32</p><p>3⁵÷3²=27</p><p>(2³)²=64</p></div>
`);

addMateriContent('smp9-kuadrat', 'Persamaan Kuadrat - Kelas 9 SMP', `
    <h3>📐 Bentuk Umum</h3>
    <div class="formula-box">ax² + bx + c = 0</div>
    <h3>✏️ Rumus ABC</h3>
    <div class="formula-box">x = (-b ± √(b²-4ac)) / 2a</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>x² - 5x + 6 = 0</p><p>x₁ = 3, x₂ = 2</p></div>
`);

addMateriContent('smp9-bangun-ruang', 'Bangun Ruang - Kelas 9 SMP', `
    <h3>📦 Tabung</h3>
    <div class="formula-box">V = πr²t</div>
    <h3>🔺 Kerucut</h3>
    <div class="formula-box">V = ⅓πr²t</div>
    <h3>⭕ Bola</h3>
    <div class="formula-box">V = ⁴⁄₃πr³</div>
`);

addMateriContent('smp9-peluang', 'Peluang - Kelas 9 SMP', `
    <h3>📊 Konsep Peluang</h3>
    <div class="formula-box">P(A) = n(A) / n(S)</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Dadu → P(3) = 1/6</p><p>Dadu genap = 3/6 = 1/2</p><p>Koin gambar = 1/2</p></div>
`);

addMateriContent('smp9-transformasi', 'Transformasi - Kelas 9 SMP', `
    <h3>📐 Translasi</h3>
    <div class="formula-box">(x,y) → (x+a, y+b)</div>
    <h3>🔄 Refleksi</h3>
    <ul><li>Sumbu x: (x,y) → (x,-y)</li><li>Sumbu y: (x,y) → (-x,y)</li><li>y=x: (x,y) → (y,x)</li></ul>
    <h3>🔄 Rotasi</h3>
    <ul><li>90°: (x,y) → (-y,x)</li><li>180°: (x,y) → (-x,-y)</li></ul>
`);

// SMA - KELAS 10
addMateriContent('sma10-eksponen', 'Eksponen - Kelas 10 SMA', `
    <h3>📐 Sifat Eksponen</h3>
    <div class="formula-box">aᵐ×aⁿ=aᵐ⁺ⁿ<br>aᵐ÷aⁿ=aᵐ⁻ⁿ<br>(aᵐ)ⁿ=aᵐⁿ<br>(ab)ⁿ=aⁿbⁿ<br>a⁰=1<br>a⁻ⁿ=1/aⁿ</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2³×2²=32</p><p>2⁻³=1/8</p><p>5⁰=1</p></div>
`);

addMateriContent('sma10-logaritma', 'Logaritma - Kelas 10 SMA', `
    <h3>📐 Definisi</h3>
    <div class="formula-box">logₐ b = c ⇔ aᶜ = b</div>
    <h3>📊 Sifat Logaritma</h3>
    <div class="formula-box">logₐ(xy)=logₐx+logₐy<br>logₐ(x/y)=logₐx-logₐy<br>logₐxⁿ=n logₐx</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>log₂8=3</p><p>log₂(8×4)=3+2=5</p></div>
`);

addMateriContent('sma10-barisan', 'Barisan & Deret - Kelas 10 SMA', `
    <h3>📐 Barisan Aritmetika</h3>
    <div class="formula-box">Un = a + (n-1)b</div>
    <h3>📊 Deret Aritmetika</h3>
    <div class="formula-box">Sn = n/2(2a + (n-1)b)</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>2,5,8,11,14,...</p><p>a=2, b=3</p><p>U5=14</p><p>S5=40</p></div>
`);

addMateriContent('sma10-trigonometri', 'Trigonometri Dasar - Kelas 10 SMA', `
    <h3>📐 Perbandingan Trigonometri</h3>
    <div class="formula-box">sin θ = depan/miring<br>cos θ = samping/miring<br>tan θ = depan/samping</div>
    <h3>📊 Sudut Istimewa</h3>
    <ul><li>sin 30° = 1/2, cos 30° = √3/2, tan 30° = √3/3</li><li>sin 45° = √2/2, cos 45° = √2/2, tan 45° = 1</li><li>sin 60° = √3/2, cos 60° = 1/2, tan 60° = √3</li></ul>
`);

addMateriContent('sma10-vektor', 'Vektor - Kelas 10 SMA', `
    <h3>📐 Definisi Vektor</h3>
    <div class="formula-box">⃗A = (x, y)</div>
    <h3>📊 Operasi Vektor</h3>
    <ul><li>Penjumlahan: (x₁,y₁)+(x₂,y₂)=(x₁+x₂,y₁+y₂)</li><li>Perkalian skalar: k(x,y)=(kx,ky)</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>A=(3,2), B=(1,4)</p><p>A+B=(4,6)</p><p>2A=(6,4)</p><p>|A|=√(9+4)=√13</p></div>
`);

addMateriContent('sma10-relasi-fungsi', 'Relasi dan Fungsi - Kelas 10 SMA', `
    <h3>📐 Fungsi</h3>
    <div class="formula-box">f: A → B</div>
    <ul><li><strong>Domain</strong> = daerah asal</li><li><strong>Kodomain</strong> = daerah kawan</li><li><strong>Range</strong> = daerah hasil</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>f(x)=2x+1</p><p>f(1)=3, f(2)=5, f(3)=7</p></div>
`);

// SMA - KELAS 11
addMateriContent('sma11-matriks', 'Matriks - Kelas 11 SMA', `
    <h3>📐 Definisi Matriks</h3>
    <p>Susunan bilangan dalam baris dan kolom.</p>
    <div class="formula-box">Ordo = m × n</div>
    <h3>📊 Operasi Matriks</h3>
    <ul><li>Penjumlahan: jumlahkan elemen seletak</li><li>Perkalian skalar: kalikan semua elemen</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>A=[1 2; 3 4]</p><p>2A=[2 4; 6 8]</p><p>Aᵀ=[1 3; 2 4]</p></div>
`);

addMateriContent('sma11-turunan', 'Turunan - Kelas 11 SMA', `
    <h3>📐 Aturan Turunan</h3>
    <div class="formula-box">d/dx (xⁿ) = nxⁿ⁻¹<br>d/dx (c) = 0</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>f(x)=3x² → f'(x)=6x</p><p>f(x)=5x³+2x-4 → f'(x)=15x²+2</p></div>
`);

addMateriContent('sma11-integral', 'Integral - Kelas 11 SMA', `
    <h3>📐 Aturan Integral</h3>
    <div class="formula-box">∫xⁿ dx = xⁿ⁺¹/(n+1) + C</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>∫3x² dx = x³ + C</p><p>∫(2x+3) dx = x²+3x+C</p><p>∫₀¹ 3x² dx = 1</p></div>
`);

addMateriContent('sma11-geometri-ruang', 'Geometri Ruang - Kelas 11 SMA', `
    <h3>📐 Jarak dalam Ruang</h3>
    <ul><li>Jarak titik ke titik</li><li>Jarak titik ke garis</li><li>Jarak titik ke bidang</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Kubus rusuk 6 cm</p><p>Jarak A ke C = 6√2 cm</p><p>Jarak A ke G = 6√3 cm</p></div>
`);

addMateriContent('sma11-statistika', 'Statistika - Kelas 11 SMA', `
    <h3>📊 Data Berkelompok</h3>
    <div class="formula-box">Mean = Σ(fᵢ×xᵢ)/Σfᵢ<br>Median = Tb + (n/2-F)/f × p<br>Modus = Tb + (d₁/(d₁+d₂)) × p</div>
`);

addMateriContent('sma11-peluang', 'Peluang - Kelas 11 SMA', `
    <h3>📐 Kaidah Pencacahan</h3>
    <ul><li>Faktorial: n! = n×(n-1)×...×1</li></ul>
    <div class="formula-box">Permutasi: P(n,r)=n!/(n-r)!<br>Kombinasi: C(n,r)=n!/[r!(n-r)!]</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>P(4,2)=12</p><p>C(4,2)=6</p></div>
`);

// SMA - KELAS 12
addMateriContent('sma12-limit', 'Limit - Kelas 12 SMA', `
    <h3>📐 Definisi Limit</h3>
    <div class="formula-box">lim x→a f(x) = L</div>
    <h3>📊 Contoh</h3>
    <div class="example-box"><div class="ex-label">Contoh</div><p>lim x→2 (x+3) = 5</p><p>lim x→3 (x²-1) = 8</p><p>lim x→∞ 1/x = 0</p></div>
`);

addMateriContent('sma12-peluang', 'Peluang - Kelas 12 SMA', `
    <h3>📐 Peluang Majemuk</h3>
    <div class="formula-box">P(A∪B)=P(A)+P(B)-P(A∩B)<br>P(A∩B)=P(A)×P(B)</div>
    <h3>📊 Peluang Bersyarat</h3>
    <div class="formula-box">P(A|B)=P(A∩B)/P(B)</div>
`);

addMateriContent('sma12-permutasi', 'Permutasi & Kombinasi - Kelas 12 SMA', `
    <h3>📐 Permutasi</h3>
    <div class="formula-box">P(n,r)=n!/(n-r)!</div>
    <h3>📊 Kombinasi</h3>
    <div class="formula-box">C(n,r)=n!/[r!(n-r)!]</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>P(5,3)=60</p><p>C(5,3)=10</p></div>
`);

addMateriContent('sma12-transformasi', 'Transformasi Geometri - Kelas 12 SMA', `
    <h3>📐 Translasi</h3>
    <div class="formula-box">(x,y)→(x+a,y+b)</div>
    <h3>🔄 Refleksi</h3>
    <ul><li>Sumbu x: (x,y)→(x,-y)</li><li>Sumbu y: (x,y)→(-x,y)</li><li>y=x: (x,y)→(y,x)</li></ul>
    <h3>🔄 Rotasi</h3>
    <ul><li>90°: (x,y)→(-y,x)</li><li>180°: (x,y)→(-x,-y)</li></ul>
    <h3>📏 Dilatasi</h3>
    <div class="formula-box">(x,y)→(kx,ky)</div>
`);

addMateriContent('sma12-dimensi-tiga', 'Dimensi Tiga - Kelas 12 SMA', `
    <h3>📐 Jarak dalam Ruang</h3>
    <ul><li>Jarak titik ke titik</li><li>Jarak titik ke garis</li><li>Jarak titik ke bidang</li></ul>
    <h3>📐 Sudut dalam Ruang</h3>
    <ul><li>Sudut antara dua garis</li><li>Sudut antara garis dan bidang</li><li>Sudut antara dua bidang</li></ul>
`);

addMateriContent('sma12-statistika-inferensia', 'Statistika Inferensia - Kelas 12 SMA', `
    <h3>📊 Populasi dan Sampel</h3>
    <ul><li><strong>Populasi</strong> = seluruh objek</li><li><strong>Sampel</strong> = bagian dari populasi</li></ul>
    <h3>📈 Uji Hipotesis</h3>
    <ul><li>H₀ = hipotesis nol</li><li>H₁ = hipotesis alternatif</li></ul>
`);

// SMK
addMateriContent('smk-persentase', 'Persentase - SMK', `
    <h3>📊 Konsep Persentase</h3>
    <div class="formula-box">Persentase = (bagian/keseluruhan) × 100%</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>20/50 × 100% = 40%</p><p>25% dari 200 = 50</p></div>
`);

addMateriContent('smk-diskon', 'Diskon - SMK', `
    <h3>📊 Rumus Diskon</h3>
    <div class="formula-box">Diskon = %diskon × harga awal<br>Harga akhir = harga awal - diskon</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Rp100.000 diskon 20%</p><p>Diskon = 20.000</p><p>Harga akhir = 80.000</p></div>
`);

addMateriContent('smk-untung-rugi', 'Untung dan Rugi - SMK', `
    <h3>📊 Untung</h3>
    <div class="formula-box">Untung = HJ - HB</div>
    <h3>📈 Rugi</h3>
    <div class="formula-box">Rugi = HB - HJ</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Beli 50.000, jual 60.000 → Untung 10.000</p><p>Beli 80.000, jual 70.000 → Rugi 10.000</p></div>
`);

addMateriContent('smk-bilangan', 'Sistem Bilangan - SMK', `
    <h3>📊 Sistem Bilangan</h3>
    <ul><li><strong>Desimal</strong> (Basis 10): 0-9</li><li><strong>Biner</strong> (Basis 2): 0,1</li><li><strong>Oktal</strong> (Basis 8): 0-7</li><li><strong>Heksadesimal</strong> (Basis 16): 0-9, A-F</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>10 = 1010₂</p><p>1010₂ = 10</p><p>15 = F</p></div>
`);

addMateriContent('smk-logika', 'Logika Matematika - SMK', `
    <h3>📊 Operator Logika</h3>
    <ul><li><strong>Negasi (¬)</strong> = kebalikan</li><li><strong>Konjungsi (∧)</strong> = "dan"</li><li><strong>Disjungsi (∨)</strong> = "atau"</li><li><strong>Implikasi (→)</strong> = "jika...maka..."</li></ul>
`);

addMateriContent('smk-keuangan', 'Matematika Keuangan - SMK', `
    <h3>📊 Bunga Tunggal</h3>
    <div class="formula-box">Bunga = Modal × % × Waktu<br>Tabungan Akhir = Modal + Bunga</div>
    <div class="example-box"><div class="ex-label">Contoh</div><p>Modal Rp1.000.000, 10%/tahun, 2 tahun</p><p>Bunga = 200.000</p><p>Tabungan akhir = 1.200.000</p></div>
`);

addMateriContent('smk-himpunan', 'Himpunan - SMK', `
    <h3>📊 Operasi Himpunan</h3>
    <ul><li><strong>Irisan (∩)</strong> = anggota yang sama</li><li><strong>Gabungan (∪)</strong> = semua anggota</li><li><strong>Komplemen</strong> = anggota yang tidak termasuk</li></ul>
    <div class="example-box"><div class="ex-label">Contoh</div><p>A={1,2,3}, B={3,4,5}</p><p>A∩B={3}</p><p>A∪B={1,2,3,4,5}</p></div>
`);

addMateriContent('smk-barisan-deret', 'Barisan & Deret - SMK', `
    <h3>📐 Barisan Aritmetika</h3>
    <div class="formula-box">Un = a + (n-1)b</div>
    <h3>📊 Barisan Geometri</h3>
    <div class="formula-box">Un = arⁿ⁻¹</div>
    <h3>📈 Deret Aritmetika</h3>
    <div class="formula-box">Sn = n/2(2a + (n-1)b)</div>
`);

console.log('✅ Materi content loaded: ' + Object.keys(MATERI_CONTENT).length + ' topics');

// =====================================================
// 7. OPEN/CLOSE MATERI
// =====================================================
function openMateri(id) {
    const m = MATERI_CONTENT[id];
    if (!m) return;
    document.getElementById('materi-modal-title').textContent = m.title;
    document.getElementById('materi-modal-body').innerHTML = m.body.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FEFF}]/gu, '');
    document.getElementById('materi-overlay').classList.add('active');
}

function closeMateri() {
    document.getElementById('materi-overlay').classList.remove('active');
}

document.getElementById('materi-modal-close').onclick = closeMateri;
document.getElementById('materi-overlay').addEventListener('click', function(e) {
    if (e.target === this) closeMateri();
});

// =====================================================
// 8. SEARCH FUNCTION
// =====================================================
function getAllMateriList() {
    const list = [];
    for (const [levelKey, levelData] of Object.entries(MATERI_DATA)) {
        for (const [classKey, classData] of Object.entries(levelData.classes)) {
            for (const topic of classData.topics) {
                list.push({ id: topic.id, title: topic.title, desc: topic.desc, level: levelData.name, className: classData.name });
            }
        }
    }
    return list;
}

const MATERI_LIST = getAllMateriList();

function searchMateri(query) {
    const results = document.getElementById('searchResults');
    const q = query.toLowerCase().trim();
    if (q.length < 2) {
        results.classList.remove('active');
        return;
    }
    const matched = MATERI_LIST.filter(m => m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));
    results.innerHTML = matched.length === 0 ?
        '<div class="search-result-item" style="color:var(--ink-soft);">Tidak ditemukan</div>' :
        matched.map(m =>
            `<div class="search-result-item" onclick="openMateri('${m.id}'); document.getElementById('searchInput').value=''; document.getElementById('searchResults').classList.remove('active');">
                <div class="sr-title">${m.title}</div>
                <div class="sr-desc">${m.desc} — ${m.level} ${m.className}</div>
            </div>`
        ).join('');
    results.classList.add('active');
}

document.getElementById('searchInput').addEventListener('input', function() {
    searchMateri(this.value);
});

document.addEventListener('click', function(e) {
    const box = document.querySelector('.search-box');
    if (box && !box.contains(e.target)) {
        document.getElementById('searchResults').classList.remove('active');
    }
});

// =====================================================
// 9. QUIZ DATA - SEMUA QUIZ YANG TERSEDIA
// =====================================================
const QUIZ_DATA = {
    'sd': {
        name: 'SD',
        quizzes: [
            { id: 'sd-kelas1-bilangan', title: 'Bilangan - Kelas 1 SD', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'sd-kelas1-penjumlahan', title: 'Penjumlahan & Pengurangan - Kelas 1 SD', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'sd-kelas2-perkalian', title: 'Perkalian & Pembagian - Kelas 2 SD', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'sd-kelas2-pecahan', title: 'Pecahan Sederhana - Kelas 2 SD', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'sd-kelas3-pecahan', title: 'Pecahan - Kelas 3 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas3-keliling', title: 'Keliling Bangun Datar - Kelas 3 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas4-fpb-kpk', title: 'FPB & KPK - Kelas 4 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas4-pecahan-operasi', title: 'Operasi Pecahan - Kelas 4 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas5-volume', title: 'Volume - Kelas 5 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas5-pecahan-desimal', title: 'Pecahan & Desimal - Kelas 5 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas6-skala', title: 'Skala - Kelas 6 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sd-kelas6-lingkaran', title: 'Lingkaran - Kelas 6 SD', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 }
        ]
    },
    'smp': {
        name: 'SMP',
        quizzes: [
            { id: 'smp7-bilangan', title: 'Bilangan Bulat - Kelas 7 SMP', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smp7-aljabar', title: 'Aljabar Dasar - Kelas 7 SMP', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smp7-plsv', title: 'Persamaan Linear - Kelas 7 SMP', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smp8-pola', title: 'Pola Bilangan - Kelas 8 SMP', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smp8-garis', title: 'Persamaan Garis Lurus - Kelas 8 SMP', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'smp8-pythagoras', title: 'Teorema Pythagoras - Kelas 8 SMP', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'smp9-pangkat', title: 'Bilangan Berpangkat - Kelas 9 SMP', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'smp9-kuadrat', title: 'Persamaan Kuadrat - Kelas 9 SMP', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 },
            { id: 'smp9-bangun-ruang', title: 'Bangun Ruang - Kelas 9 SMP', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 }
        ]
    },
    'sma': {
        name: 'SMA',
        quizzes: [
            { id: 'sma10-eksponen', title: 'Eksponen - Kelas 10 SMA', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sma10-logaritma', title: 'Logaritma - Kelas 10 SMA', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 },
            { id: 'sma10-barisan', title: 'Barisan & Deret - Kelas 10 SMA', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sma11-matriks', title: 'Matriks - Kelas 11 SMA', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sma11-turunan', title: 'Turunan - Kelas 11 SMA', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 },
            { id: 'sma11-integral', title: 'Integral - Kelas 11 SMA', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 },
            { id: 'sma12-limit', title: 'Limit - Kelas 12 SMA', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 },
            { id: 'sma12-peluang', title: 'Peluang - Kelas 12 SMA', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'sma12-permutasi', title: 'Permutasi & Kombinasi - Kelas 12 SMA', diff: 'Sulit', diffClass: 'sulit', total: 10, time: 12 }
        ]
    },
    'smk': {
        name: 'SMK',
        quizzes: [
            { id: 'smk-persentase', title: 'Persentase - SMK', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smk-diskon', title: 'Diskon - SMK', diff: 'Mudah', diffClass: 'mudah', total: 10, time: 12 },
            { id: 'smk-untung-rugi', title: 'Untung & Rugi - SMK', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'smk-bilangan', title: 'Sistem Bilangan - SMK', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 },
            { id: 'smk-logika', title: 'Logika Matematika - SMK', diff: 'Sedang', diffClass: 'sedang', total: 10, time: 12 }
        ]
    }
};

// =====================================================
// 10. TEMPLATE SOAL - SEMUA SOAL BARU SESUAI MATERI
// =====================================================
const TEMPLATES = {
    // SD KELAS 1 - BILANGAN
    'bilangan': [
        { q: '5 + 3 = ?', options: ['6', '7', '8', '9'], correct: 2, steps: ['5 + 3 = 8', 'Jawaban: 8'], answer: '8' },
        { q: 'Mana yang lebih besar? 7 atau 4?', options: ['7', '4', 'Sama besar', 'Tidak bisa'], correct: 0, steps: ['7 > 4', 'Jawaban: 7'], answer: '7' },
        { q: 'Urutkan dari terkecil: 3, 1, 5, 2', options: ['1, 2, 3, 5', '5, 3, 2, 1', '1, 3, 5, 2', '2, 1, 3, 5'], correct: 0, steps: ['Urutkan: 1, 2, 3, 5', 'Jawaban: 1, 2, 3, 5'], answer: '1, 2, 3, 5' },
        { q: '8 + 2 = ?', options: ['9', '10', '11', '12'], correct: 1, steps: ['8 + 2 = 10', 'Jawaban: 10'], answer: '10' },
        { q: '12 - 5 = ?', options: ['5', '6', '7', '8'], correct: 2, steps: ['12 - 5 = 7', 'Jawaban: 7'], answer: '7' },
        { q: 'Bilangan di antara 4 dan 6 adalah...', options: ['3', '4', '5', '7'], correct: 2, steps: ['4, 5, 6', 'Jawaban: 5'], answer: '5' },
        { q: '15 + 7 = ?', options: ['20', '21', '22', '23'], correct: 2, steps: ['15 + 7 = 22', 'Jawaban: 22'], answer: '22' },
        { q: '25 - 8 = ?', options: ['15', '16', '17', '18'], correct: 2, steps: ['25 - 8 = 17', 'Jawaban: 17'], answer: '17' },
        { q: 'Mana yang benar?', options: ['5 > 3', '5 < 3', '5 = 3', 'Semua salah'], correct: 0, steps: ['5 > 3 benar', 'Jawaban: 5 > 3'], answer: '5 > 3' },
        { q: 'Persegi memiliki berapa sisi?', options: ['2', '3', '4', '5'], correct: 2, steps: ['Persegi memiliki 4 sisi', 'Jawaban: 4'], answer: '4' }
    ],
    
    // SD KELAS 1 - PENJUMLAHAN
    'penjumlahan': [
        { q: '3 + 7 = ?', options: ['9', '10', '11', '12'], correct: 1, steps: ['3 + 7 = 10', 'Jawaban: 10'], answer: '10' },
        { q: '15 - 6 = ?', options: ['7', '8', '9', '10'], correct: 2, steps: ['15 - 6 = 9', 'Jawaban: 9'], answer: '9' },
        { q: '4 + 6 = ?', options: ['9', '10', '11', '12'], correct: 1, steps: ['4 + 6 = 10', 'Jawaban: 10'], answer: '10' },
        { q: '18 - 9 = ?', options: ['7', '8', '9', '10'], correct: 2, steps: ['18 - 9 = 9', 'Jawaban: 9'], answer: '9' },
        { q: '7 + 8 = ?', options: ['13', '14', '15', '16'], correct: 2, steps: ['7 + 8 = 15', 'Jawaban: 15'], answer: '15' },
        { q: '20 - 7 = ?', options: ['11', '12', '13', '14'], correct: 2, steps: ['20 - 7 = 13', 'Jawaban: 13'], answer: '13' },
        { q: '9 + 6 = ?', options: ['13', '14', '15', '16'], correct: 2, steps: ['9 + 6 = 15', 'Jawaban: 15'], answer: '15' },
        { q: '24 - 8 = ?', options: ['14', '15', '16', '17'], correct: 2, steps: ['24 - 8 = 16', 'Jawaban: 16'], answer: '16' },
        { q: '11 + 9 = ?', options: ['18', '19', '20', '21'], correct: 2, steps: ['11 + 9 = 20', 'Jawaban: 20'], answer: '20' },
        { q: '30 - 12 = ?', options: ['16', '17', '18', '19'], correct: 2, steps: ['30 - 12 = 18', 'Jawaban: 18'], answer: '18' }
    ],
    
    // SD KELAS 2 - PERKALIAN
    'perkalian': [
        { q: '3 × 4 = ?', options: ['10', '11', '12', '13'], correct: 2, steps: ['3 × 4 = 12', 'Jawaban: 12'], answer: '12' },
        { q: '12 ÷ 3 = ?', options: ['3', '4', '5', '6'], correct: 1, steps: ['12 ÷ 3 = 4', 'Jawaban: 4'], answer: '4' },
        { q: '5 × 5 = ?', options: ['20', '25', '30', '35'], correct: 1, steps: ['5 × 5 = 25', 'Jawaban: 25'], answer: '25' },
        { q: '20 ÷ 4 = ?', options: ['3', '4', '5', '6'], correct: 2, steps: ['20 ÷ 4 = 5', 'Jawaban: 5'], answer: '5' },
        { q: '6 × 3 = ?', options: ['15', '16', '17', '18'], correct: 3, steps: ['6 × 3 = 18', 'Jawaban: 18'], answer: '18' },
        { q: '24 ÷ 6 = ?', options: ['3', '4', '5', '6'], correct: 1, steps: ['24 ÷ 6 = 4', 'Jawaban: 4'], answer: '4' },
        { q: '7 × 2 = ?', options: ['12', '13', '14', '15'], correct: 2, steps: ['7 × 2 = 14', 'Jawaban: 14'], answer: '14' },
        { q: '30 ÷ 5 = ?', options: ['4', '5', '6', '7'], correct: 2, steps: ['30 ÷ 5 = 6', 'Jawaban: 6'], answer: '6' },
        { q: '4 × 7 = ?', options: ['24', '25', '27', '28'], correct: 3, steps: ['4 × 7 = 28', 'Jawaban: 28'], answer: '28' },
        { q: '48 ÷ 8 = ?', options: ['5', '6', '7', '8'], correct: 1, steps: ['48 ÷ 8 = 6', 'Jawaban: 6'], answer: '6' }
    ],
    
    // SD KELAS 2 - PECAHAN SEDERHANA
    'pecahan-sederhana': [
        { q: '1/2 dari 10 adalah...', options: ['3', '4', '5', '6'], correct: 2, steps: ['10 ÷ 2 = 5', 'Jawaban: 5'], answer: '5' },
        { q: 'Pecahan 1/4 sama artinya dengan...', options: ['Satu bagian dari 2', 'Satu bagian dari 3', 'Satu bagian dari 4', 'Satu bagian dari 5'], correct: 2, steps: ['1/4 = 1 dari 4', 'Jawaban: Satu bagian dari 4'], answer: 'Satu bagian dari 4' },
        { q: '2/3 dari 9 adalah...', options: ['3', '5', '6', '8'], correct: 2, steps: ['9÷3=3, 3×2=6', 'Jawaban: 6'], answer: '6' },
        { q: '1/4 dari 20 adalah...', options: ['3', '4', '5', '6'], correct: 2, steps: ['20÷4=5', 'Jawaban: 5'], answer: '5' },
        { q: 'Pecahan yang nilainya sama dengan 2/4 adalah...', options: ['1/2', '1/3', '1/4', '2/3'], correct: 0, steps: ['2/4 = 1/2', 'Jawaban: 1/2'], answer: '1/2' },
        { q: 'Pizza dibagi 4, dimakan 1, sisa?', options: ['1/4', '2/4', '3/4', '4/4'], correct: 2, steps: ['4/4 - 1/4 = 3/4', 'Jawaban: 3/4'], answer: '3/4' },
        { q: '3/5 artinya...', options: ['3 bagian dari 5', '5 bagian dari 3', '3 + 5', '5 - 3'], correct: 0, steps: ['3/5 = 3 dari 5', 'Jawaban: 3 bagian dari 5'], answer: '3 bagian dari 5' },
        { q: '1/3 dari 12 adalah...', options: ['2', '3', '4', '5'], correct: 2, steps: ['12÷3=4', 'Jawaban: 4'], answer: '4' },
        { q: 'Pecahan yang nilainya lebih besar: 2/5 atau 3/5?', options: ['2/5', '3/5', 'Sama besar', 'Tidak bisa'], correct: 1, steps: ['3 > 2 → 3/5 > 2/5', 'Jawaban: 3/5'], answer: '3/5' },
        { q: '4/8 = ...', options: ['1/2', '1/4', '1/3', '2/3'], correct: 0, steps: ['4/8 = 1/2', 'Jawaban: 1/2'], answer: '1/2' }
    ],
    
    // SD KELAS 3 - PECAHAN
    'pecahan': [
        { q: '1/2 dari 10 adalah...', options: ['3', '4', '5', '6'], correct: 2, steps: ['10÷2=5', 'Jawaban: 5'], answer: '5' },
        { q: 'Mana yang lebih besar? 3/4 atau 1/4?', options: ['3/4', '1/4', 'Sama besar', 'Tidak bisa'], correct: 0, steps: ['3 > 1 → 3/4 > 1/4', 'Jawaban: 3/4'], answer: '3/4' },
        { q: 'Pecahan senilai dari 1/2 adalah...', options: ['1/3', '2/4', '2/3', '3/4'], correct: 1, steps: ['1/2 × 2/2 = 2/4', 'Jawaban: 2/4'], answer: '2/4' },
        { q: '2/3 dari 9 adalah...', options: ['3', '5', '6', '8'], correct: 2, steps: ['9÷3=3, 3×2=6', 'Jawaban: 6'], answer: '6' },
        { q: '1/4 dari 20 adalah...', options: ['3', '4', '5', '6'], correct: 2, steps: ['20÷4=5', 'Jawaban: 5'], answer: '5' },
        { q: '3/6 sama dengan...', options: ['1/6', '1/3', '1/2', '2/3'], correct: 2, steps: ['3/6 = 1/2', 'Jawaban: 1/2'], answer: '1/2' },
        { q: '4/8 + 2/8 = ?', options: ['6/8', '6/16', '8/8', '1/8'], correct: 0, steps: ['4+2=6', 'Jawaban: 6/8'], answer: '6/8' },
        { q: '5/6 - 2/6 = ?', options: ['7/6', '3/6', '3/12', '1/6'], correct: 1, steps: ['5-2=3', 'Jawaban: 3/6'], answer: '3/6' },
        { q: 'Pizza dibagi 4, dimakan 2, sisa?', options: ['1/4', '1/2', '3/4', '2/4'], correct: 3, steps: ['4/4-2/4=2/4', 'Jawaban: 2/4'], answer: '2/4' },
        { q: '2/5 + 1/5 = ?', options: ['1/5', '2/5', '3/5', '4/5'], correct: 2, steps: ['2+1=3', 'Jawaban: 3/5'], answer: '3/5' }
    ],
    
    // SD KELAS 3 - KELILING
    'keliling': [
        { q: 'Keliling persegi sisi 5 cm adalah...', options: ['15 cm', '20 cm', '25 cm', '30 cm'], correct: 1, steps: ['K=4×5=20', 'Jawaban: 20 cm'], answer: '20 cm' },
        { q: 'Keliling persegi panjang p=8, l=3 adalah...', options: ['18 cm', '20 cm', '22 cm', '24 cm'], correct: 2, steps: ['K=2×(8+3)=22', 'Jawaban: 22 cm'], answer: '22 cm' },
        { q: 'Sisi persegi dengan K=24 cm adalah...', options: ['4 cm', '5 cm', '6 cm', '7 cm'], correct: 2, steps: ['s=24/4=6', 'Jawaban: 6 cm'], answer: '6 cm' },
        { q: 'Keliling persegi panjang p=10, l=6 adalah...', options: ['28 cm', '30 cm', '32 cm', '34 cm'], correct: 2, steps: ['K=2×(10+6)=32', 'Jawaban: 32 cm'], answer: '32 cm' },
        { q: 'Persegi dengan K=36 cm memiliki sisi...', options: ['7 cm', '8 cm', '9 cm', '10 cm'], correct: 2, steps: ['s=36/4=9', 'Jawaban: 9 cm'], answer: '9 cm' },
        { q: 'Keliling persegi panjang p=12, l=7 adalah...', options: ['34 cm', '36 cm', '38 cm', '40 cm'], correct: 2, steps: ['K=2×(12+7)=38', 'Jawaban: 38 cm'], answer: '38 cm' },
        { q: 'Sisi persegi K=60 cm adalah...', options: ['12 cm', '13 cm', '14 cm', '15 cm'], correct: 3, steps: ['s=60/4=15', 'Jawaban: 15 cm'], answer: '15 cm' },
        { q: 'Keliling persegi panjang p=15, l=8 adalah...', options: ['42 cm', '44 cm', '46 cm', '48 cm'], correct: 2, steps: ['K=2×(15+8)=46', 'Jawaban: 46 cm'], answer: '46 cm' },
        { q: 'Persegi K=44 cm, sisinya...', options: ['9 cm', '10 cm', '11 cm', '12 cm'], correct: 2, steps: ['s=44/4=11', 'Jawaban: 11 cm'], answer: '11 cm' },
        { q: 'Keliling persegi panjang p=20, l=5 adalah...', options: ['48 cm', '50 cm', '52 cm', '54 cm'], correct: 1, steps: ['K=2×(20+5)=50', 'Jawaban: 50 cm'], answer: '50 cm' }
    ],
    
    // SD KELAS 4 - FPB & KPK
    'fpb': [
        { q: 'Faktor dari 12 adalah...', options: ['1,2,3,4,6,12', '1,2,4,6,12', '2,3,4,6,12', '1,3,4,6,12'], correct: 0, steps: ['Faktor 12: 1,2,3,4,6,12', 'Jawaban: 1,2,3,4,6,12'], answer: '1,2,3,4,6,12' },
        { q: 'FPB dari 12 dan 18 adalah...', options: ['3', '4', '6', '12'], correct: 2, steps: ['FPB 12 & 18 = 6', 'Jawaban: 6'], answer: '6' },
        { q: 'KPK dari 4 dan 6 adalah...', options: ['8', '10', '12', '16'], correct: 2, steps: ['KPK 4 & 6 = 12', 'Jawaban: 12'], answer: '12' },
        { q: 'FPB dari 8 dan 12 adalah...', options: ['2', '4', '6', '8'], correct: 1, steps: ['FPB 8 & 12 = 4', 'Jawaban: 4'], answer: '4' },
        { q: 'KPK dari 3 dan 5 adalah...', options: ['8', '10', '15', '20'], correct: 2, steps: ['KPK 3 & 5 = 15', 'Jawaban: 15'], answer: '15' },
        { q: 'FPB dari 20 dan 30 adalah...', options: ['5', '10', '15', '20'], correct: 1, steps: ['FPB 20 & 30 = 10', 'Jawaban: 10'], answer: '10' },
        { q: 'KPK dari 6 dan 8 adalah...', options: ['12', '16', '24', '32'], correct: 2, steps: ['KPK 6 & 8 = 24', 'Jawaban: 24'], answer: '24' },
        { q: 'FPB dari 16 dan 24 adalah...', options: ['4', '6', '8', '16'], correct: 2, steps: ['FPB 16 & 24 = 8', 'Jawaban: 8'], answer: '8' },
        { q: 'KPK dari 9 dan 12 adalah...', options: ['24', '27', '36', '48'], correct: 2, steps: ['KPK 9 & 12 = 36', 'Jawaban: 36'], answer: '36' },
        { q: 'FPB dari 15 dan 20 adalah...', options: ['3', '4', '5', '10'], correct: 2, steps: ['FPB 15 & 20 = 5', 'Jawaban: 5'], answer: '5' }
    ],
    
    // SD KELAS 4 - OPERASI PECAHAN
    'operasi-pecahan': [
        { q: '1/4 + 2/4 = ?', options: ['1/4', '2/4', '3/4', '4/4'], correct: 2, steps: ['1+2=3', 'Jawaban: 3/4'], answer: '3/4' },
        { q: '3/5 - 1/5 = ?', options: ['1/5', '2/5', '3/5', '4/5'], correct: 1, steps: ['3-1=2', 'Jawaban: 2/5'], answer: '2/5' },
        { q: '2/3 × 3/4 = ?', options: ['1/3', '1/2', '2/3', '3/4'], correct: 1, steps: ['2×3=6, 3×4=12, 6/12=1/2', 'Jawaban: 1/2'], answer: '1/2' },
        { q: '2/3 ÷ 4/5 = ?', options: ['5/6', '6/5', '8/15', '15/8'], correct: 0, steps: ['2/3 × 5/4 = 10/12 = 5/6', 'Jawaban: 5/6'], answer: '5/6' },
        { q: '3/4 + 1/4 = ?', options: ['1/4', '2/4', '3/4', '1'], correct: 3, steps: ['3+1=4, 4/4=1', 'Jawaban: 1'], answer: '1' },
        { q: '5/6 - 1/6 = ?', options: ['2/3', '3/4', '4/5', '5/6'], correct: 0, steps: ['5-1=4, 4/6=2/3', 'Jawaban: 2/3'], answer: '2/3' },
        { q: '1/2 × 2/3 = ?', options: ['1/3', '2/6', '3/6', '4/6'], correct: 0, steps: ['1×2=2, 2×3=6, 2/6=1/3', 'Jawaban: 1/3'], answer: '1/3' },
        { q: '3/4 ÷ 1/2 = ?', options: ['1/2', '3/8', '3/2', '4/3'], correct: 2, steps: ['3/4 × 2/1 = 6/4 = 3/2', 'Jawaban: 3/2'], answer: '3/2' },
        { q: '2/5 + 3/5 = ?', options: ['1/5', '2/5', '3/5', '1'], correct: 3, steps: ['2+3=5, 5/5=1', 'Jawaban: 1'], answer: '1' },
        { q: '4/7 - 2/7 = ?', options: ['1/7', '2/7', '3/7', '4/7'], correct: 1, steps: ['4-2=2', 'Jawaban: 2/7'], answer: '2/7' }
    ],
    
    // SD KELAS 5 - VOLUME
    'volume': [
        { q: 'Volume kubus sisi 3 cm adalah...', options: ['9 cm³', '18 cm³', '27 cm³', '30 cm³'], correct: 2, steps: ['V=3³=27', 'Jawaban: 27 cm³'], answer: '27 cm³' },
        { q: 'Volume balok p=4,l=3,t=2 adalah...', options: ['20 cm³', '24 cm³', '28 cm³', '32 cm³'], correct: 1, steps: ['V=4×3×2=24', 'Jawaban: 24 cm³'], answer: '24 cm³' },
        { q: 'Kubus sisi 5 cm volumenya...', options: ['100 cm³', '125 cm³', '150 cm³', '175 cm³'], correct: 1, steps: ['V=5³=125', 'Jawaban: 125 cm³'], answer: '125 cm³' },
        { q: 'Balok 6×2×3 volumenya...', options: ['30 cm³', '32 cm³', '36 cm³', '40 cm³'], correct: 2, steps: ['V=6×2×3=36', 'Jawaban: 36 cm³'], answer: '36 cm³' },
        { q: 'Volume kubus sisi 4 cm adalah...', options: ['16 cm³', '32 cm³', '48 cm³', '64 cm³'], correct: 3, steps: ['V=4³=64', 'Jawaban: 64 cm³'], answer: '64 cm³' },
        { q: 'Balok 5×4×3 volumenya...', options: ['40 cm³', '50 cm³', '60 cm³', '70 cm³'], correct: 2, steps: ['V=5×4×3=60', 'Jawaban: 60 cm³'], answer: '60 cm³' },
        { q: 'Kubus volume 125 cm³ memiliki sisi...', options: ['3 cm', '4 cm', '5 cm', '6 cm'], correct: 2, steps: ['∛125=5', 'Jawaban: 5 cm'], answer: '5 cm' },
        { q: 'Balok volume 60 cm³, p=5, l=3, tinggi?', options: ['2 cm', '3 cm', '4 cm', '5 cm'], correct: 2, steps: ['60÷(5×3)=4', 'Jawaban: 4 cm'], answer: '4 cm' },
        { q: 'Volume kubus sisi 7 cm adalah...', options: ['343 cm³', '349 cm³', '353 cm³', '357 cm³'], correct: 0, steps: ['V=7³=343', 'Jawaban: 343 cm³'], answer: '343 cm³' },
        { q: 'Balok 8×5×2 volumenya...', options: ['70 cm³', '80 cm³', '90 cm³', '100 cm³'], correct: 1, steps: ['V=8×5×2=80', 'Jawaban: 80 cm³'], answer: '80 cm³' }
    ],
    
    // SD KELAS 5 - PECAHAN DESIMAL
    'pecahan-desimal': [
        { q: '1/2 = ...%', options: ['25%', '40%', '50%', '75%'], correct: 2, steps: ['1/2×100=50%', 'Jawaban: 50%'], answer: '50%' },
        { q: '0,25 = ...%', options: ['15%', '20%', '25%', '30%'], correct: 2, steps: ['0,25×100=25%', 'Jawaban: 25%'], answer: '25%' },
        { q: '75% = ...', options: ['0,5', '0,75', '1,25', '1,5'], correct: 1, steps: ['75/100=0,75', 'Jawaban: 0,75'], answer: '0,75' },
        { q: '3/4 = ...', options: ['0,25', '0,5', '0,75', '1'], correct: 2, steps: ['3/4=0,75', 'Jawaban: 0,75'], answer: '0,75' },
        { q: '0,5 = ...%', options: ['25%', '40%', '50%', '60%'], correct: 2, steps: ['0,5×100=50%', 'Jawaban: 50%'], answer: '50%' },
        { q: '1/4 = ...', options: ['0,15', '0,2', '0,25', '0,3'], correct: 2, steps: ['1/4=0,25', 'Jawaban: 0,25'], answer: '0,25' },
        { q: '20% = ...', options: ['0,1', '0,2', '0,3', '0,4'], correct: 1, steps: ['20/100=0,2', 'Jawaban: 0,2'], answer: '0,2' },
        { q: '3/5 = ...%', options: ['30%', '40%', '50%', '60%'], correct: 3, steps: ['3/5×100=60%', 'Jawaban: 60%'], answer: '60%' },
        { q: '0,125 = ...%', options: ['10%', '12,5%', '15%', '20%'], correct: 1, steps: ['0,125×100=12,5%', 'Jawaban: 12,5%'], answer: '12,5%' },
        { q: '40% = ... pecahan', options: ['1/2', '2/3', '2/5', '3/4'], correct: 2, steps: ['40/100=4/10=2/5', 'Jawaban: 2/5'], answer: '2/5' }
    ],
    
    // SD KELAS 6 - SKALA
    'skala': [
        { q: 'Skala 1:100.000 artinya...', options: ['1 cm = 100.000 cm', '1 cm = 100.000 km', '1 km = 100.000 cm', '1 cm = 100.000 m'], correct: 0, steps: ['1 cm di peta = 100.000 cm sebenarnya', 'Jawaban: 1 cm = 100.000 cm'], answer: '1 cm = 100.000 cm' },
        { q: 'Jarak sebenarnya 10 km, skala 1:500.000, jarak peta...', options: ['1 cm', '2 cm', '3 cm', '4 cm'], correct: 1, steps: ['10 km=1.000.000 cm', '1.000.000/500.000=2 cm', 'Jawaban: 2 cm'], answer: '2 cm' },
        { q: 'Jarak peta 5 cm, skala 1:200.000, jarak sebenarnya...', options: ['5 km', '10 km', '15 km', '20 km'], correct: 1, steps: ['5×200.000=1.000.000 cm=10 km', 'Jawaban: 10 km'], answer: '10 km' },
        { q: 'Jarak sebenarnya 50 km, skala 1:1.000.000, jarak peta...', options: ['3 cm', '4 cm', '5 cm', '6 cm'], correct: 2, steps: ['50 km=5.000.000 cm', '5.000.000/1.000.000=5 cm', 'Jawaban: 5 cm'], answer: '5 cm' },
        { q: 'Jarak peta 4 cm, skala 1:250.000, jarak sebenarnya...', options: ['5 km', '8 km', '10 km', '12 km'], correct: 2, steps: ['4×250.000=1.000.000 cm=10 km', 'Jawaban: 10 km'], answer: '10 km' },
        { q: 'Jarak sebenarnya 15 km, skala 1:300.000, jarak peta...', options: ['3 cm', '4 cm', '5 cm', '6 cm'], correct: 2, steps: ['15 km=1.500.000 cm', '1.500.000/300.000=5 cm', 'Jawaban: 5 cm'], answer: '5 cm' },
        { q: 'Jarak peta 3 cm, skala 1:600.000, jarak sebenarnya...', options: ['15 km', '18 km', '20 km', '25 km'], correct: 1, steps: ['3×600.000=1.800.000 cm=18 km', 'Jawaban: 18 km'], answer: '18 km' },
        { q: 'Skala 1:50.000, jarak sebenarnya 7,5 km, jarak peta...', options: ['12 cm', '13 cm', '14 cm', '15 cm'], correct: 3, steps: ['7,5 km=750.000 cm', '750.000/50.000=15 cm', 'Jawaban: 15 cm'], answer: '15 cm' },
        { q: 'Jarak sebenarnya 12 km, jarak peta 6 cm, skala...', options: ['1:100.000', '1:150.000', '1:200.000', '1:250.000'], correct: 2, steps: ['12 km=1.200.000 cm', '1.200.000/6=200.000', 'Jawaban: 1:200.000'], answer: '1:200.000' },
        { q: 'Skala 1:400.000, jarak peta 8 cm, jarak sebenarnya...', options: ['28 km', '30 km', '32 km', '35 km'], correct: 2, steps: ['8×400.000=3.200.000 cm=32 km', 'Jawaban: 32 km'], answer: '32 km' }
    ],
    
    // SD KELAS 6 - LINGKARAN
    'lingkaran': [
        { q: 'Rumus keliling lingkaran adalah...', options: ['2πr', 'πr²', 'πd', 'πr²h'], correct: 0, steps: ['Keliling = 2πr', 'Jawaban: 2πr'], answer: '2πr' },
        { q: 'Rumus luas lingkaran adalah...', options: ['2πr', 'πr²', 'πd', 'πr²h'], correct: 1, steps: ['Luas = πr²', 'Jawaban: πr²'], answer: 'πr²' },
        { q: 'Keliling lingkaran r=7 cm adalah...', options: ['40 cm', '42 cm', '44 cm', '46 cm'], correct: 2, steps: ['K=2×22/7×7=44 cm', 'Jawaban: 44 cm'], answer: '44 cm' },
        { q: 'Luas lingkaran r=7 cm adalah...', options: ['147 cm²', '154 cm²', '161 cm²', '168 cm²'], correct: 1, steps: ['L=22/7×7²=154 cm²', 'Jawaban: 154 cm²'], answer: '154 cm²' },
        { q: 'Keliling lingkaran r=10 cm adalah...', options: ['60,4 cm', '62,8 cm', '65,2 cm', '67,6 cm'], correct: 1, steps: ['K=2×3,14×10=62,8 cm', 'Jawaban: 62,8 cm'], answer: '62,8 cm' },
        { q: 'Luas lingkaran r=10 cm adalah...', options: ['314 cm²', '318 cm²', '322 cm²', '326 cm²'], correct: 0, steps: ['L=3,14×100=314 cm²', 'Jawaban: 314 cm²'], answer: '314 cm²' },
        { q: 'Diameter lingkaran r=7 adalah...', options: ['7 cm', '10 cm', '14 cm', '21 cm'], correct: 2, steps: ['d=2r=14 cm', 'Jawaban: 14 cm'], answer: '14 cm' },
        { q: 'Keliling lingkaran d=14 cm adalah...', options: ['40 cm', '42 cm', '44 cm', '46 cm'], correct: 2, steps: ['K=π×d=22/7×14=44 cm', 'Jawaban: 44 cm'], answer: '44 cm' },
        { q: 'Jari-jari lingkaran K=62,8 cm adalah...', options: ['8 cm', '9 cm', '10 cm', '11 cm'], correct: 2, steps: ['r=62,8/6,28=10 cm', 'Jawaban: 10 cm'], answer: '10 cm' },
        { q: 'Luas lingkaran d=14 cm adalah...', options: ['147 cm²', '154 cm²', '161 cm²', '168 cm²'], correct: 1, steps: ['r=7, L=154 cm²', 'Jawaban: 154 cm²'], answer: '154 cm²' }
    ],
    
    // SMP KELAS 7 - ALJABAR
    'aljabar': [
        { q: 'Bentuk aljabar 3x + 5, angka 3 disebut...', options: ['Variabel', 'Koefisien', 'Konstanta', 'Suku'], correct: 1, steps: ['Angka di depan variabel = koefisien', 'Jawaban: Koefisien'], answer: 'Koefisien' },
        { q: '2x + 4 = 10, nilai x adalah...', options: ['2', '3', '4', '5'], correct: 1, steps: ['2x=6, x=3', 'Jawaban: 3'], answer: '3' },
        { q: '5x - 3 = 12, nilai x adalah...', options: ['2', '3', '4', '5'], correct: 1, steps: ['5x=15, x=3', 'Jawaban: 3'], answer: '3' },
        { q: '3x + 2x = ...', options: ['5x', '5x²', '6x', 'x'], correct: 0, steps: ['(3+2)x=5x', 'Jawaban: 5x'], answer: '5x' },
        { q: '4x + 6 = 18, nilai x adalah...', options: ['2', '3', '4', '5'], correct: 1, steps: ['4x=12, x=3', 'Jawaban: 3'], answer: '3' },
        { q: '7y + 3y - 2y = ...', options: ['10y', '8y', '6y', '12y'], correct: 1, steps: ['(7+3-2)y=8y', 'Jawaban: 8y'], answer: '8y' },
        { q: '2a + 3b - a + 2b = ...', options: ['a + 5b', '3a + b', 'a + b', '3a + 5b'], correct: 0, steps: ['2a-a=a, 3b+2b=5b', 'Jawaban: a+5b'], answer: 'a+5b' },
        { q: '3x - 5 = 10, nilai x adalah...', options: ['3', '4', '5', '6'], correct: 2, steps: ['3x=15, x=5', 'Jawaban: 5'], answer: '5' },
        { q: '6x + 2x - 3x = ...', options: ['4x', '5x', '6x', '7x'], correct: 1, steps: ['(6+2-3)x=5x', 'Jawaban: 5x'], answer: '5x' },
        { q: 'Bentuk aljabar 3x + 5, angka 5 disebut...', options: ['Variabel', 'Koefisien', 'Konstanta', 'Suku'], correct: 2, steps: ['Angka tanpa variabel = konstanta', 'Jawaban: Konstanta'], answer: 'Konstanta' }
    ],
    
    // SMP KELAS 8 - PYTHAGORAS
    'pythagoras': [
        { q: 'Rumus Pythagoras yang benar adalah...', options: ['a + b = c', 'a² + b² = c²', 'a × b = c', 'a² - b² = c²'], correct: 1, steps: ['a² + b² = c²', 'Jawaban: a² + b² = c²'], answer: 'a² + b² = c²' },
        { q: 'Sisi terpanjang pada segitiga siku-siku disebut...', options: ['Sisi alas', 'Sisi tegak', 'Sisi miring', 'Sisi pendek'], correct: 2, steps: ['Sisi terpanjang = sisi miring', 'Jawaban: Sisi miring'], answer: 'Sisi miring' },
        { q: 'Segitiga dengan sisi 3 dan 4, sisi miringnya...', options: ['5 cm', '6 cm', '7 cm', '8 cm'], correct: 0, steps: ['c²=9+16=25, c=5', 'Jawaban: 5 cm'], answer: '5 cm' },
        { q: 'Sisi siku-siku 6 dan 8, sisi miringnya...', options: ['9 cm', '10 cm', '11 cm', '12 cm'], correct: 1, steps: ['c²=36+64=100, c=10', 'Jawaban: 10 cm'], answer: '10 cm' },
        { q: 'Jika a=5 dan b=12, maka c=...', options: ['10', '11', '12', '13'], correct: 3, steps: ['c²=25+144=169, c=13', 'Jawaban: 13'], answer: '13' },
        { q: 'Sisi miring 13, sisi tegak 5, sisi alasnya...', options: ['10 cm', '11 cm', '12 cm', '13 cm'], correct: 2, steps: ['b²=169-25=144, b=12', 'Jawaban: 12 cm'], answer: '12 cm' },
        { q: 'Tripel Pythagoras yang benar adalah...', options: ['3,4,6', '5,12,13', '7,24,26', '8,15,16'], correct: 1, steps: ['5²+12²=13²', 'Jawaban: 5,12,13'], answer: '5,12,13' },
        { q: 'Sisi miring 17, sisi alas 8, sisi tegaknya...', options: ['13 cm', '14 cm', '15 cm', '16 cm'], correct: 2, steps: ['a²=289-64=225, a=15', 'Jawaban: 15 cm'], answer: '15 cm' },
        { q: 'Tripel Pythagoras 8, 15, ...', options: ['16', '17', '18', '19'], correct: 1, steps: ['64+225=289=17²', 'Jawaban: 17'], answer: '17' },
        { q: 'Segitiga 9, 12, 15 adalah segitiga...', options: ['Siku-siku', 'Sama sisi', 'Sama kaki', 'Tumpul'], correct: 0, steps: ['81+144=225=15²', 'Jawaban: Siku-siku'], answer: 'Siku-siku' }
    ],
    
    // SMP KELAS 8 - GARIS LURUS
    'garis': [
        { q: 'Bentuk umum persamaan garis lurus adalah...', options: ['y = mx + c', 'y = mx² + c', 'y = ax + b', 'x = my + c'], correct: 0, steps: ['y = mx + c', 'Jawaban: y = mx + c'], answer: 'y = mx + c' },
        { q: 'Pada y = 2x + 3, gradiennya adalah...', options: ['1', '2', '3', '4'], correct: 1, steps: ['m = 2', 'Jawaban: 2'], answer: '2' },
        { q: 'Pada y = 2x + 3, titik potong sumbu y adalah...', options: ['(0,0)', '(0,2)', '(0,3)', '(0,4)'], correct: 2, steps: ['c = 3', 'Jawaban: (0,3)'], answer: '(0,3)' },
        { q: 'Garis y = 3x - 2 memiliki gradien...', options: ['1', '2', '3', '4'], correct: 2, steps: ['m = 3', 'Jawaban: 3'], answer: '3' },
        { q: 'Gradien garis y = -2x + 5 adalah...', options: ['-2', '2', '5', '-5'], correct: 0, steps: ['m = -2', 'Jawaban: -2'], answer: '-2' },
        { q: 'Titik potong y dari y = -x + 4 adalah...', options: ['(0,4)', '(0,-4)', '(4,0)', '(-4,0)'], correct: 0, steps: ['c = 4', 'Jawaban: (0,4)'], answer: '(0,4)' },
        { q: 'Garis gradien 3 melalui (0,2) adalah...', options: ['y = 3x + 2', 'y = 2x + 3', 'y = 3x - 2', 'y = 2x - 3'], correct: 0, steps: ['y=3x+2', 'Jawaban: y=3x+2'], answer: 'y=3x+2' },
        { q: 'Gradien melalui (1,2) dan (2,4) adalah...', options: ['1', '2', '3', '4'], correct: 1, steps: ['m=(4-2)/(2-1)=2', 'Jawaban: 2'], answer: '2' },
        { q: 'Garis y = 4x - 1 memiliki gradien...', options: ['1', '2', '3', '4'], correct: 3, steps: ['m=4', 'Jawaban: 4'], answer: '4' },
        { q: 'Garis gradien -1 melalui (0,5) adalah...', options: ['y = x + 5', 'y = -x + 5', 'y = x - 5', 'y = -x - 5'], correct: 1, steps: ['y=-x+5', 'Jawaban: y=-x+5'], answer: 'y=-x+5' }
    ],
    
    // SMP KELAS 9 - PANGKAT
    'pangkat': [
        { q: '2³ × 2² = ...', options: ['16', '32', '64', '128'], correct: 1, steps: ['2^(3+2)=2^5=32', 'Jawaban: 32'], answer: '32' },
        { q: '3⁵ ÷ 3² = ...', options: ['9', '27', '81', '243'], correct: 1, steps: ['3^(5-2)=3^3=27', 'Jawaban: 27'], answer: '27' },
        { q: '(2³)² = ...', options: ['16', '32', '64', '128'], correct: 2, steps: ['2^(3×2)=2^6=64', 'Jawaban: 64'], answer: '64' },
        { q: '4⁰ = ...', options: ['0', '1', '4', '16'], correct: 1, steps: ['a⁰=1', 'Jawaban: 1'], answer: '1' },
        { q: '5² × 5³ = ...', options: ['125', '625', '3125', '15625'], correct: 2, steps: ['5^5=3125', 'Jawaban: 3125'], answer: '3125' },
        { q: '2⁻³ = ...', options: ['-8', '-6', '1/8', '1/6'], correct: 2, steps: ['1/2³=1/8', 'Jawaban: 1/8'], answer: '1/8' },
        { q: '√64 = ...', options: ['6', '7', '8', '9'], correct: 2, steps: ['8²=64', 'Jawaban: 8'], answer: '8' },
        { q: '√144 = ...', options: ['10', '11', '12', '13'], correct: 2, steps: ['12²=144', 'Jawaban: 12'], answer: '12' },
        { q: '(3²)³ = ...', options: ['27', '81', '243', '729'], correct: 3, steps: ['3^6=729', 'Jawaban: 729'], answer: '729' },
        { q: '√(25×4) = ...', options: ['5', '8', '10', '12'], correct: 2, steps: ['√100=10', 'Jawaban: 10'], answer: '10' }
    ],
    
    // SMP KELAS 9 - KUADRAT
    'kuadrat': [
        { q: 'Bentuk umum persamaan kuadrat adalah...', options: ['ax + b = 0', 'ax² + bx + c = 0', 'ax² + bx = 0', 'a²x + bx = 0'], correct: 1, steps: ['Pangkat tertinggi 2', 'Jawaban: ax² + bx + c = 0'], answer: 'ax² + bx + c = 0' },
        { q: 'Akar dari x² - 5x + 6 = 0 adalah...', options: ['2 dan 3', '-2 dan -3', '2 dan -3', '-2 dan 3'], correct: 0, steps: ['(x-2)(x-3)=0', 'Jawaban: 2 dan 3'], answer: '2 dan 3' },
        { q: 'Diskriminan x² - 4x + 4 = 0 adalah...', options: ['0', '1', '2', '4'], correct: 0, steps: ['D=16-16=0', 'Jawaban: 0'], answer: '0' },
        { q: 'Akar dari x² + 2x - 8 = 0 adalah...', options: ['2 dan 4', '-2 dan 4', '2 dan -4', '-2 dan -4'], correct: 2, steps: ['(x+4)(x-2)=0', 'Jawaban: 2 dan -4'], answer: '2 dan -4' },
        { q: 'Rumus ABC adalah...', options: ['x=(-b±√(b²-4ac))/2a', 'x=(b±√(b²-4ac))/2a', 'x=(-b±√(b²+4ac))/2a', 'x=(-b±√(4ac-b²))/2a'], correct: 0, steps: ['Rumus ABC', 'Jawaban: x=(-b±√(b²-4ac))/2a'], answer: 'x=(-b±√(b²-4ac))/2a' },
        { q: 'Jika D > 0, persamaan memiliki...', options: ['2 akar real berbeda', '2 akar real sama', 'Akar imajiner', 'Tidak memiliki akar'], correct: 0, steps: ['D>0 = 2 akar berbeda', 'Jawaban: 2 akar real berbeda'], answer: '2 akar real berbeda' },
        { q: 'Akar dari 2x² - 8x + 6 = 0 adalah...', options: ['1 dan 3', '2 dan 4', '1 dan 2', '2 dan 3'], correct: 0, steps: ['x²-4x+3=0', '(x-1)(x-3)=0', 'Jawaban: 1 dan 3'], answer: '1 dan 3' },
        { q: 'Jika D = 0, persamaan memiliki...', options: ['2 akar real berbeda', '2 akar real sama', 'Akar imajiner', 'Tidak memiliki akar'], correct: 1, steps: ['D=0 = akar kembar', 'Jawaban: 2 akar real sama'], answer: '2 akar real sama' },
        { q: 'Akar dari x² + 6x + 9 = 0 adalah...', options: ['3 dan 3', '-3 dan -3', '3 dan -3', '6 dan 3'], correct: 1, steps: ['(x+3)²=0', 'Jawaban: -3 dan -3'], answer: '-3 dan -3' },
        { q: 'Jumlah akar x² - 7x + 12 = 0 adalah...', options: ['5', '6', '7', '8'], correct: 2, steps: ['-b/a=7', 'Jawaban: 7'], answer: '7' }
    ],
    
    // SMP KELAS 9 - BANGUN RUANG
    'bangun-ruang': [
        { q: 'Rumus volume tabung adalah...', options: ['πr²t', 'πr²h', 'πr²t/3', '4/3πr³'], correct: 0, steps: ['V tabung = πr²t', 'Jawaban: πr²t'], answer: 'πr²t' },
        { q: 'Rumus volume kerucut adalah...', options: ['πr²t', 'πr²h', 'πr²t/3', '4/3πr³'], correct: 2, steps: ['V kerucut = 1/3 πr²t', 'Jawaban: πr²t/3'], answer: 'πr²t/3' },
        { q: 'Rumus volume bola adalah...', options: ['πr²t', 'πr²h', 'πr²t/3', '4/3πr³'], correct: 3, steps: ['V bola = 4/3 πr³', 'Jawaban: 4/3πr³'], answer: '4/3πr³' },
        { q: 'Volume tabung r=7, t=10 adalah...', options: ['1540 cm³', '1470 cm³', '1400 cm³', '1330 cm³'], correct: 0, steps: ['V=22/7×49×10=1540', 'Jawaban: 1540 cm³'], answer: '1540 cm³' },
        { q: 'Volume kerucut r=3, t=4 adalah...', options: ['12π cm³', '24π cm³', '36π cm³', '48π cm³'], correct: 0, steps: ['V=1/3×π×9×4=12π', 'Jawaban: 12π cm³'], answer: '12π cm³' },
        { q: 'Volume bola r=3 adalah...', options: ['24π cm³', '36π cm³', '48π cm³', '72π cm³'], correct: 1, steps: ['V=4/3×π×27=36π', 'Jawaban: 36π cm³'], answer: '36π cm³' },
        { q: 'Jari-jari tabung V=616 cm³, t=4 adalah...', options: ['5 cm', '6 cm', '7 cm', '8 cm'], correct: 2, steps: ['πr²×4=616', 'r=7', 'Jawaban: 7 cm'], answer: '7 cm' },
        { q: 'Volume kerucut r=6, t=9 adalah...', options: ['108π cm³', '216π cm³', '324π cm³', '432π cm³'], correct: 0, steps: ['V=1/3×π×36×9=108π', 'Jawaban: 108π cm³'], answer: '108π cm³' },
        { q: 'Volume bola r=6 adalah...', options: ['144π cm³', '216π cm³', '288π cm³', '432π cm³'], correct: 2, steps: ['V=4/3×π×216=288π', 'Jawaban: 288π cm³'], answer: '288π cm³' },
        { q: 'Tabung r=5, V=785 cm³, tinggi...', options: ['8 cm', '9 cm', '10 cm', '11 cm'], correct: 2, steps: ['π×25×t=785', 't=10', 'Jawaban: 10 cm'], answer: '10 cm' }
    ],
    
    // SMA KELAS 10 - EKSPONEN
    'eksponen': [
        { q: '2³ × 2² = ...', options: ['16', '32', '64', '128'], correct: 1, steps: ['2^5=32', 'Jawaban: 32'], answer: '32' },
        { q: '3⁵ ÷ 3² = ...', options: ['9', '27', '81', '243'], correct: 1, steps: ['3^3=27', 'Jawaban: 27'], answer: '27' },
        { q: '(2³)² = ...', options: ['16', '32', '64', '128'], correct: 2, steps: ['2^6=64', 'Jawaban: 64'], answer: '64' },
        { q: '4⁰ = ...', options: ['0', '1', '4', '16'], correct: 1, steps: ['a⁰=1', 'Jawaban: 1'], answer: '1' },
        { q: '5² × 5³ = ...', options: ['125', '625', '3125', '15625'], correct: 2, steps: ['5^5=3125', 'Jawaban: 3125'], answer: '3125' },
        { q: '2⁻³ = ...', options: ['-8', '-6', '1/8', '1/6'], correct: 2, steps: ['1/2³=1/8', 'Jawaban: 1/8'], answer: '1/8' },
        { q: '(aᵐ)ⁿ = ...', options: ['aᵐ⁺ⁿ', 'aᵐ⁻ⁿ', 'aᵐⁿ', 'aⁿᵐ'], correct: 2, steps: ['(aᵐ)ⁿ=a^(m×n)', 'Jawaban: aᵐⁿ'], answer: 'aᵐⁿ' },
        { q: '2⁴ × 2⁵ = ...', options: ['128', '256', '512', '1024'], correct: 2, steps: ['2^9=512', 'Jawaban: 512'], answer: '512' },
        { q: '3⁶ ÷ 3³ = ...', options: ['9', '27', '81', '243'], correct: 1, steps: ['3^3=27', 'Jawaban: 27'], answer: '27' },
        { q: 'a=2,b=3, a²×b²=...', options: ['16', '25', '36', '49'], correct: 2, steps: ['4×9=36', 'Jawaban: 36'], answer: '36' }
    ],
    
    // SMA KELAS 10 - LOGARITMA
    'logaritma': [
        { q: 'log₂(8) = ...', options: ['2', '3', '4', '5'], correct: 1, steps: ['2³=8', 'Jawaban: 3'], answer: '3' },
        { q: 'log₂(16) = ...', options: ['2', '3', '4', '5'], correct: 2, steps: ['2⁴=16', 'Jawaban: 4'], answer: '4' },
        { q: 'log₂(8×4) = ...', options: ['3', '4', '5', '6'], correct: 2, steps: ['3+2=5', 'Jawaban: 5'], answer: '5' },
        { q: 'log₂(8/4) = ...', options: ['1', '2', '3', '4'], correct: 0, steps: ['3-2=1', 'Jawaban: 1'], answer: '1' },
        { q: 'log₃(27) = ...', options: ['2', '3', '4', '5'], correct: 1, steps: ['3³=27', 'Jawaban: 3'], answer: '3' },
        { q: 'log₅(25) = ...', options: ['1', '2', '3', '4'], correct: 1, steps: ['5²=25', 'Jawaban: 2'], answer: '2' },
        { q: 'log₂(32) = ...', options: ['3', '4', '5', '6'], correct: 2, steps: ['2⁵=32', 'Jawaban: 5'], answer: '5' },
        { q: 'log₃(81) = ...', options: ['2', '3', '4', '5'], correct: 2, steps: ['3⁴=81', 'Jawaban: 4'], answer: '4' },
        { q: 'log₂(2) = ...', options: ['0', '1', '2', '3'], correct: 1, steps: ['2¹=2', 'Jawaban: 1'], answer: '1' },
        { q: 'log₂(1) = ...', options: ['0', '1', '2', '3'], correct: 0, steps: ['2⁰=1', 'Jawaban: 0'], answer: '0' }
    ],
    
    // SMA KELAS 10 - BARISAN
    'barisan': [
        { q: 'Rumus Un barisan aritmetika...', options: ['Un = a + (n-1)b', 'Un = a + nb', 'Un = ar^(n-1)', 'Un = a + b^n'], correct: 0, steps: ['Un = a+(n-1)b', 'Jawaban: Un = a+(n-1)b'], answer: 'Un = a+(n-1)b' },
        { q: 'U5 dari 2,5,8,11,...', options: ['12', '13', '14', '15'], correct: 2, steps: ['a=2,b=3', 'U5=2+4×3=14', 'Jawaban: 14'], answer: '14' },
        { q: 'Jumlah 5 suku pertama 2,5,8,11,14...', options: ['35', '40', '45', '50'], correct: 1, steps: ['2+5+8+11+14=40', 'Jawaban: 40'], answer: '40' },
        { q: 'U10 dari 3,6,9,12,...', options: ['27', '28', '29', '30'], correct: 3, steps: ['U10=3+9×3=30', 'Jawaban: 30'], answer: '30' },
        { q: '1+2+3+4+5 = ...', options: ['10', '12', '15', '18'], correct: 2, steps: ['1+2+3+4+5=15', 'Jawaban: 15'], answer: '15' },
        { q: 'U7 dari 5,9,13,17,...', options: ['25', '27', '29', '31'], correct: 2, steps: ['U7=5+6×4=29', 'Jawaban: 29'], answer: '29' },
        { q: '2+4+6+8+10 = ...', options: ['25', '30', '35', '40'], correct: 1, steps: ['2+4+6+8+10=30', 'Jawaban: 30'], answer: '30' },
        { q: 'U15 dari 7,10,13,16,...', options: ['44', '46', '48', '50'], correct: 2, steps: ['U15=7+14×3=49', 'Jawaban: 49'], answer: '49' },
        { q: 'Jumlah 4 suku pertama 3,7,11,15...', options: ['30', '32', '34', '36'], correct: 3, steps: ['3+7+11+15=36', 'Jawaban: 36'], answer: '36' },
        { q: 'Rumus deret aritmetika...', options: ['Sn = n/2(2a+(n-1)b)', 'Sn = n/2(a+Un)', 'Sn = n(a+Un)/2', 'Semua benar'], correct: 3, steps: ['Semua benar', 'Jawaban: Semua benar'], answer: 'Semua benar' }
    ],
    
    // SMA KELAS 11 - TURUNAN
    'turunan': [
        { q: 'Turunan f(x) = 3x² adalah...', options: ['6x', '3x', '6x²', '3x²'], correct: 0, steps: ['2×3x=6x', 'Jawaban: 6x'], answer: '6x' },
        { q: 'Turunan f(x) = 5x³ adalah...', options: ['15x²', '10x²', '15x³', '5x²'], correct: 0, steps: ['3×5x²=15x²', 'Jawaban: 15x²'], answer: '15x²' },
        { q: 'Turunan f(x) = 2x + 3 adalah...', options: ['2', '3', '2x', '3x'], correct: 0, steps: ['2x→2, 3→0', 'Jawaban: 2'], answer: '2' },
        { q: 'Turunan f(x) = 4x² - 3x + 2 adalah...', options: ['8x - 3', '8x + 3', '4x - 3', '8x² - 3'], correct: 0, steps: ['8x-3', 'Jawaban: 8x-3'], answer: '8x-3' },
        { q: 'Turunan f(x) = x⁴ adalah...', options: ['4x³', '3x⁴', '4x⁴', 'x³'], correct: 0, steps: ['4x³', 'Jawaban: 4x³'], answer: '4x³' },
        { q: 'Turunan f(x) = 2x⁵ adalah...', options: ['10x⁴', '5x⁴', '10x⁵', '2x⁴'], correct: 0, steps: ['10x⁴', 'Jawaban: 10x⁴'], answer: '10x⁴' },
        { q: 'Turunan f(x) = 7 adalah...', options: ['0', '7', '7x', '1'], correct: 0, steps: ['Turunan konstanta=0', 'Jawaban: 0'], answer: '0' },
        { q: 'Turunan f(x) = 6x² + 4x - 5...', options: ['12x + 4', '12x - 4', '6x + 4', '12x² + 4'], correct: 0, steps: ['12x+4', 'Jawaban: 12x+4'], answer: '12x+4' },
        { q: 'Turunan f(x) = 3x³ + 2x²...', options: ['9x² + 4x', '9x² + 2x', '3x² + 4x', '9x³ + 4x²'], correct: 0, steps: ['9x²+4x', 'Jawaban: 9x²+4x'], answer: '9x²+4x' },
        { q: 'Turunan f(x) = 8x adalah...', options: ['8', '8x', '4', '16x'], correct: 0, steps: ['8', 'Jawaban: 8'], answer: '8' }
    ],
    
    // SMA KELAS 11 - INTEGRAL
    'integral': [
        { q: '∫3x² dx = ...', options: ['x³ + C', '3x³ + C', 'x³/3 + C', '3x² + C'], correct: 0, steps: ['x³+C', 'Jawaban: x³+C'], answer: 'x³+C' },
        { q: '∫2x dx = ...', options: ['x² + C', '2x² + C', 'x²/2 + C', '2x + C'], correct: 0, steps: ['x²+C', 'Jawaban: x²+C'], answer: 'x²+C' },
        { q: '∫(2x + 3) dx = ...', options: ['x² + 3x + C', '2x² + 3x + C', 'x² + 3x² + C', '2x + 3 + C'], correct: 0, steps: ['x²+3x+C', 'Jawaban: x²+3x+C'], answer: 'x²+3x+C' },
        { q: '∫5 dx = ...', options: ['5x + C', '5 + C', '5x² + C', 'x + C'], correct: 0, steps: ['5x+C', 'Jawaban: 5x+C'], answer: '5x+C' },
        { q: '∫x⁴ dx = ...', options: ['x⁵/5 + C', 'x⁵ + C', 'x⁴/5 + C', '5x⁴ + C'], correct: 0, steps: ['x⁵/5+C', 'Jawaban: x⁵/5+C'], answer: 'x⁵/5+C' },
        { q: '∫(6x² - 4x) dx = ...', options: ['2x³ - 2x² + C', '6x³ - 4x² + C', '2x³ - 4x² + C', '6x³ - 2x² + C'], correct: 0, steps: ['2x³-2x²+C', 'Jawaban: 2x³-2x²+C'], answer: '2x³-2x²+C' },
        { q: '∫(2x + 5) dx = ...', options: ['x² + 5x + C', '2x² + 5x + C', 'x² + 5 + C', '2x² + 5 + C'], correct: 0, steps: ['x²+5x+C', 'Jawaban: x²+5x+C'], answer: 'x²+5x+C' },
        { q: '∫1/x² dx = ...', options: ['-1/x + C', '1/x + C', 'x² + C', '-x² + C'], correct: 0, steps: ['-1/x+C', 'Jawaban: -1/x+C'], answer: '-1/x+C' },
        { q: '∫√x dx = ...', options: ['2/3 x^(3/2) + C', '3/2 x^(3/2) + C', '2/3 x^(1/2) + C', '3/2 x^(1/2) + C'], correct: 0, steps: ['2/3 x^(3/2)+C', 'Jawaban: 2/3 x^(3/2)+C'], answer: '2/3 x^(3/2)+C' },
        { q: '∫(3x + 2)² dx = ...', options: ['3x³ + 6x² + 4x + C', '9x³ + 6x² + 4x + C', '3x³ + 6x² + 4x + C', '9x³ + 6x² + 4x + C'], correct: 0, steps: ['3x³+6x²+4x+C', 'Jawaban: 3x³+6x²+4x+C'], answer: '3x³+6x²+4x+C' }
    ],
    
    // SMA KELAS 11 - MATRIKS
    'matriks': [
        { q: 'Ordo matriks A = [1 2 3; 4 5 6]...', options: ['2×2', '2×3', '3×2', '3×3'], correct: 1, steps: ['2 baris, 3 kolom', 'Jawaban: 2×3'], answer: '2×3' },
        { q: 'Penjumlahan matriks...', options: ['Mengalikan elemen', 'Menjumlahkan elemen seletak', 'Mengurangi elemen', 'Membagi elemen'], correct: 1, steps: ['Jumlahkan elemen seletak', 'Jawaban: Menjumlahkan elemen seletak'], answer: 'Menjumlahkan elemen seletak' },
        { q: 'Matriks persegi...', options: ['Jumlah baris = jumlah kolom', 'Jumlah baris ≠ jumlah kolom', 'Hanya 1 baris', 'Hanya 1 kolom'], correct: 0, steps: ['m=n', 'Jawaban: Jumlah baris = jumlah kolom'], answer: 'Jumlah baris = jumlah kolom' },
        { q: 'Transpose A=[1 2;3 4]...', options: ['[1 3;2 4]', '[2 1;4 3]', '[1 2;3 4]', '[4 3;2 1]'], correct: 0, steps: ['Tukar baris dan kolom', 'Jawaban: [1 3;2 4]'], answer: '[1 3;2 4]' },
        { q: 'B=[1 2 3;4 5 6], ordo...', options: ['2×2', '2×3', '3×2', '3×3'], correct: 1, steps: ['2 baris, 3 kolom', 'Jawaban: 2×3'], answer: '2×3' },
        { q: 'Matriks identitas 2×2...', options: ['[1 0;0 1]', '[1 1;1 1]', '[0 1;1 0]', '[1 0;1 0]'], correct: 0, steps: ['Diagonal 1', 'Jawaban: [1 0;0 1]'], answer: '[1 0;0 1]' },
        { q: 'A=[2 3;4 5], a₂₁...', options: ['2', '3', '4', '5'], correct: 2, steps: ['Baris 2, kolom 1=4', 'Jawaban: 4'], answer: '4' },
        { q: 'B=[1 2 3;4 5 6], b₁₂...', options: ['1', '2', '3', '4'], correct: 1, steps: ['Baris 1, kolom 2=2', 'Jawaban: 2'], answer: '2' },
        { q: 'Jika A=[1 2;3 4], 2A=...', options: ['[2 4;6 8]', '[1 2;3 4]', '[2 4;3 4]', '[1 2;6 8]'], correct: 0, steps: ['Kalikan semua elemen dengan 2', 'Jawaban: [2 4;6 8]'], answer: '[2 4;6 8]' },
        { q: 'A=[1 2;3 4] dan B=[5 6;7 8], A+B=...', options: ['[6 8;10 12]', '[5 12;21 32]', '[6 8;10 12]', '[6 8;10 12]'], correct: 0, steps: ['Jumlahkan elemen seletak', 'Jawaban: [6 8;10 12]'], answer: '[6 8;10 12]' }
    ],
    
    // SMA KELAS 12 - LIMIT
    'limit': [
        { q: 'lim x→2 (x + 3) = ...', options: ['3', '4', '5', '6'], correct: 2, steps: ['2+3=5', 'Jawaban: 5'], answer: '5' },
        { q: 'lim x→3 (x² - 1) = ...', options: ['6', '7', '8', '9'], correct: 2, steps: ['9-1=8', 'Jawaban: 8'], answer: '8' },
        { q: 'lim x→0 (2x + 5) = ...', options: ['0', '2', '5', '7'], correct: 2, steps: ['0+5=5', 'Jawaban: 5'], answer: '5' },
        { q: 'lim x→1 (x² + 3x - 2) = ...', options: ['1', '2', '3', '4'], correct: 1, steps: ['1+3-2=2', 'Jawaban: 2'], answer: '2' },
        { q: 'lim x→4 (√x + 2) = ...', options: ['2', '3', '4', '5'], correct: 2, steps: ['√4+2=4', 'Jawaban: 4'], answer: '4' },
        { q: 'lim x→2 (x²-4)/(x-2) = ...', options: ['2', '3', '4', '5'], correct: 2, steps: ['(x-2)(x+2)/(x-2)=x+2=4', 'Jawaban: 4'], answer: '4' },
        { q: 'lim x→0 sin x / x = ...', options: ['0', '1', '2', '3'], correct: 1, steps: ['Limit trigonometri=1', 'Jawaban: 1'], answer: '1' },
        { q: 'lim x→∞ 1/x = ...', options: ['0', '1', '∞', 'Tidak ada'], correct: 0, steps: ['1/∞=0', 'Jawaban: 0'], answer: '0' },
        { q: 'lim x→0 (1-cos x)/x = ...', options: ['0', '1/2', '1', '2'], correct: 0, steps: ['→0', 'Jawaban: 0'], answer: '0' },
        { q: 'lim x→π sin x = ...', options: ['0', '1', '-1', 'π'], correct: 0, steps: ['sin π=0', 'Jawaban: 0'], answer: '0' }
    ],
    
    // SMA KELAS 12 - PELUANG
    'peluang': [
        { q: 'Peluang angka 3 pada dadu...', options: ['1/2', '1/3', '1/6', '1/4'], correct: 2, steps: ['P=1/6', 'Jawaban: 1/6'], answer: '1/6' },
        { q: 'Rumus peluang...', options: ['P(A)=n(A)/n(S)', 'P(A)=n(S)/n(A)', 'P(A)=n(A)×n(S)', 'P(A)=n(A)+n(S)'], correct: 0, steps: ['P(A)=n(A)/n(S)', 'Jawaban: P(A)=n(A)/n(S)'], answer: 'P(A)=n(A)/n(S)' },
        { q: 'Peluang gambar pada koin...', options: ['1/2', '1/3', '1/4', '1/6'], correct: 0, steps: ['P=1/2', 'Jawaban: 1/2'], answer: '1/2' },
        { q: 'Peluang 0 berarti...', options: ['Pasti terjadi', 'Tidak mungkin', 'Mungkin terjadi', 'Sering terjadi'], correct: 1, steps: ['Peluang 0 = tidak mungkin', 'Jawaban: Tidak mungkin'], answer: 'Tidak mungkin' },
        { q: 'Peluang 1 berarti...', options: ['Pasti terjadi', 'Tidak mungkin', 'Mungkin terjadi', 'Jarang terjadi'], correct: 0, steps: ['Peluang 1 = pasti', 'Jawaban: Pasti terjadi'], answer: 'Pasti terjadi' },
        { q: 'Peluang dadu genap...', options: ['1/6', '1/3', '1/2', '2/3'], correct: 2, steps: ['3/6=1/2', 'Jawaban: 1/2'], answer: '1/2' },
        { q: 'Peluang dadu >4...', options: ['1/6', '1/3', '1/2', '2/3'], correct: 1, steps: ['2/6=1/3', 'Jawaban: 1/3'], answer: '1/3' },
        { q: 'Peluang 2 gambar dari 2 koin...', options: ['1/2', '1/3', '1/4', '1/6'], correct: 2, steps: ['1/4', 'Jawaban: 1/4'], answer: '1/4' },
        { q: 'Peluang AS dari 52 kartu...', options: ['1/52', '1/26', '1/13', '1/4'], correct: 2, steps: ['4/52=1/13', 'Jawaban: 1/13'], answer: '1/13' },
        { q: 'Peluang dadu prima...', options: ['1/6', '1/3', '1/2', '2/3'], correct: 2, steps: ['3/6=1/2', 'Jawaban: 1/2'], answer: '1/2' }
    ],
    
    // SMA KELAS 12 - PERMUTASI
    'permutasi': [
        { q: 'Rumus permutasi...', options: ['P(n,r)=n!/(n-r)!', 'P(n,r)=n!/r!', 'P(n,r)=n!/r!(n-r)!', 'P(n,r)=n!'], correct: 0, steps: ['P(n,r)=n!/(n-r)!', 'Jawaban: P(n,r)=n!/(n-r)!'], answer: 'P(n,r)=n!/(n-r)!' },
        { q: 'Rumus kombinasi...', options: ['C(n,r)=n!/(n-r)!', 'C(n,r)=n!/r!', 'C(n,r)=n!/r!(n-r)!', 'C(n,r)=n!'], correct: 2, steps: ['C(n,r)=n!/r!(n-r)!', 'Jawaban: C(n,r)=n!/r!(n-r)!'], answer: 'C(n,r)=n!/r!(n-r)!' },
        { q: '3! = ...', options: ['3', '6', '9', '12'], correct: 1, steps: ['3×2×1=6', 'Jawaban: 6'], answer: '6' },
        { q: 'P(4,2) = ...', options: ['6', '8', '10', '12'], correct: 3, steps: ['24/2=12', 'Jawaban: 12'], answer: '12' },
        { q: 'C(4,2) = ...', options: ['4', '6', '8', '10'], correct: 1, steps: ['24/4=6', 'Jawaban: 6'], answer: '6' },
        { q: '4! = ...', options: ['12', '20', '24', '28'], correct: 2, steps: ['4×3×2×1=24', 'Jawaban: 24'], answer: '24' },
        { q: 'P(5,3) = ...', options: ['20', '30', '40', '60'], correct: 3, steps: ['120/2=60', 'Jawaban: 60'], answer: '60' },
        { q: 'C(5,3) = ...', options: ['5', '10', '15', '20'], correct: 1, steps: ['120/12=10', 'Jawaban: 10'], answer: '10' },
        { q: 'Susunan 2 huruf dari A,B,C...', options: ['3', '4', '5', '6'], correct: 3, steps: ['3!/(1)!=6', 'Jawaban: 6'], answer: '6' },
        { q: 'Cara memilih 2 huruf dari A,B,C...', options: ['3', '4', '5', '6'], correct: 0, steps: ['3!/[2!1!]=3', 'Jawaban: 3'], answer: '3' }
    ],
    
    // SMK - PERSENTASE
    'persentase': [
        { q: '20 dari 50 siswa suka math, %...', options: ['20%', '30%', '40%', '50%'], correct: 2, steps: ['20/50×100=40%', 'Jawaban: 40%'], answer: '40%' },
        { q: 'Rumus persentase...', options: ['bagian/keseluruhan×100%', 'bagian×keseluruhan', 'keseluruhan/bagian×100%', 'bagian+keseluruhan'], correct: 0, steps: ['bagian/keseluruhan×100%', 'Jawaban: bagian/keseluruhan×100%'], answer: 'bagian/keseluruhan×100%' },
        { q: '25% dari 200...', options: ['25', '50', '75', '100'], correct: 1, steps: ['25/100×200=50', 'Jawaban: 50'], answer: '50' },
        { q: 'Diskon 20% dari Rp100.000...', options: ['Rp10.000', 'Rp15.000', 'Rp20.000', 'Rp25.000'], correct: 2, steps: ['20/100×100.000=20.000', 'Jawaban: 20.000'], answer: '20.000' },
        { q: '50% dari 80...', options: ['20', '30', '40', '50'], correct: 2, steps: ['50/100×80=40', 'Jawaban: 40'], answer: '40' },
        { q: 'Harga akhir diskon 20% dari 100.000...', options: ['70.000', '75.000', '80.000', '85.000'], correct: 2, steps: ['100.000-20.000=80.000', 'Jawaban: 80.000'], answer: '80.000' },
        { q: '75% dari 400...', options: ['200', '250', '300', '350'], correct: 2, steps: ['75/100×400=300', 'Jawaban: 300'], answer: '300' },
        { q: '10% dari 150...', options: ['10', '15', '20', '25'], correct: 1, steps: ['10/100×150=15', 'Jawaban: 15'], answer: '15' },
        { q: '30 dari 60 lulus, %...', options: ['30%', '40%', '50%', '60%'], correct: 2, steps: ['30/60×100=50%', 'Jawaban: 50%'], answer: '50%' },
        { q: '80.000 diskon jadi 64.000, % diskon...', options: ['10%', '15%', '20%', '25%'], correct: 2, steps: ['16.000/80.000×100=20%', 'Jawaban: 20%'], answer: '20%' }
    ],
    
    // SMK - DISKON
    'diskon': [
        { q: 'Harga 200.000 diskon 25%, diskon...', options: ['40.000', '45.000', '50.000', '55.000'], correct: 2, steps: ['25/100×200.000=50.000', 'Jawaban: 50.000'], answer: '50.000' },
        { q: 'Harga 150.000 diskon 20%, harga akhir...', options: ['100.000', '110.000', '120.000', '130.000'], correct: 2, steps: ['150.000-30.000=120.000', 'Jawaban: 120.000'], answer: '120.000' },
        { q: 'Diskon 30% dari 80.000...', options: ['20.000', '24.000', '28.000', '30.000'], correct: 1, steps: ['30/100×80.000=24.000', 'Jawaban: 24.000'], answer: '24.000' },
        { q: 'Harga 250.000 diskon 10%, harga akhir...', options: ['200.000', '215.000', '225.000', '235.000'], correct: 2, steps: ['250.000-25.000=225.000', 'Jawaban: 225.000'], answer: '225.000' },
        { q: 'Diskon 15% dari 120.000...', options: ['12.000', '15.000', '18.000', '20.000'], correct: 2, steps: ['15/100×120.000=18.000', 'Jawaban: 18.000'], answer: '18.000' },
        { q: 'Harga akhir 80.000 dari 100.000, % diskon...', options: ['10%', '15%', '20%', '25%'], correct: 2, steps: ['20.000/100.000×100=20%', 'Jawaban: 20%'], answer: '20%' },
        { q: 'Harga 90.000 diskon 40%, harga akhir...', options: ['50.000', '54.000', '58.000', '60.000'], correct: 1, steps: ['90.000-36.000=54.000', 'Jawaban: 54.000'], answer: '54.000' },
        { q: 'Diskon 35% dari 200.000...', options: ['60.000', '65.000', '70.000', '75.000'], correct: 2, steps: ['35/100×200.000=70.000', 'Jawaban: 70.000'], answer: '70.000' },
        { q: 'Harga akhir 60.000 diskon 25%, harga awal...', options: ['70.000', '75.000', '80.000', '85.000'], correct: 2, steps: ['60.000÷75%=80.000', 'Jawaban: 80.000'], answer: '80.000' },
        { q: 'Diskon 50% dari 500.000...', options: ['200.000', '250.000', '300.000', '350.000'], correct: 1, steps: ['50/100×500.000=250.000', 'Jawaban: 250.000'], answer: '250.000' }
    ],
    
    // SMK - UNTUNG RUGI
    'untung': [
        { q: 'Rumus untung...', options: ['HJ - HB', 'HB - HJ', 'HJ + HB', 'HJ × HB'], correct: 0, steps: ['Untung = HJ - HB', 'Jawaban: HJ - HB'], answer: 'HJ - HB' },
        { q: 'Rumus rugi...', options: ['HJ - HB', 'HB - HJ', 'HJ + HB', 'HJ × HB'], correct: 1, steps: ['Rugi = HB - HJ', 'Jawaban: HB - HJ'], answer: 'HB - HJ' },
        { q: 'Beli 50.000, jual 60.000, untung...', options: ['5.000', '10.000', '15.000', '20.000'], correct: 1, steps: ['60.000-50.000=10.000', 'Jawaban: 10.000'], answer: '10.000' },
        { q: 'Beli 80.000, jual 70.000, rugi...', options: ['5.000', '8.000', '10.000', '12.000'], correct: 2, steps: ['80.000-70.000=10.000', 'Jawaban: 10.000'], answer: '10.000' },
        { q: 'Beli 100.000, untung 20%, harga jual...', options: ['110.000', '115.000', '120.000', '125.000'], correct: 2, steps: ['100.000+20.000=120.000', 'Jawaban: 120.000'], answer: '120.000' },
        { q: 'Beli 150.000, rugi 10%, harga jual...', options: ['130.000', '135.000', '140.000', '145.000'], correct: 1, steps: ['150.000-15.000=135.000', 'Jawaban: 135.000'], answer: '135.000' },
        { q: 'Jual 120.000, untung 20.000, harga beli...', options: ['90.000', '95.000', '100.000', '110.000'], correct: 2, steps: ['120.000-20.000=100.000', 'Jawaban: 100.000'], answer: '100.000' },
        { q: 'Beli 200.000, jual 180.000, rugi...', options: ['10.000', '15.000', '20.000', '25.000'], correct: 2, steps: ['200.000-180.000=20.000', 'Jawaban: 20.000'], answer: '20.000' },
        { q: 'Beli 75.000, untung 12%, harga jual...', options: ['80.000', '82.000', '84.000', '86.000'], correct: 2, steps: ['75.000+9.000=84.000', 'Jawaban: 84.000'], answer: '84.000' },
        { q: 'Jual 85.000, rugi 15%, harga beli...', options: ['95.000', '100.000', '105.000', '110.000'], correct: 1, steps: ['85.000÷85%=100.000', 'Jawaban: 100.000'], answer: '100.000' }
    ],
    
    // SMK - SISTEM BILANGAN
    'sistem-bilangan': [
        { q: 'Sistem bilangan sehari-hari...', options: ['Biner', 'Oktal', 'Desimal', 'Heksadesimal'], correct: 2, steps: ['Basis 10 = desimal', 'Jawaban: Desimal'], answer: 'Desimal' },
        { q: 'Biner menggunakan basis...', options: ['2', '8', '10', '16'], correct: 0, steps: ['Basis 2', 'Jawaban: 2'], answer: '2' },
        { q: 'Desimal 10 = Biner...', options: ['1000', '1001', '1010', '1011'], correct: 2, steps: ['10=8+2=1010', 'Jawaban: 1010'], answer: '1010' },
        { q: 'Heksadesimal menggunakan...', options: ['0-7', '0-9', '0-9 dan A-F', '0-15'], correct: 2, steps: ['Basis 16', 'Jawaban: 0-9 dan A-F'], answer: '0-9 dan A-F' },
        { q: 'Oktal menggunakan basis...', options: ['2', '8', '10', '16'], correct: 1, steps: ['Basis 8', 'Jawaban: 8'], answer: '8' },
        { q: 'Biner 1010 = Desimal...', options: ['8', '9', '10', '11'], correct: 2, steps: ['8+0+2+0=10', 'Jawaban: 10'], answer: '10' },
        { q: 'Desimal 15 = Heksadesimal...', options: ['A', 'B', 'C', 'F'], correct: 3, steps: ['F=15', 'Jawaban: F'], answer: 'F' },
        { q: 'Biner 1111 = Desimal...', options: ['12', '13', '14', '15'], correct: 3, steps: ['8+4+2+1=15', 'Jawaban: 15'], answer: '15' },
        { q: 'Heksadesimal A = Desimal...', options: ['8', '9', '10', '11'], correct: 2, steps: ['A=10', 'Jawaban: 10'], answer: '10' },
        { q: 'Oktal 10 = Desimal...', options: ['6', '7', '8', '9'], correct: 2, steps: ['1×8+0=8', 'Jawaban: 8'], answer: '8' }
    ],
    
    // SMK - LOGIKA
    'logika': [
        { q: 'Negasi "Hari ini hujan"...', options: ['Hari ini cerah', 'Hari ini tidak hujan', 'Hari ini mendung', 'Hari ini panas'], correct: 1, steps: ['Kebalikan pernyataan', 'Jawaban: Hari ini tidak hujan'], answer: 'Hari ini tidak hujan' },
        { q: 'Simbol konjungsi...', options: ['∨', '∧', '→', '¬'], correct: 1, steps: ['Konjungsi="dan"', 'Jawaban: ∧'], answer: '∧' },
        { q: 'Simbol disjungsi...', options: ['∨', '∧', '→', '¬'], correct: 0, steps: ['Disjungsi="atau"', 'Jawaban: ∨'], answer: '∨' },
        { q: 'Simbol negasi...', options: ['∨', '∧', '→', '¬'], correct: 3, steps: ['Negasi=ingkaran', 'Jawaban: ¬'], answer: '¬' },
        { q: 'p ∧ q benar jika...', options: ['p benar,q salah', 'p salah,q benar', 'p dan q benar', 'p dan q salah'], correct: 2, steps: ['Keduanya benar', 'Jawaban: p dan q benar'], answer: 'p dan q benar' },
        { q: 'p ∨ q salah jika...', options: ['p benar,q salah', 'p salah,q benar', 'p dan q benar', 'p dan q salah'], correct: 3, steps: ['Keduanya salah', 'Jawaban: p dan q salah'], answer: 'p dan q salah' },
        { q: 'Simbol implikasi...', options: ['∨', '∧', '→', '¬'], correct: 2, steps: ['Implikasi="jika...maka..."', 'Jawaban: →'], answer: '→' },
        { q: '"2 + 2 = 4" adalah pernyataan...', options: ['Benar', 'Salah', 'Tidak pasti', 'Tidak logis'], correct: 0, steps: ['2+2=4 benar', 'Jawaban: Benar'], answer: 'Benar' },
        { q: 'Negasi "Semua siswa rajin"...', options: ['Semua siswa malas', 'Ada siswa rajin', 'Ada siswa tidak rajin', 'Semua siswa tidak rajin'], correct: 2, steps: ['Negasi "semua" = "ada yang tidak"', 'Jawaban: Ada siswa tidak rajin'], answer: 'Ada siswa tidak rajin' },
        { q: 'p → q salah jika...', options: ['p benar,q benar', 'p benar,q salah', 'p salah,q benar', 'p salah,q salah'], correct: 1, steps: ['p benar, q salah', 'Jawaban: p benar,q salah'], answer: 'p benar,q salah' }
    ]
};

// =====================================================
// 11. MAPPING QUIZ ID KE TEMPLATE
// =====================================================
const QUIZ_MAPPING = {
    'sd-kelas1-bilangan': 'bilangan',
    'sd-kelas1-penjumlahan': 'penjumlahan',
    'sd-kelas2-perkalian': 'perkalian',
    'sd-kelas2-pecahan': 'pecahan-sederhana',
    'sd-kelas3-pecahan': 'pecahan',
    'sd-kelas3-keliling': 'keliling',
    'sd-kelas4-fpb-kpk': 'fpb',
    'sd-kelas4-pecahan-operasi': 'operasi-pecahan',
    'sd-kelas5-volume': 'volume',
    'sd-kelas5-pecahan-desimal': 'pecahan-desimal',
    'sd-kelas6-skala': 'skala',
    'sd-kelas6-lingkaran': 'lingkaran',
    'smp7-bilangan': 'bilangan',
    'smp7-aljabar': 'aljabar',
    'smp7-plsv': 'aljabar',
    'smp8-pola': 'bilangan',
    'smp8-garis': 'garis',
    'smp8-pythagoras': 'pythagoras',
    'smp9-pangkat': 'pangkat',
    'smp9-kuadrat': 'kuadrat',
    'smp9-bangun-ruang': 'bangun-ruang',
    'sma10-eksponen': 'eksponen',
    'sma10-logaritma': 'logaritma',
    'sma10-barisan': 'barisan',
    'sma11-matriks': 'matriks',
    'sma11-turunan': 'turunan',
    'sma11-integral': 'integral',
    'sma12-limit': 'limit',
    'sma12-peluang': 'peluang',
    'sma12-permutasi': 'permutasi',
    'smk-persentase': 'persentase',
    'smk-diskon': 'diskon',
    'smk-untung-rugi': 'untung',
    'smk-bilangan': 'sistem-bilangan',
    'smk-logika': 'logika'
};

function getQuestionsForQuiz(quizId) {
    const templateKey = QUIZ_MAPPING[quizId] || 'bilangan';
    const template = TEMPLATES[templateKey] || TEMPLATES['bilangan'];
    return template.map(q => ({
        q: q.q,
        options: q.options,
        correct: q.correct,
        steps: q.steps,
        answer: q.answer
    }));
}

// =====================================================
// 12. RENDER QUIZ CARDS
// =====================================================
function renderQuizCards() {
    const wrap = document.getElementById('quiz-cards');
    if (!wrap) return;

    let html = '';
    const levelColors = { 'sd': 'green', 'smp': 'blue', 'sma': 'orange', 'smk': 'pink' };
    const colorMap = {
        'green': { bg: 'var(--green-bg)', fg: 'var(--green)', btn: 'btn-sd' },
        'blue': { bg: 'var(--blue-bg)', fg: 'var(--blue)', btn: 'btn-smp' },
        'orange': { bg: 'var(--orange-bg)', fg: 'var(--orange)', btn: 'btn-sma' },
        'pink': { bg: 'var(--pink-bg)', fg: 'var(--pink)', btn: 'btn-smk' }
    };

    for (const [level, data] of Object.entries(QUIZ_DATA)) {
        html += `
            <div style="grid-column: 1 / -1; margin-top: 16px; margin-bottom: 4px; text-align:center;">
                <div style="display:flex; align-items:center; justify-content:center; gap:10px; font-size:18px; font-weight:700; color:var(--ink);">
                    <span>Quiz ${data.name}</span>
                    <span style="font-size:12px; font-weight:400; color:var(--ink-soft);">${data.quizzes.length} Quiz Tersedia</span>
                </div>
                <div style="height:2px; background:var(--card-border); margin-top:8px;"></div>
            </div>
        `;

        for (const quiz of data.quizzes) {
            const color = levelColors[level];
            const c = colorMap[color];

            html += `
                <div class="quiz-card" onclick="startQuiz('${level}', '${quiz.id}')" style="cursor:pointer;">
                    <h4>${quiz.title}</h4>
                    <div class="quiz-soal-count">${quiz.total} Soal</div>
                    <div class="quiz-diff">${quiz.diff}</div>
                    <button class="quiz-start-btn ${c.btn}" onclick="event.stopPropagation(); startQuiz('${level}', '${quiz.id}')">
                        Mulai Quiz
                    </button>
                </div>
            `;
        }
    }
    wrap.innerHTML = html;
}

// =====================================================
// 13. QUIZ GAME ENGINE
// =====================================================
let state = null;
let tickHandle = null;
let wrongDialogShowing = false;

function startQuiz(level, quizId) {
    const levelData = QUIZ_DATA[level];
    if (!levelData) return;

    let quizData = null;
    for (const q of levelData.quizzes) {
        if (q.id === quizId) {
            quizData = q;
            break;
        }
    }
    if (!quizData) return;

    const questions = getQuestionsForQuiz(quizId);

    state = {
        level: level,
        quizId: quizId,
        questions: questions,
        currentIndex: 0,
        score: 0,
        lives: 5,
        streak: 0,
        correctCount: 0,
        timeLeft: quizData.time,
        timerMax: quizData.time,
        locked: false,
        paused: false,
        quizData: quizData,
        waitingForWrongChoice: false
    };

    document.getElementById('qg-level').textContent = `${quizData.title} (${levelData.name})`;
    document.getElementById('qg-game').style.display = 'block';
    document.getElementById('qg-end').style.display = 'none';
    document.getElementById('quiz-overlay').classList.add('active');
    hideTimeoutDialog();
    hideWrongDialog();

    renderHearts();
    renderQuestion();
    startTimer();
}

function renderHearts() {
    const el = document.getElementById('qg-hearts');
    if (!el) return;
    el.innerHTML = Array.from({ length: 5 }).map((_, i) => i < state.lives ? '❤️' : '🤍').join('');
}

function renderQuestion() {
    state.locked = false;
    state.waitingForWrongChoice = false;
    wrongDialogShowing = false;

    const q = state.questions[state.currentIndex];
    document.getElementById('qg-score').textContent = state.score;
    document.getElementById('qg-qcounter').textContent = `SOAL ${state.currentIndex+1} / ${state.questions.length}`;
    document.getElementById('qg-question-text').textContent = q.q;

    const subEl = document.getElementById('qg-question-sub');
    subEl.textContent = '';
    subEl.style.color = 'var(--ink-soft)';
    subEl.style.fontWeight = '500';

    const optsWrap = document.getElementById('qg-options');
    optsWrap.innerHTML = q.options.map((o, i) =>
        `<button class="qg-opt" data-idx="${i}" onclick="selectAnswer(this, ${i})">${o}</button>`
    ).join('');

    const pct = Math.round((state.currentIndex / state.questions.length) * 100);
    document.getElementById('qg-progress-inner').style.width = pct + '%';
    document.getElementById('qg-progress-pct').textContent = pct + '%';

    state.timeLeft = state.timerMax;
    updateTimerBar();
    hideTimeoutDialog();
    hideWrongDialog();
}

function startTimer() {
    clearInterval(tickHandle);
    tickHandle = setInterval(() => {
        if (state.paused || state.locked || state.waitingForWrongChoice) return;
        state.timeLeft -= 0.1;
        updateTimerBar();
        if (state.timeLeft <= 0) {
            state.timeLeft = 0;
            updateTimerBar();
            handleTimeout();
        }
    }, 100);
}

function updateTimerBar() {
    const pct = Math.max(0, (state.timeLeft / state.timerMax) * 100);
    const bar = document.getElementById('qg-timerbar');
    if (bar) {
        bar.style.width = pct + '%';
        bar.classList.toggle('warn', pct < 30);
    }
}

function handleTimeout() {
    if (state.locked) return;
    state.locked = true;
    const q = state.questions[state.currentIndex];
    state.streak = 0;
    state.lives--;
    renderHearts();
    highlightCorrect(q);
    lockOptions(null);
    showTimeoutDialog(q);
}

function showTimeoutDialog(q) {
    let dialog = document.getElementById('qg-timeout-dialog');
    if (!dialog) {
        dialog = document.createElement('div');
        dialog.id = 'qg-timeout-dialog';
        dialog.style.cssText = `
            position:fixed; inset:0; background:rgba(18,23,46,0.6);
            z-index:999; display:flex; align-items:center; justify-content:center;
            padding:20px;
        `;
        document.body.appendChild(dialog);
    }

    const stepsHtml = q.steps ? q.steps.map((s, i) =>
        `<div style="margin-bottom:6px; display:flex; align-items:flex-start; gap:8px;">
            <span style="display:inline-block; background:var(--primary); color:#fff; border-radius:50%; min-width:20px; height:20px; text-align:center; line-height:20px; font-size:10px; font-weight:700; flex-shrink:0;">${i+1}</span>
            <span>${s}</span>
        </div>`
    ).join('') : '';

    dialog.innerHTML = `
        <div style="background:#fff; border-radius:24px; padding:32px 28px; text-align:center; 
                    max-width:480px; width:100%; box-shadow:0 20px 60px rgba(18,23,46,0.2);
                    border-top:5px solid var(--orange); max-height:85vh; overflow-y:auto;">
            <div style="font-size:52px; margin-bottom:12px;">⏰</div>
            <h3 style="font-size:20px; font-weight:800; color:var(--ink); margin-bottom:8px;">Waktu Habis!</h3>
            <p style="font-size:13px; color:var(--ink-soft); margin-bottom:12px;">"${q.q}"</p>
            ${stepsHtml ? `
                <div style="text-align:left; background:var(--bg); border-radius:12px; padding:16px; margin-bottom:16px; font-size:13px; line-height:1.8; border-left:4px solid var(--primary);">
                    ${stepsHtml}
                    <div style="margin-top:10px; padding-top:10px; border-top:1px solid var(--card-border); font-weight:700; color:var(--green);">
                        ✅ Jawaban: ${q.options[q.correct]}
                    </div>
                </div>
            ` : `
                <p style="font-size:14px; color:var(--ink-soft); margin-bottom:16px;">
                    Jawaban yang benar: <strong style="color:var(--green)">${q.options[q.correct]}</strong>
                </p>
            `}
            <button onclick="timeoutContinue()" style="
                width:100%; background:var(--ink); color:#fff; border:none; border-radius:12px;
                padding:14px 20px; font-weight:700; font-size:14px; cursor:pointer;
                transition:0.2s; font-family:inherit;">
                 Lanjut ke Soal Berikutnya
            </button>
        </div>
    `;
    dialog.style.display = 'flex';
}

function hideTimeoutDialog() {
    const dialog = document.getElementById('qg-timeout-dialog');
    if (dialog) dialog.style.display = 'none';
}

function timeoutContinue() {
    hideTimeoutDialog();
    doNextStep();
}

function showWrongDialog(q) {
    wrongDialogShowing = true;
    state.waitingForWrongChoice = true;
    
    let dialog = document.getElementById('qg-wrong-dialog');
    if (!dialog) {
        dialog = document.createElement('div');
        dialog.id = 'qg-wrong-dialog';
        dialog.style.cssText = `
            position:fixed; inset:0; background:rgba(18,23,46,0.6);
            z-index:999; display:flex; align-items:center; justify-content:center;
            padding:20px;
        `;
        document.body.appendChild(dialog);
    }

    const stepsHtml = q.steps ? q.steps.map((s, i) =>
        `<div style="margin-bottom:6px; display:flex; align-items:flex-start; gap:8px;">
            <span style="display:inline-block; background:var(--primary); color:#fff; border-radius:50%; min-width:20px; height:20px; text-align:center; line-height:20px; font-size:10px; font-weight:700; flex-shrink:0;">${i+1}</span>
            <span>${s}</span>
        </div>`
    ).join('') : '';

    dialog.innerHTML = `
        <div style="background:#fff; border-radius:24px; padding:32px 28px; text-align:center; 
                    max-width:480px; width:100%; box-shadow:0 20px 60px rgba(18,23,46,0.2);
                    border-top:5px solid var(--red); max-height:85vh; overflow-y:auto;">
            <div style="font-size:52px; margin-bottom:12px;">☹️</div>
            <h3 style="font-size:20px; font-weight:800; color:var(--ink); margin-bottom:8px;">Jawaban Kurang Tepat!</h3>
            <p style="font-size:13px; color:var(--ink-soft); margin-bottom:12px;">"${q.q}"</p>
            <div style="background:var(--red-bg); border-radius:12px; padding:10px 16px; margin-bottom:16px; display:inline-block;">
                <span style="font-size:14px; font-weight:700; color:var(--red);">Jawaban benar: ${q.options[q.correct]}</span>
            </div>
            ${stepsHtml ? `
                <div style="text-align:left; background:var(--bg); border-radius:12px; padding:16px; margin-bottom:20px; font-size:13px; line-height:1.8; border-left:4px solid var(--primary);">
                    <div style="font-weight:700; margin-bottom:8px; color:var(--ink);">Jadi Cara Menjawab Nya:</div>
                    ${stepsHtml}
                </div>
            ` : ''}
            <div style="display:flex; flex-direction:column; gap:10px;">
                <button onclick="wrongContinue()" style="
                    width:100%; background:var(--ink); color:#fff; border:none; border-radius:12px;
                    padding:14px 20px; font-weight:700; font-size:14px; cursor:pointer;
                    transition:0.2s; font-family:inherit;">
                     Lanjut ke Soal Berikutnya
                </button>
            </div>
        </div>
    `;
    dialog.style.display = 'flex';
}

function hideWrongDialog() {
    const dialog = document.getElementById('qg-wrong-dialog');
    if (dialog) dialog.style.display = 'none';
    wrongDialogShowing = false;
    state.waitingForWrongChoice = false;
}

function wrongContinue() {
    hideWrongDialog();
    doNextStep();
}

function selectAnswer(btn, i) {
    if (state.locked || state.waitingForWrongChoice) return;
    state.locked = true;
    const q = state.questions[state.currentIndex];
    const isCorrect = i === q.correct;
    
    if (isCorrect) {
        evaluateAnswer(true, btn, q);
    } else {
        if (btn) btn.classList.add('wrong');
        highlightCorrect(q);
        state.streak = 0;
        state.lives--;
        renderHearts();
        lockOptions(btn);
        setTimeout(() => {
            showWrongDialog(q);
        }, 600);
    }
}

function highlightCorrect(q) {
    document.querySelectorAll('#qg-options .qg-opt').forEach((b, idx) => {
        if (idx === q.correct) b.classList.add('correct');
    });
}

function evaluateAnswer(isCorrect, btn, q) {
    highlightCorrect(q);
    if (isCorrect) {
        state.streak++;
        state.correctCount++;
        state.score += 10 + Math.min(state.streak - 1, 5) * 2;
        if (btn) btn.classList.add('correct');
    }
    lockOptions(btn);
    setTimeout(doNextStep, 900);
}

function lockOptions(activeBtn) {
    document.querySelectorAll('#qg-options .qg-opt').forEach(b => {
        b.classList.add('locked');
        if (b !== activeBtn) b.classList.add('dim');
    });
}

function doNextStep() {
    if (state.lives <= 0) return showEnd(false);
    state.currentIndex++;
    if (state.currentIndex >= state.questions.length) return showEnd(true);
    renderQuestion();
    state.timeLeft = state.timerMax;
}

function showEnd(won) {
    clearInterval(tickHandle);
    hideTimeoutDialog();
    hideWrongDialog();
    document.getElementById('qg-game').style.display = 'none';
    document.getElementById('qg-end').style.display = 'flex';
    document.getElementById('qg-end-emoji').textContent = won ? '🎉' : '💔';
    document.getElementById('qg-end-title').textContent = won ? 'Quiz Selesai!' : 'Game Over';
    document.getElementById('qg-end-desc').textContent = won ?
        `Kamu menjawab ${state.correctCount} dari ${state.questions.length} soal dengan benar!` :
        'Nyawa habis, jangan menyerah! Coba lagi ya.';
    document.getElementById('qg-end-score').textContent = state.score;
    document.getElementById('qg-end-correct').textContent = `${state.correctCount}/${state.questions.length}`;
    document.getElementById('qg-end-xp').textContent = '+' + state.score;
}

// =====================================================
// 14. QUIZ CONTROLS
// =====================================================
document.getElementById('qg-end-home').onclick = closeQuiz;
document.getElementById('qg-end-retry').onclick = function() {
    if (state && state.level && state.quizId) startQuiz(state.level, state.quizId);
};
document.getElementById('qg-close').onclick = pauseQuiz;
document.getElementById('qg-resume').onclick = resumeQuiz;
document.getElementById('qg-quit').onclick = closeQuiz;

function pauseQuiz() {
    if (!state) return;
    state.paused = true;
    document.getElementById('qg-pause-screen').classList.add('active');
}

function resumeQuiz() {
    if (!state) return;
    state.paused = false;
    document.getElementById('qg-pause-screen').classList.remove('active');
}

function closeQuiz() {
    clearInterval(tickHandle);
    hideTimeoutDialog();
    hideWrongDialog();
    document.getElementById('quiz-overlay').classList.remove('active');
    document.getElementById('qg-pause-screen').classList.remove('active');
    state = null;
}

// =====================================================
// 15. INITIALIZATION
// =====================================================
renderMateri();
renderQuizCards();

setTimeout(() => {
    animateCounters();
}, 500);

document.addEventListener('DOMContentLoaded', function() {
    const popup = document.getElementById('welcomePopup');
    popup.style.display = 'block';
    
    window.closeWelcomePopup = function() {
        const popup = document.getElementById('welcomePopup');
        popup.style.transition = 'opacity 0.35s ease';
        popup.style.opacity = '0';
        setTimeout(() => {
            popup.style.display = 'none';
        }, 350);
    };
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeWelcomePopup();
        }
    });
    
    const overlay = document.querySelector('.welcome-overlay');
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            closeWelcomePopup();
        }
    });
});