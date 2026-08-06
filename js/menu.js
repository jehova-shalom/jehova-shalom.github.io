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

// Helper to ensure Supabase client is retrieved dynamically from window
function getSupabaseClient() {
    return window.supabaseClient || null;
}

async function loadLiveMenu(retries = 10) {
    const client = getSupabaseClient();

    // If Supabase client isn't ready yet, retry every 100ms
    if (!client && retries > 0) {
        setTimeout(() => loadLiveMenu(retries - 1), 100);
        return;
    }

    if (!client) {
        console.error("Critical Error: Supabase client is not initialized.");
        return;
    }

    try {
        // Fetch all items from Supabase that are available today
        const { data: menuItems, error } = await client
            .from('menu')
            .select('*')
            .eq('available', true);

        if (error) {
            console.error('Failed retrieving database data:', error);
            return;
        }

        const container = document.getElementById('mgrid');
        if (!container) {
            console.error("Container element '#mgrid' not found.");
            return;
        }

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
        (menuItems || []).forEach(item => {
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

    } catch (err) {
        console.error('Unexpected error loading menu:', err);
    }
}

function initHeartInteractions() {
    const heartBtns = document.querySelectorAll('.mhrt');
    heartBtns.forEach(heartBtn => {
        heartBtn.onclick = function() {
            const icon = this.querySelector('i');
            if (icon.classList.contains('far')) {
                icon.className = 'fas fa-heart';
                this.style.color = '#ff4757';
            } else {
                icon.className = 'far fa-heart';
                this.style.color = '';
            }
        };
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

// Global Event Listeners & Initial Load
document.addEventListener('DOMContentLoaded', () => {
    // Initial Menu Load
    loadLiveMenu();

    // Consolidated Click Listener (Quantity Buttons & Description Toggle)
    document.body.addEventListener('click', (event) => {
        // Quantity Plus
        if (event.target.classList.contains('mp-plus')) {
            const qtyContainer = event.target.closest('.mpqty');
            if (qtyContainer) {
                const qtyNumSpan = qtyContainer.querySelector('.mpqnum');
                let currentQty = parseInt(qtyNumSpan.textContent, 10) || 0;
                qtyNumSpan.textContent = currentQty + 1;
                updateGrandTotal();
            }
        }
        
        // Quantity Minus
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

        // Description Expand/Collapse Toggle
        if (event.target.classList.contains('mdesc-toggle')) {
            const btn = event.target;
            const desc = btn.previousElementSibling;
            if (desc) {
                desc.classList.toggle('expanded');
                btn.textContent = desc.classList.contains('expanded') ? 'Less' : 'More';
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