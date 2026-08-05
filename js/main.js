AOS.init({
    duration: 680,
    once: true,
    offset: 55
});

// Hide preloader once DOM and all assets (images, CSS) are fully loaded
window.addEventListener('load', function () {
  const loader = document.getElementById('page-loader');
  if (loader) {
    loader.classList.add('fade-out');
  }
});

/* NAVBAR SCROLL & ACTIVE LINK  */
window.addEventListener('scroll', function() {
    document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('btt').classList.toggle('show', window.scrollY > 300);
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

/*  SMOOTH SCROLL + MOBILE NAV CLOSE  */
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
                var bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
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


var searchOv = document.getElementById('searchOv');

document.getElementById('navSearchBtn').addEventListener('click', function() {
    searchOv.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(function() {
        document.getElementById('searchInput').focus();
    }, 220);
});

document.getElementById('searchClose').addEventListener('click', closeSearch);

// Close when clicking backdrop
searchOv.addEventListener('click', function(e) {
    if (e.target === searchOv) closeSearch();
});

function closeSearch() {
    searchOv.classList.remove('open');
    document.body.style.overflow = '';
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
            document.getElementById('menu').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);
    });
});

// Trending tags fill the search input
document.querySelectorAll('.sovtrend .ttag').forEach(function(t) {
    t.addEventListener('click', function() {
        document.getElementById('searchInput').value = this.textContent.trim();
        document.getElementById('searchInput').focus();
    });
});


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

// Category section cards â†’ scroll + filter
document.querySelectorAll('.catcard').forEach(function(card) {
    card.addEventListener('click', function() {
        var f = this.getAttribute('data-filter');
        window.scrollTo({
            top: document.getElementById('menu').offsetTop - 80,
            behavior: 'smooth'
        });
        setTimeout(function() {
            filterMenu(f);
        }, 480);
    });
});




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
    galIdx = i;
    var g = galData[i];
    document.getElementById('gpImg').setAttribute('src', g.img);
    document.getElementById('gpTitle').textContent = g.title;
    document.getElementById('gpDesc').innerHTML = g.desc;
    galPop.classList.add('open');
    document.body.style.overflow = 'hidden';
}

document.getElementById('gpClose').addEventListener('click', closeGal);
galPop.addEventListener('click', function(e) {
    if (e.target === this) closeGal();
});

function closeGal() {
    galPop.classList.remove('open');
    document.body.style.overflow = '';
}

document.getElementById('gpPrev').addEventListener('click', function() {
    openGal((galIdx - 1 + galData.length) % galData.length);
});
document.getElementById('gpNext').addEventListener('click', function() {
    openGal((galIdx + 1) % galData.length);
});

/*  ESC key closes everything */
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeSearch();
        closeGal();
        if (typeof $.magnificPopup !== 'undefined') $.magnificPopup.close();
    }
});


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
        640: {
            slidesPerView: 2
        },
        1024: {
            slidesPerView: 3
        }
    }
});




/*  NUMBER COUNTER ANIMATION*/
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

document.getElementById("ctcBtn").addEventListener("click", function(e) {
    e.preventDefault();

    const name = document.getElementById("custName").value.trim();
    const email = document.getElementById("custEmail").value.trim();
    const phone = document.getElementById("custPhone").value.trim() || "Not Provided";
    const subject = document.getElementById("custSubject").value;
    const message = document.getElementById("custMsg").value.trim();

    if (!name || !email || !message) {
        alert("Please fill out all required fields (*).");
        return;
    }

    // Helper function to escape characters so HTML string doesn't break Telegram
    function escapeHTML(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    const botToken = "8931891413:AAGzZ51reIrr0qks7CKQ15BAfd1 13A9DlgA"; // Kept your token safe
    const chatId = "1302819096";     // Make sure this is just numbers (e.g., 123456789)

    // Using stable HTML tags <b> instead of breaking markdown asterisks
    const textMessage = `<b>📩 New Website Inquiry!</b>\n\n` +
                        `<b>👤 Name:</b> ${escapeHTML(name)}\n` +
                        `<b>📧 Email:</b> ${escapeHTML(email)}\n` +
                        `<b>📞 Phone:</b> ${escapeHTML(phone)}\n` +
                        `<b>📌 Subject:</b> ${escapeHTML(subject)}\n\n` +
                        `<b>📝 Message:</b>\n${escapeHTML(message)}`;

    const sendButton = document.getElementById("ctcBtn");
    sendButton.disabled = true;
    sendButton.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;

    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

    fetch(telegramUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            chat_id: chatId,
            text: textMessage,
            parse_mode: "HTML" // Switched from Markdown to HTML
        })
    })
    .then(response => {
        if (response.ok) {
            document.getElementById("contactFormFields").style.display = "none";
            document.getElementById("ctcOk").style.display = "block";
        } else {
            // This reads the exact error reason from Telegram's server response log
            return response.json().then(errData => {
                throw new Error(`Telegram Error: ${errData.description}`);
            });
        }
    })
    .catch(error => {
        console.error("Error Details:", error);
        alert(error.message || "Something went wrong. Please try again later.");
        sendButton.disabled = false;
        sendButton.innerHTML = `<i class="fas fa-paper-plane"></i> Send Message`;
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const flipBtn = document.getElementById('flipCardBtn');
    const cardInner = document.getElementById('flipCardInner');

    if (flipBtn && cardInner) {
        flipBtn.addEventListener('click', () => {
            cardInner.classList.toggle('is-flipped');
            
            // Toggle button text depending on flip state
            if (cardInner.classList.contains('is-flipped')) {
                flipBtn.innerHTML = '<i class="fas fa-info-circle me-2"></i> View Contact Info';
            } else {
                flipBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i> Switch to Contact Form';
            }
        });
    }
});

window.addEventListener("load", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        console.error("GSAP or ScrollTrigger script missing.");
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
                start: "top 90%", // Triggers earlier so content reveals faster
                toggleActions: "play none none none" // Keeps content visible once scrolled past
            }
        });

        if (dot) {
            tl.from(dot, { scale: 0, duration: 0.3 });
        }

        if (leftContent && leftContent.children.length > 0) {
            tl.from(leftContent, { x: -30, opacity: 0, duration: 0.5 }, "-=0.15");
        }

        if (rightContent && rightContent.children.length > 0) {
            tl.from(rightContent, { x: 30, opacity: 0, duration: 0.5 }, "-=0.15");
        }
    });

    // Recalculate ScrollTrigger markers after fonts and images load
    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 200);
});

document.addEventListener('DOMContentLoaded', function () {
  const menuSection = document.getElementById('mgrid');
  const totalBox = document.querySelector('.total-summary-box');

  function checkVisibility() {
    if (!menuSection || !totalBox) return;

    const rect = menuSection.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;

    // 1. Top of menu section has entered the viewport
    const menuHasEntered = rect.top < windowHeight;

    // 2. Bottom of menu section is STILL visible on screen 
    // (Hides immediately when the bottom of menu section scrolls above the screen bottom)
    const menuHasNotEnded = rect.bottom +100 > windowHeight;

    // Show ONLY if the user is inside the bounds of the menu section
    if (menuHasEntered && menuHasNotEnded) {
      totalBox.classList.add('is-visible');
    } else {
      totalBox.classList.remove('is-visible');
    }
  }

  window.addEventListener('scroll', checkVisibility, { passive: true });
  window.addEventListener('resize', checkVisibility);
  
  // Initial check on page load
  checkVisibility();
});

document.addEventListener('DOMContentLoaded', function () {
  const heroSection = document.getElementById('hero');
  if (!heroSection) return;

  const foodCircle = heroSection.querySelector('.hcircle');
  const foodImg = heroSection.querySelector('.hcircle img');
  const cards = heroSection.querySelectorAll('.fcard');
  const titleText = heroSection.querySelector('.htitle');

  // --- 1. Scroll-Driven Animation ---
  function animateOnScroll() {
    const heroRect = heroSection.getBoundingClientRect();
    const heroHeight = heroSection.offsetHeight;

    if (heroRect.top <= 0 && heroRect.bottom >= 0) {
      const progress = Math.abs(heroRect.top) / heroHeight;

      // Rotate image continuously as user scrolls down
      if (foodImg) {
        foodImg.style.transform = `rotate(${progress * 45}deg) scale(${1 + progress * 0.1})`;
      }

      // Float cards upward at different staggered speeds
      cards.forEach((card, index) => {
        const speed = (index + 1) * 35;
        card.style.transform = `translateY(-${progress * speed}px)`;
        card.style.opacity = `${1 - progress * 0.8}`;
      });

      // Split header effect: slight shift
      if (titleText) {
        titleText.style.transform = `translateY(${progress * -15}px)`;
      }
    } else if (heroRect.top > 0) {
      // Reset position when at the top
      if (foodImg) foodImg.style.transform = 'rotate(0deg) scale(1)';
      cards.forEach(card => {
        card.style.transform = 'translateY(0px)';
        card.style.opacity = '1';
      });
      if (titleText) titleText.style.transform = 'translateY(0px)';
    }
  }

  // --- 2. Mouse Parallax/Tilt Effect ---
  function animateOnMouseMove(e) {
    if (!foodCircle) return;

    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;

    // Calculate normalized offset (-0.5 to 0.5)
    const offsetX = (clientX / innerWidth) - 0.5;
    const offsetY = (clientY / innerHeight) - 0.5;

    // Subtle 3D tilt on the dish container
    foodCircle.style.transform = `perspective(1000px) rotateY(${offsetX * 20}deg) rotateX(${-offsetY * 20}deg)`;
  }

  window.addEventListener('scroll', animateOnScroll, { passive: true });
  heroSection.addEventListener('mousemove', animateOnMouseMove);
});