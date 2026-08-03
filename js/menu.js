// Connect to your Supabase Project
const SUPABASE_URL = 'https://obymshlkusqcpbjntvck.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_bhfbBdHHr2xXHJvXg8H1xg_lpEgJ2uH';

let _supabase;

// Force browser to wait until all external CDN scripts are fully downloaded
window.addEventListener('load', () => {
    if (typeof supabase !== 'undefined') {
        _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        loadLiveMenu();
    } else {
        console.error("Critical Error: The Supabase CDN script failed to load. Check your index file script order.");
    }
});

// Utility helper to escape HTML special characters for security
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Normalizer helper so "snack" & "snacks", "drink" & "drinks" match reliably
function normalizeCat(cat) {
    if (!cat) return 'all';
    let c = cat.toLowerCase().trim();
    if (c === 'snacks') return 'snack';
    if (c === 'drinks') return 'drink';
    return c;
}

async function loadLiveMenu() {
    if (!_supabase) return;

    // Fetch all items from Supabase that are available today
    const { data: menuItems, error } = await _supabase
        .from('menu')
        .select('*')
        .eq('available', true);

    if (error) return console.error('Failed retrieving database data:', error);

    const container = document.getElementById('mgrid');
    if (!container) return console.error("Container element '#mgrid' not found.");

    // Preserve current item quantities if re-rendering dynamically
    const existingQuantities = {};
    container.querySelectorAll('.mcard').forEach(card => {
        const title = card.getAttribute('data-title');
        const qty = card.querySelector('.mpqnum')?.textContent || '0';
        if (title && qty !== '0') {
            existingQuantities[title] = qty;
        }
    });

    const cardsBuffer = [];

    // Loop and generate markup cards
    menuItems.forEach(item => {
        const dataCatAttr = normalizeCat(item.cat);
        const tagArray = item.tags ? item.tags.split(",") : [];

        // Build tags markup
        const tagsHtml = tagArray
            .map(tag => `<span class="mptag">${escapeHtml(tag.trim())}</span>`)
            .join('');

        // Retain quantity if it existed, otherwise default to 0
        const currentQty = existingQuantities[item.title] || '0';

        const cardMarkup = `
            <div class="col-sm-6 col-lg-4 mwrap" data-c="${escapeHtml(dataCatAttr)}" data-aos="fade-up">
                  <div class="mcard"
                       data-img="${escapeHtml(item.img)}"
                       data-title="${escapeHtml(item.title)}"
                       data-cat="${escapeHtml(item.cat)}"
                       data-price="${escapeHtml(item.price)}" 
                       data-old="${escapeHtml(item.old || '')}"
                       data-rating="${escapeHtml(item.rating)}" 
                       data-reviews="${escapeHtml(item.reviews)}"
                       data-cal="${escapeHtml(item.cal)}" 
                       data-time="${escapeHtml(item.time)}"
                       data-desc="${escapeHtml(item.desc)}"
                       data-tags="${escapeHtml(item.tags)}">
                     <div class="mimg">
                        <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}"/>
                        <div class="mbdg hot"><i class="fas fa-star"></i> Hot</div>
                        <div class="mhrt"><i class="far fa-heart"></i></div>
                     </div>
                     <div class="mbody">
                        <div class="mcat">${escapeHtml(item.cat)}</div>
                        <div class="mtit">${escapeHtml(item.title)}</div>
                        <div class="mdesc">${escapeHtml(item.desc)}</div>
                        <span class="mdesc-toggle">More</span>
                        <div class="mptags">${tagsHtml}</div>
                        <div class="mfoot">
                           <div>
                              <div class="mprice">₹
                                 ${escapeHtml(item.price)} 
                                 ${item.old ? `<small>${escapeHtml(item.old)}</small>` : ''}
                              </div>
                              <div class="mstars">
                                 <i class="fas fa-star"></i> ${escapeHtml(item.rating)}
                                 <span style="color:#bbb;font-size:.7rem;">(${escapeHtml(item.reviews)})</span>
                              </div>
                           </div>
                           <div class="mpqty">
                              <button class="mpqbtn mp-minus">-</button>
                              <span class="mpqnum">${currentQty}</span>
                              <button class="mpqbtn mp-plus">+</button>
                              <span style="font-size:.82rem;color:#aaa;margin-left:9px;">portion</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
        `;
        cardsBuffer.push(cardMarkup);
    });
    document.addEventListener('click', function (e) {
        if (e.target && e.target.classList.contains('mdesc-toggle')) {
            const btn = e.target;
            const desc = btn.previousElementSibling;

            if (desc) {
            desc.classList.toggle('expanded');
            btn.textContent = desc.classList.contains('expanded') ? 'Less' : 'More';
            }
        }
    });

    // Render all items in one DOM operation
    container.innerHTML = cardsBuffer.join('');

    // Re-apply active category filter if defined
    const activeFilter = document.querySelector('.filtbtn.active')?.getAttribute('data-f') || 'all';
    if (typeof filterMenu === 'function') {
        filterMenu(activeFilter);
    }

    // Initialise Heart Buttons
    if (typeof initHeartInteractions === 'function') {
        initHeartInteractions();
    }
    
    // Initialise Price Math
    if (typeof updateGrandTotal === 'function') {
        updateGrandTotal();
    }
    
    // Refresh Animations (AOS)
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

function initHeartInteractions() {
    const heartBtns = document.querySelectorAll('.mhrt');
    heartBtns.forEach(heartBtn => {
        heartBtn.addEventListener('click', function() {
            const icon = this.querySelector('i');
            if (icon.classList.contains('far')) {
                icon.className = 'fas fa-heart';
                this.style.color = '#ff4757';
            } else {
                icon.className = 'far fa-heart';
                this.style.color = '';
            }
        });
    });
}

function updateGrandTotal() {
    let total = 0;
    
    document.querySelectorAll('.mcard').forEach(card => {
        let priceText = card.getAttribute('data-price') || "0";
        priceText = priceText.replace(/[^\d.]/g, ''); 
        const price = parseFloat(priceText) || 0;
        
        const qtySpan = card.querySelector('.mpqnum');
        const quantity = qtySpan ? parseInt(qtySpan.textContent, 10) : 0;
        
        total += price * quantity;
    });
    
    const grandTotalSpan = document.getElementById('grand-total');
    if (grandTotalSpan) {
        grandTotalSpan.textContent = `₹${total.toFixed(2)}`;
    }
}

// Global Quantity Click Listener
document.addEventListener('DOMContentLoaded', () => {
    document.body.addEventListener('click', (event) => {
        if (event.target.classList.contains('mp-plus')) {
            const qtyContainer = event.target.closest('.mpqty');
            if (qtyContainer) {
                const qtyNumSpan = qtyContainer.querySelector('.mpqnum');
                let currentQty = parseInt(qtyNumSpan.textContent, 10) || 0;
                qtyNumSpan.textContent = currentQty + 1;
                updateGrandTotal();
            }
        }
        
        if (event.target.classList.contains('mp-minus')) {
            const qtyContainer = event.target.closest('.mpqty');
            if (qtyContainer) {
                const qtyNumSpan = qtyContainer.querySelector('.mpqnum');
                let currentQty = parseInt(qtyNumSpan.textContent, 10) || 0;
                if (currentQty > 0) {
                    qtyNumSpan.textContent = currentQty - 1;
                    updateGrandTotal();
                }
            }
        }
    });

    // Real-Time Search Filter Functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase().trim();
            document.querySelectorAll('.mwrap').forEach(wrapper => {
                const card = wrapper.querySelector('.mcard');
                const title = (card?.getAttribute('data-title') || '').toLowerCase();
                const desc = (card?.getAttribute('data-desc') || '').toLowerCase();
                const tags = (card?.getAttribute('data-tags') || '').toLowerCase();

                if (!term || title.includes(term) || desc.includes(term) || tags.includes(term)) {
                    wrapper.classList.remove('gone');
                    wrapper.style.opacity = '1';
                } else {
                    wrapper.classList.add('gone');
                }
            });
        });
    }
});