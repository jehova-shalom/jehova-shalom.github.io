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

// Global Menu State
let rawMenuItems = [];
let currentPage = 1;
const cartQuantities = {}; // Persistent storage across pagination pages

// Get items per page based on viewport width
function getItemsPerPage() {
    return window.innerWidth < 768 ? 5 : 3;
}

async function loadLiveMenu(retries = 10) {
    const client = getSupabaseClient();

    if (!client && retries > 0) {
        setTimeout(() => loadLiveMenu(retries - 1), 100);
        return;
    }

    if (!client) {
        console.error("Critical Error: Supabase client is not initialized.");
        return;
    }

    try {
        const { data: menuItems, error } = await client
            .from('menu')
            .select('*')
            .eq('available', true);

        if (error) {
            console.error('Failed retrieving database data:', error);
            return;
        }

        rawMenuItems = menuItems || [];
        renderMenuPage(1);

    } catch (err) {
        console.error('Unexpected error loading menu:', err);
    }
}

// Render paginated menu items with smooth fade transition
function renderMenuPage(page = 1) {
    const container = document.getElementById('mgrid');
    if (!container) {
        console.error("Container element '#mgrid' not found.");
        return;
    }

    // 1. Get filtered items based on current active category and search input
    const activeFilter = document.querySelector('.filtbtn.active')?.getAttribute('data-f') || 'all';
    const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();

    const filteredItems = rawMenuItems.filter(item => {
        const itemCat = normalizeCat(item.cat);
        const matchesCat = (activeFilter === 'all' || itemCat === normalizeCat(activeFilter));

        const title = (item.title || '').toLowerCase();
        const desc = (item.desc || '').toLowerCase();
        const tags = (item.tags || '').toLowerCase();
        const matchesSearch = !searchTerm || title.includes(searchTerm) || desc.includes(searchTerm) || tags.includes(searchTerm);

        return matchesCat && matchesSearch;
    });

    // 2. Calculate Pagination Bounds
    const itemsPerPage = getItemsPerPage();
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
    currentPage = Math.min(Math.max(1, page), totalPages);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage);

    // 3. Smooth Fade-Out Transition
    container.style.transition = 'opacity 0.25s ease';
    container.style.opacity = '0';

    setTimeout(() => {
        const cardsBuffer = [];

        paginatedItems.forEach(item => {
            const dataCatAttr = normalizeCat(item.cat);
            const tagArray = item.tags ? item.tags.split(",") : [];

            const tagsHtml = tagArray
                .map(tag => `<span class="mptag">${escapeHtml(tag.trim())}</span>`)
                .join('');

            // Retrieve selected quantity from global cart state
            const currentQty = cartQuantities[item.title] || 0;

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

        if (cardsBuffer.length === 0) {
            container.innerHTML = `<div class="col-12 text-center py-5" style="color:#888;">No menu items found.</div>`;
        } else {
            container.innerHTML = cardsBuffer.join('');
        }

        renderPaginationControls(totalPages);
        container.style.opacity = '1';

        if (typeof initHeartInteractions === 'function') initHeartInteractions();
        
        // Recalculate and maintain Grand Total across page flips
        updateGrandTotal();
        
        if (typeof AOS !== 'undefined') AOS.refresh();

    }, 250);
}

// Render dynamic pagination buttons
function renderPaginationControls(totalPages) {
    let pagContainer = document.getElementById('menuPagination');
    
    if (!pagContainer) {
        const grid = document.getElementById('mgrid');
        if (!grid) return;
        pagContainer = document.createElement('div');
        pagContainer.id = 'menuPagination';
        pagContainer.style.cssText = 'display:flex; justify-content:center; align-items:center; gap:8px; margin-top:30px; margin-bottom:20px;';
        grid.parentNode.insertBefore(pagContainer, grid.nextSibling);
    }

    if (totalPages <= 1) {
        pagContainer.innerHTML = '';
        return;
    }

    let buttonsHtml = '';

    buttonsHtml += `
        <button class="mpag-btn ${currentPage === 1 ? 'disabled' : ''}" 
                onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
        buttonsHtml += `
            <button class="mpag-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                ${i}
            </button>
        `;
    }

    buttonsHtml += `
        <button class="mpag-btn ${currentPage === totalPages ? 'disabled' : ''}" 
                onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>
    `;

    pagContainer.innerHTML = buttonsHtml;
}

window.changePage = function(page) {
    renderMenuPage(page);
    const container = document.getElementById('menu-filer'); 
    const navElement = document.getElementById('nav');

    if (container && navElement) {
        const navHeight = navElement.offsetHeight;
        
        // Get where the container sits relative to the top of the whole page
        const containerTopPosition = container.getBoundingClientRect().top + window.scrollY;

        // Scroll the main window to the container, subtracting the nav height so it isn't blocked
        window.scrollTo({ 
        top: containerTopPosition - navHeight, 
        behavior: 'smooth' 
        }); 
    } 
};

function filterMenu(category) {
    document.querySelectorAll('.filtbtn').forEach(btn => {
        const btnCat = btn.getAttribute('data-f');
        if (normalizeCat(btnCat) === normalizeCat(category)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    renderMenuPage(1);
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

// Calculate total using rawMenuItems data + persistent cartQuantities object
function updateGrandTotal() {
    let total = 0;

    rawMenuItems.forEach(item => {
        const qty = cartQuantities[item.title] || 0;
        if (qty > 0) {
            let priceText = String(item.price || "0").replace(/[^\d.]/g, '');
            const price = parseFloat(priceText) || 0;
            total += price * qty;
        }
    });
    
    const grandTotalSpan = document.getElementById('grand-total');
    if (grandTotalSpan) {
        grandTotalSpan.textContent = `₹${total.toFixed(2)}`;
    }
}

// Global Event Listeners & Initial Load
document.addEventListener('DOMContentLoaded', () => {
    loadLiveMenu();

    let resizeTimer;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            const widthChanged = (lastWidth < 768 && window.innerWidth >= 768) || (lastWidth >= 768 && window.innerWidth < 768);
            if (widthChanged) {
                lastWidth = window.innerWidth;
                renderMenuPage(1);
            }
        }, 150);
    });

    // Consolidated Click Listener (Updates global cart state & current card UI)
    document.body.addEventListener('click', (event) => {
        const card = event.target.closest('.mcard');
        const itemTitle = card?.getAttribute('data-title');

        // Quantity Plus
        if (event.target.classList.contains('mp-plus') && itemTitle) {
            cartQuantities[itemTitle] = (cartQuantities[itemTitle] || 0) + 1;
            
            const qtyNumSpan = card.querySelector('.mpqnum');
            if (qtyNumSpan) qtyNumSpan.textContent = cartQuantities[itemTitle];
            
            updateGrandTotal();
        }
        
        // Quantity Minus
        if (event.target.classList.contains('mp-minus') && itemTitle) {
            if (cartQuantities[itemTitle] && cartQuantities[itemTitle] > 0) {
                cartQuantities[itemTitle] -= 1;
                
                const qtyNumSpan = card.querySelector('.mpqnum');
                if (qtyNumSpan) qtyNumSpan.textContent = cartQuantities[itemTitle];
                
                updateGrandTotal();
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

        // Category Filter Button Clicks
        const filterBtn = event.target.closest('.filtbtn');
        if (filterBtn) {
            const cat = filterBtn.getAttribute('data-f');
            if (cat) filterMenu(cat);
        }
    });

    // Real-Time Search Filter Functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                renderMenuPage(1);
            }, 200);
        });
    }
});