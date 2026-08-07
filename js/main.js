// main.js - Initialization Block

const SUPABASE_URL = 'https://obymshlkusqcpbjntvck.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_bhfbBdHHr2xXHJvXg8H1xg_lpEgJ2uH';

// Initialize Supabase client globally on window immediately
if (typeof supabase !== 'undefined') {
    window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
    console.error("Supabase SDK library not loaded! Check script tag in HTML.");
}

// Initialize AOS (Animate On Scroll)
if (typeof AOS !== 'undefined') {
    AOS.init({
        duration: 680,
        once: true,
        offset: 55
    });
}

// Hide preloader once DOM and all assets (images, CSS) are fully loaded
window.addEventListener('load', function () {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.classList.add('fade-out');
    }
});

/* NAVBAR SCROLL & ACTIVE LINK */
window.addEventListener('scroll', function() {
    const nav = document.getElementById('nav');
    const btt = document.getElementById('btt');

    if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
    if (btt) btt.classList.toggle('show', window.scrollY > 300);

    document.querySelectorAll('section[id]').forEach(function(sec) {
        var top = sec.offsetTop - 110,
            bot = top + sec.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bot) {
            document.querySelectorAll('.nav-link').forEach(function(l) {
                l.classList.remove('active');
            });
            var lnk = document.querySelector('.nav-link[href="#' + sec.id + '"]');
            if (lnk) lnk.classList.add('active');
        }
    });
});

/* SMOOTH SCROLL + MOBILE NAV CLOSE */
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href === '#') return;
        var t = document.querySelector(href);
        if (t) {
            e.preventDefault();
            // Close Bootstrap mobile navbar if open
            var navCollapse = document.getElementById('navmenu');
            if (navCollapse && navCollapse.classList.contains('show')) {
                if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
                    var bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    } else {
                        navCollapse.classList.remove('show');
                    }
                } else {
                    navCollapse.classList.remove('show');
                }
            }
            // Scroll after slight delay to let navbar close
            setTimeout(function() {
                window.scrollTo({
                    top: t.offsetTop - 78,
                    behavior: 'smooth'
                });
            }, 50);
        }
    });
});

/* SEARCH OVERLAY CONTROLS */
var searchOv = document.getElementById('searchOv');
var navSearchBtn = document.getElementById('navSearchBtn');
var searchClose = document.getElementById('searchClose');

if (navSearchBtn && searchOv) {
    navSearchBtn.addEventListener('click', function() {
        searchOv.classList.add('open');
        document.body.style.overflow = 'hidden';
        setTimeout(function() {
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.focus();
        }, 220);
    });
}

if (searchClose) {
    searchClose.addEventListener('click', closeSearch);
}

if (searchOv) {
    // Close when clicking backdrop
    searchOv.addEventListener('click', function(e) {
        if (e.target === searchOv) closeSearch();
    });
}

function closeSearch() {
    if (searchOv) {
        searchOv.classList.remove('open');
        document.body.style.overflow = '';
    }
}

// Category buttons inside search box
document.querySelectorAll('.sovcat').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.sovcat').forEach(function(b) {
            b.classList.remove('active');
        });
        this.classList.add('active');
        var f = this.getAttribute('data-cat');
        closeSearch();
        setTimeout(function() {
            filterMenu(f);
            const menuElem = document.getElementById('menu');
            if (menuElem) {
                menuElem.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, 300);
    });
});

// Trending tags fill the search input
document.querySelectorAll('.sovtrend .ttag').forEach(function(t) {
    t.addEventListener('click', function() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = this.textContent.trim();
            searchInput.focus();
        }
    });
});

/* MAGNIFIC POPUP INITIALIZATION */
if (typeof $ !== 'undefined' && $.fn.magnificPopup) {
    $(document).ready(function() {
        $('.magnific_popup').magnificPopup({
            type: 'iframe',
            mainClass: 'mfp-fade',
            removalDelay: 160,
            preloader: false,
            fixedContentPos: false,
            disableOn: 300
        }); 
    });
}

/* MENU FILTERING */
function filterMenu(cat) {
    // sync filter buttons
    document.querySelectorAll('.filtbtn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-f') === cat);
    });
    // sync category cards
    document.querySelectorAll('.catcard').forEach(function(c) {
        c.classList.toggle('active', c.getAttribute('data-filter') === cat);
    });
    // show/hide menu cards
    document.querySelectorAll('.mwrap').forEach(function(w) {
        var c = w.getAttribute('data-c');
        if (cat === 'all' || c === cat) {
            w.classList.remove('gone');
            w.style.opacity = '0';
            w.style.transform = 'translateY(16px)';
            setTimeout(function() {
                w.style.transition = 'opacity .38s,transform .38s';
                w.style.opacity = '1';
                w.style.transform = 'translateY(0)';
            }, 60);
        } else {
            w.classList.add('gone');
        }
    });
}

// Filter buttons
document.querySelectorAll('.filtbtn').forEach(function(btn) {
    btn.addEventListener('click', function() {
        filterMenu(this.getAttribute('data-f'));
    });
});

// Category section cards → scroll + filter
document.querySelectorAll('.catcard').forEach(function(card) {
    card.addEventListener('click', function() {
        var f = this.getAttribute('data-filter');
        const menuElem = document.getElementById('menu');
        if (menuElem) {
            window.scrollTo({
                top: menuElem.offsetTop - 80,
                behavior: 'smooth'
            });
        }
        setTimeout(function() {
            filterMenu(f);
        }, 480);
    });
});

/* GALLERY POPUP */
var galPop = document.getElementById('galPop');
var galData = [];
var galIdx = 0;

document.querySelectorAll('.gitem').forEach(function(item) {
    galData.push({
        img: item.getAttribute('data-gimg'),
        title: item.getAttribute('data-gtitle'),
        desc: item.getAttribute('data-gdesc')
    });
    item.addEventListener('click', function() {
        openGal(parseInt(this.getAttribute('data-gi')));
    });
});

function openGal(i) {
    if (!galPop || !galData[i]) return;
    galIdx = i;
    var g = galData[i];
    const gpImg = document.getElementById('gpImg');
    const gpTitle = document.getElementById('gpTitle');
    const gpDesc = document.getElementById('gpDesc');

    if (gpImg) gpImg.setAttribute('src', g.img);
    if (gpTitle) gpTitle.textContent = g.title;
    if (gpDesc) gpDesc.innerHTML = g.desc;

    galPop.classList.add('open');
    document.body.style.overflow = 'hidden';
}

const gpClose = document.getElementById('gpClose');
if (gpClose) gpClose.addEventListener('click', closeGal);

if (galPop) {
    galPop.addEventListener('click', function(e) {
        if (e.target === this) closeGal();
    });
}

function closeGal() {
    if (galPop) {
        galPop.classList.remove('open');
        document.body.style.overflow = '';
    }
}

const gpPrev = document.getElementById('gpPrev');
const gpNext = document.getElementById('gpNext');

if (gpPrev) {
    gpPrev.addEventListener('click', function() {
        if (galData.length > 0) {
            openGal((galIdx - 1 + galData.length) % galData.length);
        }
    });
}

if (gpNext) {
    gpNext.addEventListener('click', function() {
        if (galData.length > 0) {
            openGal((galIdx + 1) % galData.length);
        }
    });
}

/* ESC key closes open overlays */
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeSearch();
        closeGal();
        if (typeof $ !== 'undefined' && typeof $.magnificPopup !== 'undefined') {
            $.magnificPopup.close();
        }
    }
});

/* TESTIMONIAL SWIPER */
if (typeof Swiper !== 'undefined') {
    new Swiper('.tesSwiper', {
        slidesPerView: 1,
        spaceBetween: 22,
        loop: true,
        autoplay: {
            delay: 4000,
            disableOnInteraction: false
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true
        },
        breakpoints: {
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
        }
    });
}

/* NUMBER COUNTER ANIMATION */
var numAnimated = false;
window.addEventListener('scroll', function() {
    var hero = document.getElementById('hero');
    if (!numAnimated && hero && window.scrollY > hero.offsetHeight - 300) {
        numAnimated = true;
        document.querySelectorAll('.snum').forEach(function(el) {
            var txt = el.textContent;
            var num = parseInt(txt);
            var suf = txt.replace(/[0-9]/g, '');
            if (isNaN(num)) return;
            var start = 0;
            var step = Math.ceil(num / 55);
            var iv = setInterval(function() {
                start += step;
                if (start >= num) {
                    start = num;
                    clearInterval(iv);
                }
                el.textContent = start + suf;
            }, 1400 / 55);
        });
    }
});

/* CONTACT FORM & FEEDBACK SUBMISSION */
const custSubject = document.getElementById('custSubject');
const ratingContainer = document.getElementById('ratingContainer');
const custRatingInput = document.getElementById('custRating');

// Toggle star rating field visibility based on subject selection
if (custSubject) {
    custSubject.addEventListener('change', function () {
        if (this.value === 'Feedback') {
            ratingContainer.style.display = 'block';
        } else {
            ratingContainer.style.display = 'none';
            custRatingInput.value = '0'; // reset rating if changed
        }
    });
}

// Interactive Star Rating Selection
if (ratingContainer) {
    const stars = ratingContainer.querySelectorAll('.star-rating i');
    stars.forEach(star => {
        star.addEventListener('click', function () {
            const selectedRating = parseInt(this.getAttribute('data-rating'), 10);
            custRatingInput.value = selectedRating;

            stars.forEach((s, idx) => {
                if (idx < selectedRating) {
                    s.className = 'fas fa-star';
                } else {
                    s.className = 'far fa-star';
                }
            });
        });
    });
}

// Contact Form Submit Event
const ctcBtn = document.getElementById('ctcBtn');
if (ctcBtn) {
    ctcBtn.addEventListener('click', async function (e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('custName')?.value?.trim(),
            email: document.getElementById('custEmail')?.value?.trim(),
            phone: document.getElementById('custPhone')?.value?.trim(),
            subject: document.getElementById('custSubject')?.value,
            message: document.getElementById('custMsg')?.value?.trim(),
            rating: parseInt(document.getElementById('custRating')?.value || '0', 10)
        };

        if (!formData.name || !formData.email || !formData.message) {
            alert('Please fill in all required fields.');
            return;
        }

        if (formData.subject === 'Feedback' && formData.rating === 0) {
            alert('Please select a rating for your feedback.');
            return;
        }

        if (!window.supabaseClient) {
            alert('Database service not available. Please try again later.');
            return;
        }

        try {
            // 1. Save ONLY Feedback submissions directly to Supabase table
            if (formData.subject === 'Feedback') {
                const { error: dbError } = await window.supabaseClient
                    .from('feedback')
                    .insert([
                        {
                            name: formData.name,
                            email: formData.email,
                            phone: formData.phone,
                            message: formData.message,
                            rating: formData.rating,
                            created_at: new Date().toISOString()
                        }
                    ]);

                if (dbError) {
                    console.error('Supabase Feedback Insert Error:', dbError);
                    alert(`Failed to save feedback: ${dbError.message}`);
                    return;
                }
            }

            // 2. Trigger Telegram Edge Function for notification dispatch
            const { data, error } = await window.supabaseClient.functions.invoke('send-telegram', {
                body: formData
            });

            if (error) {
                let errorMsg = 'Bad Request';
                if (error.context) {
                    try {
                        const errorContext = await error.context.json();
                        console.error('Edge Function Error Details:', errorContext);
                        errorMsg = errorContext.error?.message || errorMsg;
                    } catch (jsonErr) {
                        console.error('Failed parsing error JSON:', jsonErr);
                    }
                }
                alert(`Failed to send message notification: ${errorMsg}`);
                return;
            }

            if (data && data.success) {
                const fields = document.getElementById('contactFormFields');
                const okMsg = document.getElementById('ctcOk');
                if (fields) fields.style.display = 'none';
                if (okMsg) okMsg.style.display = 'block';
            }
        } catch (err) {
            console.error('Submission Error:', err);
            alert('An error occurred while submitting.');
        }
    });
}

/* FLIP CARD TOGGLE */
document.addEventListener('DOMContentLoaded', () => {
    const flipBtn = document.getElementById('flipCardBtn');
    const cardInner = document.getElementById('flipCardInner');

    if (flipBtn && cardInner) {
        flipBtn.addEventListener('click', () => {
            cardInner.classList.toggle('is-flipped');
            
            if (cardInner.classList.contains('is-flipped')) {
                flipBtn.innerHTML = '<i class="fas fa-info-circle me-2"></i> View Contact Info';
            } else {
                flipBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i> Switch to Contact Form';
            }
        });
    }
});

/* GSAP TIMELINE ANIMATION */
window.addEventListener("load", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // 1. Line Animation
    const tlLine = document.querySelector(".tl-line");
    if (tlLine) {
        gsap.fromTo(tlLine, 
            { scaleY: 0 },
            {
                scaleY: 1,
                transformOrigin: "top center",
                ease: "none",
                scrollTrigger: {
                    trigger: ".timeline",
                    start: "top 85%",
                    end: "bottom 80%",
                    scrub: 0.5
                }
            }
        );
    }

    // 2. Timeline Row Animation
    const items = gsap.utils.toArray(".tli");
    items.forEach((item) => {
        const dot = item.querySelector(".tldot");
        const leftContent = item.querySelector(".tl-left");
        const rightContent = item.querySelector(".tl-right");

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: item,
                start: "top 90%",
                toggleActions: "play none none none"
            }
        });

        if (dot) tl.from(dot, { scale: 0, duration: 0.3 });
        if (leftContent && leftContent.children.length > 0) {
            tl.from(leftContent, { x: -30, opacity: 0, duration: 0.5 }, "-=0.15");
        }
        if (rightContent && rightContent.children.length > 0) {
            tl.from(rightContent, { x: 30, opacity: 0, duration: 0.5 }, "-=0.15");
        }
    });

    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 200);
});

/* TOTAL SUMMARY BOX VISIBILITY */
document.addEventListener('DOMContentLoaded', function () {
    const menuSection = document.getElementById('mgrid');
    const totalBox = document.querySelector('.total-summary-box');

    function checkVisibility() {
        if (!menuSection || !totalBox) return;

        const rect = menuSection.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;

        const menuHasEntered = rect.top < windowHeight;
        const menuHasNotEnded = rect.bottom + 100 > windowHeight;

        if (menuHasEntered && menuHasNotEnded) {
            totalBox.classList.add('is-visible');
        } else {
            totalBox.classList.remove('is-visible');
        }
    }

    window.addEventListener('scroll', checkVisibility, { passive: true });
    window.addEventListener('resize', checkVisibility);
    checkVisibility();
});

/* HERO ANIMATIONS & PARALLAX */
document.addEventListener('DOMContentLoaded', function () {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    const foodCircle = heroSection.querySelector('.hcircle');
    const foodImg = heroSection.querySelector('.hcircle img');
    const cards = heroSection.querySelectorAll('.fcard');
    const titleText = heroSection.querySelector('.htitle');

    function animateOnScroll() {
        const heroRect = heroSection.getBoundingClientRect();
        const heroHeight = heroSection.offsetHeight;

        if (heroRect.top <= 0 && heroRect.bottom >= 0) {
            const progress = Math.abs(heroRect.top) / heroHeight;

            if (foodImg) {
                foodImg.style.transform = `rotate(${progress * 45}deg) scale(${1 + progress * 0.1})`;
            }

            cards.forEach((card, index) => {
                const speed = (index + 1) * 35;
                card.style.transform = `translateY(-${progress * speed}px)`;
                card.style.opacity = `${1 - progress * 0.8}`;
            });

            if (titleText) {
                titleText.style.transform = `translateY(${progress * -15}px)`;
            }
        } else if (heroRect.top > 0) {
            if (foodImg) foodImg.style.transform = 'rotate(0deg) scale(1)';
            cards.forEach(card => {
                card.style.transform = 'translateY(0px)';
                card.style.opacity = '1';
            });
            if (titleText) titleText.style.transform = 'translateY(0px)';
        }
    }

    function animateOnMouseMove(e) {
        if (!foodCircle) return;

        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;

        const offsetX = (clientX / innerWidth) - 0.5;
        const offsetY = (clientY / innerHeight) - 0.5;

        foodCircle.style.transform = `perspective(1000px) rotateY(${offsetX * 20}deg) rotateX(${-offsetY * 20}deg)`;
    }

    window.addEventListener('scroll', animateOnScroll, { passive: true });
    heroSection.addEventListener('mousemove', animateOnMouseMove);
});