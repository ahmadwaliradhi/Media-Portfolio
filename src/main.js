const API_URL = "https://v1.appbackend.io/v1/rows/kofAfaVE3bd8";

// --- State Management ---
let state = {
  user: JSON.parse(localStorage.getItem("fotoyu_user")) || null, // null, or { name: '...', email: '...', role: 'photographer' | 'customer' }
  media: [],
  isLoading: false,
};

// --- Utilities ---
const saveUser = (user) => {
  state.user = user;
  if(user) {
    localStorage.setItem("fotoyu_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("fotoyu_user");
  }
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
};

// --- API Calls ---
const fetchMedia = async () => {
  try {
    state.isLoading = true;
    render(); // trigger loading state
    const response = await fetch(API_URL);
    const data = await response.json();
    state.media = data.data || [];
  } catch (error) {
    console.error("Failed to fetch media:", error);
  } finally {
    state.isLoading = false;
    render();
  }
};

const uploadMedia = async (payload) => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([payload]) // AppBackend expects an array
    });
    const result = await response.json();
    if(result.error) throw new Error(result.info);
    return true;
  } catch (error) {
    console.error("Failed to upload:", error);
    alert("Failed to upload media. Please try again.");
    return false;
  }
};

// --- Mock Auth ---
const handleMockGoogleLogin = () => {
  // Simulate network delay and Google Auth popup return
  setTimeout(() => {
    saveUser({
      name: "Demo User",
      email: "demo@example.com",
      avatar: "D",
      role: null // Not selected yet
    });
    render();
  }, 600);
};

// --- View Rendering Logic ---
const appContainer = document.getElementById("app");

const renderLoginView = () => `
  <div class="fullscreen-center">
    <div class="auth-card animate-fade-in">
      <h1 class="auth-title">Fotoyu<span class="font-serif">.</span></h1>
      <p class="auth-subtitle">The premium marketplace for exquisite photography.</p>
      
      <button class="google-btn stagger-1" onclick="handleMockGoogleLogin()">
        <img src="https://www.svgrepo.com/show/475656/google-color.svg" class="google-icon" alt="Google Logo"/>
        Sign in with Google
      </button>
      <p style="margin-top: 24px; font-size: 0.85rem; color: var(--color-text-secondary);" class="stagger-2">
        We rely on Google Accounts to ensure secure, seamless transactions.
      </p>
    </div>
  </div>
`;

const renderRoleSelectView = () => `
  <div class="fullscreen-center">
    <div class="auth-card animate-fade-in" style="max-width: 600px;">
      <h1 class="auth-title">Welcome, ${state.user.name.split(' ')[0]}</h1>
      <p class="auth-subtitle">How do you primarily plan to use Fotoyu?</p>
      
      <div class="role-grid">
        <div class="role-card stagger-1" onclick="selectRole('photographer')">
          <i class="ph ph-camera"></i>
          <span class="role-title">Photographer</span>
          <p style="font-size: 0.85rem; color: var(--color-text-secondary); text-align: center;">I want to showcase and sell my media portfolio.</p>
        </div>
        
        <div class="role-card stagger-2" onclick="selectRole('customer')">
          <i class="ph ph-shopping-bag"></i>
          <span class="role-title">Customer</span>
          <p style="font-size: 0.85rem; color: var(--color-text-secondary); text-align: center;">I want to browse and purchase premium media.</p>
        </div>
      </div>
    </div>
  </div>
`;

const renderNavbar = () => `
  <header class="navbar">
    <div class="logo-text">
      Fotoyu<span class="font-serif" style="color: var(--color-accent); font-size: 2rem; line-height: 0;">.</span>
    </div>
    <div class="nav-actions">
      ${state.user.role === 'customer' 
        ? `<span style="font-size: 0.9rem; font-weight: 500; color: var(--color-text-secondary);">Marketplace</span>` 
        : ``
      }
      <div class="user-profile">
        <div class="user-avatar">${state.user.avatar}</div>
        <span style="display: none;">${state.user.name}</span>
        <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.8rem;" onclick="logout()">Logout</button>
      </div>
    </div>
  </header>
`;

const renderDashboardView = () => `
  ${renderNavbar()}
  <main class="main-wrapper animate-fade-in">
    <div class="view-header">
      <h1 class="view-title">Studio Dashboard</h1>
      <p class="view-subtitle">Upload new work and manage your premium portfolio.</p>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: var(--spacing-xxl); margin-top: var(--spacing-xl);">
      
      <!-- Upload Section -->
      <div>
        <div style="background: white; padding: var(--spacing-xl); border-radius: var(--border-radius); box-shadow: var(--shadow-sm); position: sticky; top: 100px;">
          <h2 style="margin-bottom: var(--spacing-md); font-size: 1.5rem;">New Upload</h2>
          
          <form id="uploadForm">
            <div class="form-group">
              <label class="form-label">Title</label>
              <input type="text" id="p_title" class="form-control" placeholder="e.g. Midnight in Tokyo" required/>
            </div>
            
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea id="p_desc" class="form-control" placeholder="Tell the story behind this shot..." required></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Price (USD)</label>
              <input type="number" id="p_price" class="form-control" placeholder="49.99" min="0" step="0.01" required/>
            </div>
            
            <div class="form-group">
              <label class="form-label">Media File</label>
              <div class="file-drop-area" id="dropArea" onclick="document.getElementById('p_file').click()">
                <i class="ph ph-upload-simple" style="font-size: 2rem; color: var(--color-text-secondary); margin-bottom: 8px; display: block;"></i>
                <span id="fileLabel" style="color: var(--color-text-secondary);">Click or drag image to upload</span>
                <input type="file" id="p_file" class="file-input" accept="image/*" required onchange="updateFileLabel(this)"/>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: var(--spacing-md);" id="uploadBtn">Publish Work</button>
          </form>
        </div>
      </div>

      <!-- Portfolio Gallery -->
      <div>
        <h2 style="margin-bottom: var(--spacing-md); font-size: 1.5rem;">Your Portfolio</h2>
        ${state.isLoading ? '<div class="loader-container"><span class="loader"></span></div>' : `
          <div class="photo-grid" style="columns: 2 250px;">
            ${state.media.filter(m => m.photographer_email === state.user.email).map((item, index) => `
              <div class="photo-card stagger-${(index % 3) + 1}">
                <img src="${item.image}" alt="${item.title}" class="photo-img loading" onload="this.classList.remove('loading')" />
                <div class="photo-price">${formatPrice(item.price || 0)}</div>
                <div class="photo-overlay">
                  <div class="photo-info">
                    <span class="photo-title">${item.title}</span>
                  </div>
                </div>
              </div>
            `).join('')}
            ${state.media.filter(m => m.photographer_email === state.user.email).length === 0 ? `
              <div class="empty-state">
                <i class="ph ph-camera-slash"></i>
                <p>Your portfolio is empty. Upload your first piece!</p>
              </div>
            ` : ''}
          </div>
        `}
      </div>

    </div>
  </main>
`;

const renderMarketplaceView = () => `
  ${renderNavbar()}
  <main class="main-wrapper animate-fade-in">
    <div class="view-header">
      <h1 class="view-title">Discover Premium <span class="font-serif">Media.</span></h1>
      <p class="view-subtitle">Curated content from world-class photographers, available for instant purchase.</p>
    </div>
    
    ${state.isLoading ? '<div class="loader-container"><span class="loader"></span></div>' : `
      <div class="photo-grid">
        ${state.media.map((item, index) => {
          // Fallback image if corrupted base64, usually not needed if controlled, but safe
          const imgSrc = item.image && item.image.length > 100 ? item.image : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&q=80'; 
          return `
          <div class="photo-card stagger-${(index % 3) + 1}" onclick='openModal(${JSON.stringify(item).replace(/'/g, "&#39;")})'>
            <img src="${imgSrc}" loading="lazy" alt="${item.title}" class="photo-img loading" onload="this.classList.remove('loading')"/>
            <div class="photo-price">${formatPrice(item.price || 0)}</div>
            <div class="photo-overlay">
              <div class="photo-info">
                <span class="photo-title">${item.title}</span>
                <span class="photo-author"><i class="ph-fill ph-camera"></i> ${item.photographer || 'Unknown Artist'}</span>
              </div>
            </div>
          </div>
        `}).join('')}
      </div>
      ${state.media.length === 0 && !state.isLoading ? `
        <div class="empty-state">
          <i class="ph ph-image"></i>
           <p>No media available in the marketplace yet.</p>
        </div>
      ` : ''}
    `}
  </main>
`;

// --- Actions & Event Handlers ---
window.handleMockGoogleLogin = handleMockGoogleLogin;

window.logout = () => {
  saveUser(null);
  render();
};

window.selectRole = (role) => {
  const updatedUser = { ...state.user, role };
  saveUser(updatedUser);
  if(role === 'photographer' || role === 'customer') {
    fetchMedia(); // Fetch data when entering the main apps
  } else {
    render();
  }
};

window.updateFileLabel = (input) => {
  const label = document.getElementById("fileLabel");
  if (input.files && input.files[0]) {
    label.textContent = input.files[0].name;
    label.style.color = "var(--color-text-primary)";
  } else {
    label.textContent = "Click or drag image to upload";
  }
};

window.openModal = (item) => {
  const modalHTML = `
    <div class="modal-overlay" id="purchaseModal" onclick="closeModal(event)">
      <div class="modal-content animate-fade-in" onclick="event.stopPropagation()">
        <button class="modal-close" onclick="closeModal()"><i class="ph ph-x" style="font-weight:bold;"></i></button>
        
        <div class="modal-image-container">
          <img src="${item.image}" alt="${item.title}" class="modal-image"/>
        </div>
        
        <div class="modal-details">
          <h3>${item.title}</h3>
          <p style="color: var(--color-text-secondary); display:flex; align-items:center; gap: 6px;">
            <i class="ph-fill ph-camera"></i> Captured by ${item.photographer || 'Unknown'}
          </p>
          
          <div class="modal-description">
            <p>${item.description}</p>
          </div>
          
          <div style="border-top: 1px solid var(--color-border); padding-top: var(--spacing-md); margin-bottom: var(--spacing-lg);">
            <p style="font-size: 0.9rem; color: var(--color-text-secondary); text-transform:uppercase; letter-spacing: 1px; font-weight: 600;">Pricing</p>
            <div class="photo-details-price">${formatPrice(item.price || 0)}</div>
            <p style="font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 4px;">Standard Digital License. High-Res Download without watermark.</p>
          </div>
          
          <button class="btn btn-accent" style="width: 100%; padding: 14px; font-size: 1.1rem; justify-content: center;" onclick="mockPurchase()">
            <i class="ph ph-shopping-cart"></i> Acquire Media
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  document.body.style.overflow = 'hidden'; // prevent scrolling
};

window.closeModal = (e) => {
  if (e && e.target.id !== 'purchaseModal' && !e.target.closest('.modal-close')) return;
  const modal = document.getElementById("purchaseModal");
  if(modal) modal.remove();
  document.body.style.overflow = 'auto'; // restore scrolling
};

window.mockPurchase = () => {
  const modalContent = document.querySelector('.modal-content');
  if(!modalContent) return;
  
  modalContent.innerHTML = `
    <div style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding: 60px 20px; text-align: center;">
      <div class="success-checkmark"><i class="ph ph-check" style="font-weight: bold;"></i></div>
      <h3 style="font-size: 2rem; margin-bottom: 8px;">Purchase Successful!</h3>
      <p style="color: var(--color-text-secondary); font-size: 1.1rem; margin-bottom: 32px;">The high-resolution media has been sent to ${state.user.email}</p>
      <button class="btn btn-outline" onclick="closeModal()">Continue Browsing</button>
    </div>
  `;
};

// Form handling logic for Photographer dashboard
const attachFormListener = () => {
  const form = document.getElementById("uploadForm");
  if(!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("uploadBtn");
    
    const title = document.getElementById("p_title").value;
    const desc = document.getElementById("p_desc").value;
    const price = document.getElementById("p_price").value;
    const fileInput = document.getElementById("p_file");
    const file = fileInput.files[0];
    
    if(!file) return alert("Please select an image");
    
    // File size check (AppBackend might reject huge base64 strings)
    if(file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2MB.");
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="loader" style="width: 20px; height: 20px; border-width: 3px; margin: 0; display: inline-block;"></span>';

    const reader = new FileReader();
    reader.onload = async () => {
      const payload = {
        title: title,
        description: desc,
        price: parseFloat(price),
        photographer: state.user.name,
        photographer_email: state.user.email,
        image: reader.result
      };

      const success = await uploadMedia(payload);
      if(success) {
        form.reset();
        document.getElementById("fileLabel").textContent = "Click or drag image to upload";
        await fetchMedia(); // Re-render gallery
      } else {
        btn.disabled = false;
        btn.textContent = 'Publish Work';
      }
    };
    reader.readAsDataURL(file);
  });
};

// --- Core Render Loop ---
const render = () => {
  if (!state.user) {
    appContainer.innerHTML = renderLoginView();
    return;
  }
  
  if (!state.user.role) {
    appContainer.innerHTML = renderRoleSelectView();
    return;
  }

  if (state.user.role === 'photographer') {
    appContainer.innerHTML = renderDashboardView();
    attachFormListener();
  } else if (state.user.role === 'customer') {
    appContainer.innerHTML = renderMarketplaceView();
  }
};

// --- Initialization ---
const init = () => {
  if(state.user && state.user.role) {
    fetchMedia();
  } else {
    render();
  }
};

init();
