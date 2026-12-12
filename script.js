// 1. Realtime Local Clock
function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const clockEl = document.getElementById('live-clock');
    if (clockEl) clockEl.innerText = timeStr;
}
setInterval(updateClock, 1000);
updateClock();

// 2. Realtime Weather Engine (Nghệ An)
async function fetchWeather() {
    try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=18.6734&longitude=105.6813&current=temperature_2m,weather_code,is_day');
        if (!res.ok) return;
        const data = await res.json();
        const temp = Math.round(data.current.temperature_2m);
        const code = data.current.weather_code;
        const isDay = data.current.is_day === 1;

        const tempEl = document.getElementById('weather-temp');
        const iconEl = document.getElementById('weather-icon');

        if (tempEl) tempEl.innerText = `${temp}°C`;

        if (iconEl) {
            let iconClass = 'fa-solid ';
            if (code === 0) {
                iconClass += isDay ? 'fa-sun text-amber-400' : 'fa-moon text-indigo-300';
            } else if (code <= 3) {
                iconClass += isDay ? 'fa-cloud-sun text-amber-300' : 'fa-cloud-moon text-indigo-300';
            } else if (code <= 48) {
                iconClass += 'fa-smog text-slate-300';
            } else if (code <= 67 || (code >= 80 && code <= 82)) {
                iconClass += 'fa-cloud-showers-heavy text-sky-400';
            } else if (code >= 71 && code <= 77) {
                iconClass += 'fa-snowflake text-cyan-200';
            } else if (code >= 95) {
                iconClass += 'fa-cloud-bolt text-yellow-400';
            } else {
                iconClass += 'fa-cloud text-slate-300';
            }
            iconEl.className = iconClass + ' text-[10px]';
        }
    } catch (err) {
        console.log('Weather update failed:', err);
    }
}
fetchWeather();
setInterval(fetchWeather, 15 * 60 * 1000); // Tự động cập nhật mỗi 15 phút

// 3. Profile Card Box - Cố định đứng yên (không nghiêng/lắc theo chuột)


// 4. Realtime Solar & Lunar Calendar Converter (Âm Dương Lịch Việt Nam)
function updateCalendarDisplay() {
    const now = new Date();
    const dd = now.getDate();
    const mm = now.getMonth() + 1;
    const yyyy = now.getFullYear();

    // Dương Lịch Display
    const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const dayStr = daysOfWeek[now.getDay()];
    const pad = (n) => (n < 10 ? '0' + n : n);
    const solarDateStr = `${pad(dd)}/${pad(mm)}/${yyyy}`;

    const solarDateEl = document.getElementById('solar-date-display');
    const solarDayEl = document.getElementById('solar-day-display');
    if (solarDateEl) solarDateEl.innerText = solarDateStr;
    if (solarDayEl) solarDayEl.innerText = dayStr;

    // Âm Lịch Computation (Hồ Ngọc Đức Algorithm - GMT+7)
    function INT(d) { return Math.floor(d); }

    function jdFromDate(d, m, y) {
        const a = INT((14 - m) / 12);
        const y1 = y + 4800 - a;
        const m1 = m + 12 * a - 3;
        let jd = d + INT((153 * m1 + 2) / 5) + 365 * y1 + INT(y1 / 4) - INT(y1 / 100) + INT(y1 / 400) - 32045;
        if (jd < 2299161) {
            jd = d + INT((153 * m1 + 2) / 5) + 365 * y1 + INT(y1 / 4) - 32083;
        }
        return jd;
    }

    function getSunLongitude(dayNumber, timeZone) {
        const T = (dayNumber - 2451545.5 - timeZone / 24.0) / 36525.0;
        const dr = Math.PI / 180.0;
        const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T * T;
        const M = 357.52910 + 35999.05030 * T - 0.0001559 * T * T - 0.00000048 * T * T * T;
        const C = (1.914600 - 0.004817 * T - 0.000014 * T * T) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000289 * Math.sin(dr * 3 * M);
        let L = L0 + C;
        L = L - 360.0 * Math.floor(L / 360.0);
        return INT(L / 30.0);
    }

    function getNewMoonDay(k, timeZone) {
        const T = k / 1236.85;
        const T2 = T * T;
        const T3 = T2 * T;
        const dr = Math.PI / 180.0;
        let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin(dr * (166.56 + 132.87 * T - 0.009173 * T2));
        const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.000000347 * T3;
        const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        let C1 = (0.1734 - 0.000393 * T) * Math.sin(dr * M) + 0.0021 * Math.sin(dr * 2 * M);
        C1 -= 0.4068 * Math.sin(dr * Mpr) - 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (M + 2 * Mpr));
        const deltaT = (k < -11) ? 0.001 + 0.000839 * T : (k < 0) ? 0.0002 * T : 0;
        const JdNew = Jd1 + C1 - deltaT;
        return INT(JdNew + 0.5 + timeZone / 24.0);
    }

    function getLunarMonth11(yy, timeZone) {
        const off = jdFromDate(31, 12, yy) - 2415021;
        const k = INT(off / 29.530588853);
        let nm = getNewMoonDay(k, timeZone);
        const sunLong = getSunLongitude(nm, timeZone);
        if (sunLong >= 10) {
            nm = getNewMoonDay(k - 1, timeZone);
        }
        return nm;
    }

    function getLunarDate(d, m, y, timeZone = 7) {
        const dayNumber = jdFromDate(d, m, y);
        const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
        let monthStart = getNewMoonDay(k + 1, timeZone);
        if (monthStart > dayNumber) {
            monthStart = getNewMoonDay(k, timeZone);
        }
        let a11 = getLunarMonth11(y, timeZone);
        let ly = y;
        if (a11 > monthStart) {
            ly = y - 1;
            a11 = getLunarMonth11(y - 1, timeZone);
        } else {
            const a11Next = getLunarMonth11(y + 1, timeZone);
            if (monthStart >= a11Next) {
                ly = y + 1;
                a11 = a11Next;
            }
        }
        const lunarDay = dayNumber - monthStart + 1;
        const diff = INT((monthStart - a11) / 29.5);
        let lunarMonth = diff + 11;
        if (lunarMonth > 12) lunarMonth -= 12;

        const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
        const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
        const canYear = CAN[(ly + 6) % 10];
        const chiYear = CHI[(ly + 8) % 12];

        return { day: lunarDay, month: lunarMonth, year: ly, canChiYear: `${canYear} ${chiYear}` };
    }

    const lunar = getLunarDate(dd, mm, yyyy, 7);
    const lunarDateStr = `${pad(lunar.day)}/${pad(lunar.month)}/${lunar.year}`;
    const lunarCanChiStr = `Năm ${lunar.canChiYear}`;

    const lunarDateEl = document.getElementById('lunar-date-display');
    const lunarCanChiEl = document.getElementById('lunar-canchi-display');
    if (lunarDateEl) lunarDateEl.innerText = lunarDateStr;
    if (lunarCanChiEl) lunarCanChiEl.innerText = lunarCanChiStr;
}
updateCalendarDisplay();

// 5. Floating & Twinkling Dense Star Dust Engine (Mobile & Desktop 60/120fps Normalized)
(function initStarDust() {
    const canvas = document.getElementById('stars-canvas');
    const fgCanvas = document.getElementById('shooting-stars-canvas');
    if (!canvas) return;

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;

    const ctx = canvas.getContext('2d', { alpha: true });
    const fgCtx = fgCanvas ? fgCanvas.getContext('2d', { alpha: true }) : ctx;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    if (fgCanvas) {
        fgCanvas.width = width;
        fgCanvas.height = height;
    }

    // Star count optimized for smooth performance (especially on mobile)
    const starCount = isMobile
        ? Math.min(Math.floor((width * height) / 8000), 45)
        : Math.min(Math.floor((width * height) / 4500), 110);

    const stars = [];
    const shootingStars = [];
    const touchParticles = [];
    const colors = ['#ffffff', '#e0e7ff', '#bae6fd', '#fef08a', '#fbcfe8', '#ddd6fe', '#c7d2fe', '#38bdf8', '#f43f5e'];

    class Star {
        constructor() {
            this.reset(true);
        }
        reset(initial = false) {
            this.x = Math.random() * width;
            this.y = initial ? Math.random() * height : height + Math.random() * 20;
            this.size = Math.random() * 1.6 + 0.3;
            this.baseAlpha = Math.random() * 0.65 + 0.2;
            this.alpha = this.baseAlpha;
            this.twinkleSpeed = Math.random() * 0.03 + 0.01;
            this.twinkleAngle = Math.random() * Math.PI * 2;
            this.speedY = Math.random() * 0.35 + 0.1;
            this.speedX = (Math.random() - 0.5) * 0.2;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.isCross = Math.random() > 0.85;
        }
        update(dt) {
            this.y -= this.speedY * dt;
            this.x += this.speedX * dt;
            this.twinkleAngle += this.twinkleSpeed * dt;
            this.alpha = this.baseAlpha + Math.sin(this.twinkleAngle) * 0.25;
            if (this.alpha < 0.05) this.alpha = 0.05;
            if (this.alpha > 0.98) this.alpha = 0.98;

            if (this.y < -12 || this.x < -12 || this.x > width + 12) {
                this.reset(false);
            }
        }
        draw() {
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            if (!isMobile) {
                ctx.save();
                ctx.shadowBlur = this.size * 3;
                ctx.shadowColor = this.color;
            }

            if (this.isCross && this.size > 1.1) {
                const len = this.size * 2.0;
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - len);
                ctx.lineTo(this.x, this.y + len);
                ctx.moveTo(this.x - len, this.y);
                ctx.lineTo(this.x + len, this.y);
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 0.75;
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }

            if (!isMobile) {
                ctx.restore();
            }
        }
    }

    class ShootingStar {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * (width * 1.3) - width * 0.15;
            this.y = Math.random() * (height * 0.6) - height * 0.05;
            this.length = isMobile ? Math.random() * 85 + 45 : Math.random() * 130 + 70;
            this.speed = isMobile ? Math.random() * 9 + 6 : Math.random() * 12 + 7;
            this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.3;
            this.vx = Math.cos(this.angle) * this.speed;
            this.vy = Math.sin(this.angle) * this.speed;
            this.alpha = 1;
            this.decay = Math.random() * 0.018 + 0.009;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.lineWidth = isMobile ? Math.random() * 1.5 + 1.0 : Math.random() * 2.2 + 1.2;
        }
        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            this.alpha -= this.decay * dt;
        }
        draw(targetCtx) {
            if (this.alpha <= 0) return;
            targetCtx.save();
            targetCtx.globalAlpha = this.alpha;
            const tailX = this.x - Math.cos(this.angle) * this.length;
            const tailY = this.y - Math.sin(this.angle) * this.length;
            const grad = targetCtx.createLinearGradient(this.x, this.y, tailX, tailY);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.2, this.color);
            grad.addColorStop(1, 'transparent');
            targetCtx.strokeStyle = grad;
            targetCtx.lineWidth = this.lineWidth;
            targetCtx.lineCap = 'round';
            targetCtx.beginPath();
            targetCtx.moveTo(this.x, this.y);
            targetCtx.lineTo(tailX, tailY);
            targetCtx.stroke();

            // Sparkling head particle (omit CPU shadowBlur on mobile for smooth 60fps)
            targetCtx.fillStyle = '#ffffff';
            if (!isMobile) {
                targetCtx.shadowBlur = 10;
                targetCtx.shadowColor = this.color;
            }
            targetCtx.beginPath();
            targetCtx.arc(this.x, this.y, this.lineWidth * 1.1, 0, Math.PI * 2);
            targetCtx.fill();
            targetCtx.restore();
        }
    }

    class TouchParticle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3.5 + 1.0;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 2.5 + 1;
            this.alpha = 1;
            this.decay = Math.random() * 0.04 + 0.02;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.isCross = Math.random() > 0.5;
        }
        update(dt) {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            this.vy += 0.06 * dt;
            const drag = Math.pow(0.95, dt);
            this.vx *= drag;
            this.alpha -= this.decay * dt;
        }
        draw(targetCtx) {
            if (this.alpha <= 0) return;
            targetCtx.save();
            targetCtx.globalAlpha = this.alpha;
            targetCtx.fillStyle = this.color;
            if (!isMobile) {
                targetCtx.shadowBlur = this.size * 4;
                targetCtx.shadowColor = this.color;
            }

            if (this.isCross) {
                const len = this.size * 2;
                targetCtx.strokeStyle = this.color;
                targetCtx.lineWidth = 1;
                targetCtx.beginPath();
                targetCtx.moveTo(this.x, this.y - len);
                targetCtx.lineTo(this.x, this.y + len);
                targetCtx.moveTo(this.x - len, this.y);
                targetCtx.lineTo(this.x + len, this.y);
                targetCtx.stroke();
            } else {
                targetCtx.beginPath();
                targetCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                targetCtx.fill();
            }
            targetCtx.restore();
        }
    }

    for (let i = 0; i < starCount; i++) {
        stars.push(new Star());
    }

    window.addEventListener('pointerdown', (e) => {
        const particleCount = isMobile ? 6 : 12;
        for (let i = 0; i < particleCount; i++) {
            touchParticles.push(new TouchParticle(e.clientX, e.clientY));
        }
    }, { passive: true });

    // Controlled shooting star spawn limits to maintain peak performance on mobile
    const maxShootingStars = isMobile ? 3 : 8;
    const spawnInterval = isMobile ? 1600 : 850;

    setInterval(() => {
        if (shootingStars.length < maxShootingStars && Math.random() > 0.25) {
            shootingStars.push(new ShootingStar());
        }
    }, spawnInterval);

    let lastFrameTime = performance.now();

    function animateStars(now) {
        if (document.hidden) {
            // Pause animation when tab/browser is hidden to save 100% CPU/GPU & battery
            lastFrameTime = now;
            requestAnimationFrame(animateStars);
            return;
        }

        const dt = Math.min((now - lastFrameTime) / 16.667, 2.5);
        lastFrameTime = now;

        ctx.clearRect(0, 0, width, height);
        if (fgCanvas && fgCtx) {
            fgCtx.clearRect(0, 0, width, height);
        }

        // 1. Draw background stars
        for (let i = 0; i < stars.length; i++) {
            stars[i].update(dt);
            stars[i].draw();
        }

        // 2. Draw foreground shooting stars
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            shootingStars[i].update(dt);
            shootingStars[i].draw(fgCtx || ctx);
            if (shootingStars[i].alpha <= 0) {
                shootingStars.splice(i, 1);
            }
        }

        // 3. Draw touch particles
        for (let i = touchParticles.length - 1; i >= 0; i--) {
            touchParticles[i].update(dt);
            touchParticles[i].draw(fgCtx || ctx);
            if (touchParticles[i].alpha <= 0) {
                touchParticles.splice(i, 1);
            }
        }
        requestAnimationFrame(animateStars);
    }
    requestAnimationFrame(animateStars);

    window.addEventListener('resize', () => {
        const nextW = window.innerWidth;
        const nextH = window.innerHeight;
        if (nextW === width && nextH === height) return;
        width = canvas.width = nextW;
        height = canvas.height = nextH;
        if (fgCanvas) {
            fgCanvas.width = width;
            fgCanvas.height = height;
        }
    }, { passive: true });
})();

// 6. Typewriter Effect
const quotes = [
    "Có những chuyện ngoài chấp nhận ra, bản thân cũng chẳng biết nên làm gì hơn...",
    "Không sắc không hương, làm sao yêu được người mình thương...",
    "Thời gian sẽ xoá nhoà tất cả, bao gồm cả sự rung động ngày ấy...",
    "Những gì bạn thấy chính là tôi tôi sẽ không tranh cãi",
    "Khu vườn của tôi đầy những mảnh vỡ của các vì sao"
];
let quoteIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typewriterEl = document.getElementById('typewriter-text');

function typeLoop() {
    if (!typewriterEl) return;
    const currentQuote = quotes[quoteIndex];
    
    if (isDeleting) {
        typewriterEl.innerText = currentQuote.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typewriterEl.innerText = currentQuote.substring(0, charIndex + 1);
        charIndex++;
    }

    let typeSpeed = isDeleting ? 28 : 55;

    if (!isDeleting && charIndex === currentQuote.length) {
        typeSpeed = 2400; // Nghỉ khi gõ xong câu
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        quoteIndex = (quoteIndex + 1) % quotes.length;
        typeSpeed = 400; // Nghỉ trước khi sang câu mới
    }

    setTimeout(typeLoop, typeSpeed);
}
typeLoop();

// 7. Realtime Greeting Engine
function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();
    const greetingEl = document.getElementById('greeting-text');
    const iconEl = document.getElementById('greeting-icon');
    if (!greetingEl || !iconEl) return;

    let text = '';
    let iconClass = 'fa-solid ';

    if (hour >= 5 && hour < 11) {
        text = 'Chào buổi sáng! 🌄 Thật nhiều năng lượng nhé!';
        iconClass += 'fa-sun text-amber-300';
    } else if (hour >= 11 && hour < 14) {
        text = 'Chào buổi trưa! ☀️ Nhớ ăn uống nghỉ ngơi!';
        iconClass += 'fa-cloud-sun text-amber-400';
    } else if (hour >= 14 && hour < 18) {
        text = 'Chào buổi chiều! 🌇 Chúc bạn một ngày an yên!';
        iconClass += 'fa-sun-plant-wilt text-orange-400';
    } else if (hour >= 18 && hour < 22) {
        text = 'Chào buổi tối! 🌃 Thư giãn sau ngày dài nhé!';
        iconClass += 'fa-moon text-indigo-300';
    } else {
        text = 'Đêm đã khuya! 🌙 Chúc bạn ngủ thật ngon giấc!';
        iconClass += 'fa-bed text-sky-300';
    }

    greetingEl.innerText = text;
    iconEl.className = iconClass + ' text-[10px] animate-pulse';
}
updateGreeting();
setInterval(updateGreeting, 60000);

// 9. Ambient Theme Switcher Engine
const themes = [
    { id: 'theme-cosmic', name: 'Midnight Cosmic 🌌' },
    { id: 'theme-cyberpunk', name: 'Neon Cyberpunk ⚡' },
    { id: 'theme-sunset', name: 'Sunset Rose 🌅' },
    { id: 'theme-emerald', name: 'Emerald Aurora 🌿' }
];

let currentThemeIndex = 0;

function applyTheme(index, isSilent = false) {
    currentThemeIndex = index % themes.length;
    const theme = themes[currentThemeIndex];
    document.body.className = document.body.className.replace(/theme-\w+/g, '').trim();
    if (theme.id !== 'theme-cosmic') {
        document.body.classList.add(theme.id);
    }
    localStorage.setItem('user-theme', theme.id);
}

function cycleTheme() {
    applyTheme(currentThemeIndex + 1);
}

function showThemeToast(msg) {
    // Disabled toast notifications for clean UI
}

(function initTheme() {
    const saved = localStorage.getItem('user-theme');
    if (saved) {
        const idx = themes.findIndex(t => t.id === saved);
        if (idx !== -1) {
            applyTheme(idx, true);
        }
    }
})();




// 12. Preloader Progress (0-100%) Engine
(function initPreloaderProgress() {
    const bar = document.getElementById('preloader-progress-bar');
    const percentEl = document.getElementById('preloader-percent');
    const preloader = document.getElementById('preloader');
    if (!bar || !percentEl || !preloader) return;

    let progress = 0;
    const interval = setInterval(() => {
        if (progress < 90) {
            progress += Math.floor(Math.random() * 8) + 4;
            if (progress > 90) progress = 90;
            bar.style.width = `${progress}%`;
            percentEl.innerText = `${progress}%`;
        }
    }, 45);

    let finished = false;
    function finishLoading() {
        if (finished) return;
        finished = true;
        clearInterval(interval);
        progress = 100;
        bar.style.width = '100%';
        percentEl.innerText = '100%';

        setTimeout(() => {
            preloader.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => {
                if (preloader && preloader.parentNode) {
                    preloader.parentNode.removeChild(preloader);
                }
            }, 800);
        }, 250);
    }

    if (document.readyState === 'complete') {
        setTimeout(finishLoading, 300);
    } else {
        window.addEventListener('load', () => {
            setTimeout(finishLoading, 300);
        });
        setTimeout(finishLoading, 1800);
    }
})();

// 13. Realtime FPS Counter Engine (Disabled on mobile to save CPU/Battery)
(function initFPSCounter() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    const fpsEl = document.getElementById('fps-counter');
    const fpsDisplay = document.getElementById('fps-display');
    if (isMobile) {
        if (fpsDisplay) fpsDisplay.style.display = 'none';
        return;
    }

    let frameCount = 0;
    let lastTime = performance.now();

    function calcFPS(now) {
        if (document.hidden) {
            requestAnimationFrame(calcFPS);
            return;
        }
        frameCount++;
        if (now - lastTime >= 1000) {
            const fps = Math.round((frameCount * 1000) / (now - lastTime));
            if (fpsEl) {
                fpsEl.innerText = fps;
                if (fps < 30) {
                    fpsEl.className = 'font-semibold text-rose-400';
                } else if (fps < 50) {
                    fpsEl.className = 'font-semibold text-amber-400';
                } else {
                    fpsEl.className = 'font-semibold text-emerald-400';
                }
            }
            frameCount = 0;
            lastTime = now;
        }
        requestAnimationFrame(calcFPS);
    }
    requestAnimationFrame(calcFPS);
})();

// 14. Realtime Visitor Counter Engine
(function initVisitorCounter() {
    const countEl = document.getElementById('visitor-count');
    if (!countEl) return;

    const CACHE_KEY = 'hqmd-visitor-count';
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached && !isNaN(Number(cached))) {
        countEl.innerText = Number(cached).toLocaleString('en-US');
    }

    const COUNTER_HIT_URL = 'https://abacus.jasoncameron.dev/hit/haquangminhduc.github.io/visits';
    const COUNTER_GET_URL = 'https://abacus.jasoncameron.dev/get/haquangminhduc.github.io/visits';

    function renderCount(value) {
        if (typeof value !== 'number' || isNaN(value)) return;
        countEl.innerText = value.toLocaleString('en-US');
        localStorage.setItem(CACHE_KEY, String(value));
    }

    fetch(COUNTER_HIT_URL)
        .then(res => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then(data => renderCount(data.value))
        .catch(() => {
            fetch(COUNTER_GET_URL)
                .then(res => (res.ok ? res.json() : null))
                .then(data => {
                    if (data) renderCount(data.value);
                })
                .catch(() => {});
        });
})();

