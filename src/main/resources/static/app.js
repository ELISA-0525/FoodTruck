const BASE_URL = "http://localhost:8080"; 

const api = {
  menu: `${BASE_URL}/menudb`,
  customer: `${BASE_URL}/api/customerdb`,
  order: `${BASE_URL}/api/orderdb`,
  location: `${BASE_URL}/api/locationdb`
};

const state = {
  menu: [],
  customers: [],
  orders: [],
  ingredients: [],
  location: null,
  cart: [],
  editingCustomerId: null,
  editingMenuId: null,
  customerSearchQuery: null // Track lookup execution state (null = unsearched)
};

const money = value => `LKR ${Number(value || 0).toFixed(2)}`;
const qs = selector => document.querySelector(selector);
const qsa = selector => [...document.querySelectorAll(selector)];

function toast(message, type = "success") {
  const node = qs("#toast");
  if (!node) return;
  node.textContent = message;
  node.className = "show";
  node.style.backgroundColor = type === "error" ? "#dc3545" : "#323232";
  setTimeout(() => node.className = "", 2800);
}

function setMessage(selector, message, type = "success") {
  const node = qs(selector);
  if (!node) return;
  node.textContent = message;
  node.style.color = type === "error" ? "#dc3545" : "#28a745";
}

function buttonBusy(button, isBusy, text) {
  if (!button) return;
  if (isBusy) {
    button.dataset.originalText = button.textContent;
    button.textContent = text;
    button.disabled = true;
    return;
  }
  button.textContent = button.dataset.originalText || button.textContent;
  button.disabled = false;
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Server error: ${response.status}`);
  }
  const type = response.headers.get("content-type") || "";
  return type.includes("application/json") ? response.json() : response.text();
}

async function loadData() {
  try {
    const [menu, customers, orders, ingredients, location] = await Promise.all([
      request(`${api.menu}/getMenuItems`).catch(() => []),
      request(`${api.customer}/getCustomers`).catch(() => []),
      request(`${api.order}/getOrders`).catch(() => []),
      request(`${api.menu}/getIngredients`).catch(() => []),
      request(`${api.location}/getLocation`).catch(() => null)
    ]);

    Object.assign(state, { menu, customers, orders, ingredients, location });
    render();
  } catch (err) {
    console.error("System sync failed", err);
    render();
  }
}

function render() {
  renderLocation();
  renderSelects();
  renderMenu();
  renderOwnerMenu();
  renderOrders();
  renderIngredients();
  renderCartView();
  renderCustomerManagementList();
  updateTotal();
}

function renderLocation() {
  const address = qs("#current-location");
  const coords = qs("#current-coords");
  if (!address) return;
  
  if (!state.location || !state.location.address) {
    address.textContent = "No active location configured";
    if (coords) coords.textContent = "";
    const locForm = qs("#location-form");
    if (locForm && !locForm.dataset.userTyping) {
      locForm.reset();
    }
    return;
  }
  address.textContent = state.location.address;
  if (coords) coords.textContent = `(${state.location.lat}, ${state.location.lng})`;
  
  const form = qs("#location-form");
  if (form && !form.dataset.userTyping) {
    form.elements.address.value = state.location.address || "";
    form.elements.lat.value = state.location.lat || "";
    form.elements.lng.value = state.location.lng || "";
  }
}

function renderSelects() {
  const custSelect = qs('select[name="cid"]');
  const menuSelect = qs("#menuItemSelect");
  const ingSelect = qs('#ingredient-form select[name="mid"]');

  if (custSelect) {
    custSelect.innerHTML = state.customers.length 
      ? state.customers.map(c => `<option value="${c.cid || c.id}">${c.firstname} ${c.lastname}</option>`).join("")
      : `<option value="">No registered profiles</option>`;
  }
  if (menuSelect) {
    menuSelect.innerHTML = state.menu.length
      ? state.menu.map(item => {
          const id = item.mid || item.id;
          const available = item.available !== false && item.isAvailable !== false;
          return `<option value="${id}" ${available ? "" : "disabled"}>${item.name} - ${money(item.price)}</option>`;
        }).join("")
      : `<option value="">No menu choices registered</option>`;
  }
  if (ingSelect) {
    ingSelect.innerHTML = state.menu.map(item => `<option value="${item.mid || item.id}">${item.name}</option>`).join("");
  }
}

function renderMenu() {
  const list = qs("#menu-list");
  if (!list) return;
  if (!state.menu.length) {
    list.innerHTML = `<div class="panel">The menu grid is currently empty.</div>`;
    return;
  }
  list.innerHTML = state.menu.map(item => {
    const available = item.available !== false && item.isAvailable !== false;
    return `
      <article class="menu-card" style="border: 1px solid #dee2e6; padding: 15px; border-radius: 6px; background: white; opacity: ${available ? 1 : 0.5};">
        <div style="font-size: 24px; margin-bottom: 5px;">${item.emoji || "🍜"}</div>
        <strong style="display:block; font-size:16px;">${item.name}</strong>
        <p style="font-size: 13px; color: #6c757d; margin: 4px 0 8px 0;">${item.description || "Fresh street food"}</p>
        <span style="font-weight: bold; color: #212529;">${money(item.price)} ${available ? "" : " (Out of stock)"}</span>
      </article>
    `;
  }).join("");
}

function renderOwnerMenu() {
  const list = qs("#owner-menu-list");
  if (!list) return;
  if (!state.menu.length) {
    list.innerHTML = `<small style="color:#6c757d; padding:5px; display:block;">No registered options available.</small>`;
    return;
  }
  list.innerHTML = state.menu.map(item => {
    const id = item.mid || item.id;
    return `
      <div class="list-row" style="border: 1px solid #dee2e6; padding: 12px; margin-bottom: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; background: white;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 24px;">${item.emoji || "🍜"}</span>
          <div>
            <strong>${item.name}</strong> <small style="color:#6c757d; margin-left:5px;">(${item.category})</small><br>
            <small style="font-weight:bold; color:#212529;">${money(item.price)}</small>
          </div>
        </div>
        <div>
          <button data-edit-menu="${id}" style="background: #ffc107; color: black; border: none; padding: 4px 10px; border-radius: 4px; font-size: 12px; cursor: pointer; margin-right: 5px;">Edit</button>
          <button data-delete-menu="${id}" style="background: #dc3545; color: white; border: none; padding: 4px 10px; border-radius: 4px; font-size: 12px; cursor: pointer;">Delete</button>
        </div>
      </div>
    `;
  }).join("");
}

// 👥 DYNAMIC SEARCH-LOOKUP CUSTOMER PANEL ENGINE
function renderCustomerManagementList() {
  const container = qs("#customers-management-list");
  if (!container) return;
  
  // State 1: No lookup has been triggered yet
  if (state.customerSearchQuery === null) {
    container.innerHTML = `<small style="color: #6c757d; display: block; text-align: center; padding: 10px; border: 1px dashed #eee;">Use the search input block above to locate your tracking record profile.</small>`;
    return;
  }
  
  // State 2: Filter match query evaluation (Case-Insensitive Lookup)
  const matches = state.customers.filter(c => 
    (c.firstname || "").toLowerCase().includes(state.customerSearchQuery.toLowerCase())
  );
  
  // State 3: Zero results feedback route
  if (!matches.length) {
    container.innerHTML = `<small style="color: #dc3545; font-weight: 600; display: block; text-align: center; padding: 10px;">No match records located under the first name "${state.customerSearchQuery}". Please check your spelling or register below.</small>`;
    return;
  }
  
  // State 4: Match confirmed -> Reveal edit layout buttons securely
  container.innerHTML = matches.map(c => {
    const id = c.cid || c.id;
    return `
      <div class="list-row" style="border: 1px solid #dee2e6; padding: 12px; margin-bottom: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <div>
          <strong style="color: #212529;">${c.firstname} ${c.lastname}</strong><br>
          <small style="color:#6c757d;">${c.email} · ${c.phoneno || 'No Contact Number Added'}</small>
        </div>
        <div>
          <button data-edit-customer="${id}" style="background-color: #ffc107; color: black; border: none; padding: 6px 14px; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 600;">Edit Details</button>
        </div>
      </div>
    `;
  }).join("");
}

function renderOrders() {
  const filterNode = qs("#status-filter");
  const list = qs("#orders-list");
  if (!list) return;

  const filter = filterNode ? filterNode.value : "";
  const orders = filter ? state.orders.filter(o => o.status === filter) : state.orders;

  if (!orders.length) {
    list.innerHTML = `<small style="color:#6c757d; padding: 5px; display:block;">No orders tracked.</small>`;
    return;
  }

  list.innerHTML = orders.map(order => {
    const id = order.oid || order.id;
    const status = (order.status || "pending").toLowerCase();
    let actionButtons = "";
    
    if (status === "pending" || status === "accepted") {
      actionButtons = `
        <button data-status="accepted" data-order="${id}" ${status === "accepted" ? "disabled" : ""} style="background-color: #28a745; color: white; margin-right: 5px;">Accept</button>
        <button data-status="ready" data-order="${id}" style="background-color: #17a2b8; color: white;">Ready</button>
      `;
    } else if (status === "ready") {
      actionButtons = `<button data-status="done" data-order="${id}" style="background-color: #007bff; color: white;">Done</button>`;
    } else {
      actionButtons = `<small style="color:#28a745; font-weight:bold;">Completed ✓</small>`;
    }

    return `
      <article class="list-row" style="border: 1px solid #dee2e6; padding: 12px; margin-bottom: 10px; border-radius: 6px; background: white;">
        <strong>#${id} ${order.menuItem?.name || "Food Item"} x ${order.quantity}</strong><br>
        <small style="color: #6c757d;">${order.customer?.firstname || "Guest"} · ${money(order.totalprice || order.totalPrice)} · Status: <strong>${order.status}</strong></small>
        <div class="row-actions" style="margin-top: 8px;">
          ${actionButtons}
          <button class="danger" data-delete-order="${id}" style="background-color: #dc3545; color: white; margin-left: 5px;">Delete</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderIngredients() {
  const list = qs("#ingredients-list");
  if (!list) return;
  if (!state.ingredients.length) {
    list.innerHTML = `<small style="color:#6c757d; padding:5px; display:block;">No materials mapped.</small>`;
    return;
  }
  list.innerHTML = state.ingredients.map(ing => {
    const id = ing.iid || ing.id;
    const isAvailable = ing.inStock === true || ing.inStock === "true";
    
    return `
      <article class="list-row" style="border: 1px solid #dee2e6; padding: 12px; margin-bottom: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; background: ${isAvailable ? 'white' : '#f8d7da'}; opacity: ${isAvailable ? 1 : 0.85}; transition: all 0.2s ease;">
        <div>
          <strong style="color: ${isAvailable ? '#212529' : '#721c24'};">${ing.name}</strong>
          ${!isAvailable ? '<span style="background-color: #dc3545; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; margin-left: 8px; font-weight: bold;">OUT OF STOCK</span>' : ''}<br>
          <small style="color:#6c757d;">Linked to: ${ing.menuItem?.name || "Linked Item"}</small>
        </div>
        <button data-stock="${id}" data-value="${!isAvailable}" style="background-color: ${isAvailable ? '#6c757d' : '#28a745'}; color: white; font-size: 12px; padding: 6px 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: 600;">
          ${isAvailable ? "Mark Out" : "Mark In"}
        </button>
      </article>
    `;
  }).join("");
}

function renderCartView() {
  const listContainer = qs("#cartItemsList");
  if (!listContainer) return;

  if (state.cart.length === 0) {
    listContainer.innerHTML = '<li style="color: #888; font-size: 13px; text-align: center; list-style: none; padding:10px 0;">No items added yet</li>';
    return;
  }

  listContainer.innerHTML = state.cart.map((item, index) => `
    <li style="display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px dashed #eee; font-size: 14px; list-style: none;">
      <span><strong>${item.name}</strong> x ${item.quantity}</span>
      <div>
        <span style="color: #6c757d; margin-right: 10px;">${money(item.price)}</span>
        <button type="button" data-remove-cart="${index}" style="padding: 2px 6px; font-size: 11px; background-color: #dc3545; color: white; border: none; border-radius: 3px; cursor: pointer;">×</button>
      </div>
    </li>
  `).join("");
}

function updateTotal() {
  let total = 0;
  if (state.cart.length > 0) {
    total = state.cart.reduce((sum, item) => sum + item.price, 0);
  } else {
    const midSelect = qs("#menuItemSelect");
    const qtyInput = qs("#itemQuantity");
    if (midSelect && qtyInput) {
      const targetId = Number(midSelect.value);
      const item = state.menu.find(m => (m.mid || m.id) === targetId);
      total = item ? item.price * Number(qtyInput.value || 1) : 0;
    }
  }
  const totalNode = qs("#displayTotal");
  if (totalNode) totalNode.textContent = Number(total).toFixed(2);
}

function clearCustomerEdit() {
  state.editingCustomerId = null;
  state.customerSearchQuery = null; // Flush validation metrics
  
  const searchInput = qs("#customer-search-input");
  if (searchInput) searchInput.value = "";

  const form = qs("#customer-form");
  if (form) {
    form.reset();
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save customer";
  }
}

function clearMenuEdit() {
  state.editingMenuId = null;
  const form = qs("#menu-form");
  if (form) {
    form.reset();
    const title = qs("#menu-form-title");
    const submitBtn = qs("#menu-submit-btn");
    const cancelBtn = qs("#cancel-menu-edit");
    if (title) title.textContent = "Add menu item";
    if (submitBtn) submitBtn.textContent = "Add item";
    if (cancelBtn) cancelBtn.style.display = "none";
  }
}

function bindEvents() {
  qsa(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      qsa(".tab").forEach(item => item.classList.remove("active"));
      qsa(".view").forEach(item => item.classList.remove("active-view"));
      tab.classList.add("active");
      const target = qs(`#${tab.dataset.tab}`);
      if (target) target.classList.add("active-view");
    });
  });

  // 🔍 ATTACH CUSTOMER FIRST NAME LOOKUP EVENT RUNTIME
  const customerSearchBtn = qs("#customer-search-btn");
  if (customerSearchBtn) {
    customerSearchBtn.addEventListener("click", () => {
      const inputField = qs("#customer-search-input");
      const value = inputField ? inputField.value.trim() : "";
      
      if (!value) {
        toast("Please provide a first name context to search!", "error");
        return;
      }
      
      state.customerSearchQuery = value;
      renderCustomerManagementList();
    });
  }

  const locForm = qs("#location-form");
  if (locForm) {
    locForm.addEventListener("input", () => locForm.dataset.userTyping = "true");
  }

  const cancelMenuBtn = qs("#cancel-menu-edit");
  if (cancelMenuBtn) cancelMenuBtn.addEventListener("click", clearMenuEdit);

  const refreshCust = qs("#refresh-customer");
  const refreshOwn = qs("#refresh-owner");
  const statusFilter = qs("#status-filter");
  const midSelect = qs("#menuItemSelect");
  const qtyInput = qs("#itemQuantity");

  if (refreshCust) refreshCust.addEventListener("click", loadData);
  if (refreshOwn) refreshOwn.addEventListener("click", loadData);
  if (statusFilter) statusFilter.addEventListener("change", renderOrders);
  if (midSelect) midSelect.addEventListener("change", updateTotal);
  if (qtyInput) qtyInput.addEventListener("input", updateTotal);

  const addToCartBtn = qs("#addToCartBtn");
  if (addToCartBtn) {
    addToCartBtn.addEventListener("click", () => {
      const midSel = qs("#menuItemSelect");
      const qInp = qs("#itemQuantity");
      if (!midSel || !midSel.value) return;

      const targetId = Number(midSel.value);
      const item = state.menu.find(m => (m.mid || m.id) === targetId);
      if (!item) return;

      const qty = Math.max(1, parseInt(qInp.value || 1));
      state.cart.push({ mid: targetId, name: item.name, quantity: qty, price: item.price * qty });
      if (qInp) qInp.value = 1;
      renderCartView();
      updateTotal();
    });
  }

  const placeOrderBtn = qs("#placeOrderBtn");
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener("click", async () => {
      const custSelect = qs('select[name="cid"]');
      const midSel = qs("#menuItemSelect");
      const qInp = qs("#itemQuantity");
      
      if (!custSelect || !custSelect.value) {
        toast("Please choose or save a profile first!", "error");
        return;
      }

      const checkoutItems = state.cart.length > 0 ? state.cart : [{
        mid: Number(midSel.value),
        quantity: Number(qInp.value || 1)
      }];

      try {
        buttonBusy(placeOrderBtn, true, "Processing...");
        const targetCustomerId = Number(custSelect.value);

        const orderRequests = checkoutItems.map(item => {
          return request(`${api.order}/addOrder`, {
            method: "POST",
            body: JSON.stringify({
              cid: targetCustomerId,
              mid: Number(item.mid),
              id: Number(item.mid),
              quantity: Number(item.quantity),
              customer: { cid: targetCustomerId, id: targetCustomerId },
              menuItem: { mid: Number(item.mid), id: Number(item.mid) }
            })
          });
        });

        await Promise.all(orderRequests);
        state.cart = [];
        renderCartView();
        await loadData();
        toast("Order tracking dispatched!");
      } catch (error) {
        toast(`Failed processing checkout request`, "error");
      } finally {
        buttonBusy(placeOrderBtn, false);
      }
    });
  }

  const customerForm = qs("#customer-form");
  if (customerForm) {
    customerForm.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = form.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(form).entries());

      const isEditing = state.editingCustomerId !== null;
      const endpoint = isEditing 
        ? `${api.customer}/updateCustomer/${state.editingCustomerId}` 
        : `${api.customer}/addCustomer`;
      
      try {
        buttonBusy(button, true, "Saving...");
        const payload = isEditing ? { cid: state.editingCustomerId, ...data } : data;
        const res = await request(endpoint, {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(payload)
        });
        
        clearCustomerEdit();
        await loadData();
        toast(isEditing ? "Profile updated" : "Profile created");
        
        const selectBox = qs('select[name="cid"]');
        if (selectBox && (res.cid || res.id)) selectBox.value = res.cid || res.id;
      } catch (error) {
        setMessage("#customer-message", "Failed to resolve profile transaction", "error");
      } finally {
        buttonBusy(button, false);
      }
    });
  }

  const menuForm = qs("#menu-form");
  if (menuForm) {
    menuForm.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      const button = qs("#menu-submit-btn");

      const isEditing = state.editingMenuId !== null;
      const endpoint = isEditing 
        ? `${api.menu}/updateMenuItem/${state.editingMenuId}` 
        : `${api.menu}/addMenuItem`;

      try {
        buttonBusy(button, true, "Saving...");
        const payload = {
          name: data.name,
          category: data.category,
          description: data.description,
          price: Number(data.price),
          emoji: data.emoji || "🍜",
          available: form.elements.isAvailable.checked,
          isAvailable: form.elements.isAvailable.checked
        };
        if (isEditing) payload.mid = state.editingMenuId;

        await request(endpoint, {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify(payload)
        });

        clearMenuEdit();
        await loadData();
        toast(isEditing ? "Menu details refreshed" : "Item added to inventory");
      } catch (error) {
        toast("Failed updating catalog option", "error");
      } finally {
        buttonBusy(button, false);
      }
    });
  }

  if (locForm) {
    locForm.addEventListener("submit", async event => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(event.currentTarget).entries());
      try {
        await request(`${api.location}/addLocation`, {
          method: "POST",
          body: JSON.stringify({ address: data.address, lat: Number(data.lat), lng: Number(data.lng) })
        });
        delete locForm.dataset.userTyping;
        await loadData();
        toast("Truck location pinpoint updated");
      } catch (error) {
        toast("Failed setting pinpoint updates", "error");
      }
    });
  }

  const deleteLocationBtn = qs("#delete-location-btn");
  if (deleteLocationBtn) {
    deleteLocationBtn.addEventListener("click", async () => {
      if (!confirm("Are you sure you want to clear the truck's location metrics?")) return;
      try {
        await request(`${api.location}/deleteLocation`, { method: "DELETE" }).catch(async () => {
          return await request(`${api.location}/addLocation`, {
            method: "POST",
            body: JSON.stringify({ address: "", lat: 0, lng: 0 })
          });
        });
        if (locForm) delete locForm.dataset.userTyping;
        await loadData();
        toast("Location cleared successfully");
      } catch (err) {
        toast("Error resetting location matrix", "error");
      }
    });
  }

  const ingredientForm = qs("#ingredient-form");
  if (ingredientForm) {
    ingredientForm.addEventListener("submit", async event => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(event.currentTarget).entries());
      const targetMid = Number(data.mid);
      try {
        await request(`${api.menu}/addIngredient`, {
          method: "POST",
          body: JSON.stringify({
            name: data.name,
            inStock: event.currentTarget.elements.inStock.checked,
            menuItem: { mid: targetMid, id: targetMid }
          })
        });
        event.currentTarget.reset();
        await loadData();
        toast("Ingredient stock tracking added");
      } catch (error) {
        toast("Failed to map inventory resource", "error");
      }
    });
  }

  document.addEventListener("click", async event => {
    const editCustBtn = event.target.closest("[data-edit-customer]");
    const editMenuBtn = event.target.closest("[data-edit-menu]");
    const deleteMenuBtn = event.target.closest("[data-delete-menu]");
    const statusBtn = event.target.closest("[data-status]");
    const deleteOrderBtn = event.target.closest("[data-delete-order]");
    const stockBtn = event.target.closest("[data-stock]");
    const removeCartBtn = event.target.closest("[data-remove-cart]");

    if (editCustBtn) {
      const id = Number(editCustBtn.dataset.editCustomer);
      const customer = state.customers.find(c => (c.cid || c.id) === id);
      if (customer) {
        state.editingCustomerId = id;
        const form = qs("#customer-form");
        if (form) {
          form.elements.firstname.value = customer.firstname || "";
          form.elements.lastname.value = customer.lastname || "";
          form.elements.email.value = customer.email || "";
          form.elements.phoneno.value = customer.phoneno || "";
          
          const submitBtn = form.querySelector('button[type="submit"]');
          if (submitBtn) submitBtn.textContent = "Update customer details";
          form.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }

    if (editMenuBtn) {
      const id = Number(editMenuBtn.dataset.editMenu);
      const item = state.menu.find(m => (m.mid || m.id) === id);
      if (item) {
        state.editingMenuId = id;
        const form = qs("#menu-form");
        if (form) {
          form.elements.name.value = item.name || "";
          form.elements.category.value = item.category || "";
          form.elements.price.value = item.price || 0;
          form.elements.emoji.value = item.emoji || "🍜";
          form.elements.description.value = item.description || "";
          form.elements.isAvailable.checked = item.available !== false && item.isAvailable !== false;

          if (qs("#menu-form-title")) qs("#menu-form-title").textContent = "Modify Menu Item";
          if (qs("#menu-submit-btn")) qs("#menu-submit-btn").textContent = "Update Item Context";
          if (qs("#cancel-menu-edit")) qs("#cancel-menu-edit").style.display = "inline-block";
          form.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }

    if (deleteMenuBtn) {
      if (!confirm("Drop this menu option configuration option?")) return;
      const id = Number(deleteMenuBtn.dataset.deleteMenu);
      try {
        await request(`${api.menu}/deleteMenuItem/${id}`, { method: "DELETE" });
        if (state.editingMenuId === id) clearMenuEdit();
        await loadData();
        toast("Catalog element permanently dropped");
      } catch (err) {
        toast("Rejection: Active linked item orders exist", "error");
      }
    }

    if (statusBtn) {
      try {
        await request(`${api.order}/updateStatus/${statusBtn.dataset.order}?status=${statusBtn.dataset.status}`, { method: "PATCH" });
        await loadData();
        toast("Order workflow shifted");
      } catch (error) {
        toast("Failed updating tracker state", "error");
      }
    }

    if (deleteOrderBtn) {
      try {
        await request(`${api.order}/deleteOrder/${deleteOrderBtn.dataset.deleteOrder}`, { method: "DELETE" });
        await loadData();
        toast("Order log dropping completed");
      } catch (error) {
        toast("Error dropping order entry", "error");
      }
    }

    if (stockBtn) {
      try {
        await request(`${api.menu}/updateStock/${stockBtn.dataset.stock}?inStock=${stockBtn.dataset.value}`, { method: "PATCH" });
        await loadData();
        toast("Ingredient allocation altered");
      } catch (error) {
        toast("Failed toggling resource stock logic", "error");
      }
    }

    if (removeCartBtn) {
      const idx = Number(removeCartBtn.dataset.removeCart);
      state.cart.splice(idx, 1);
      renderCartView();
      updateTotal();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  loadData();
});

function clearCustomerEdit() {
  state.editingCustomerId = null;
  state.customerSearchQuery = null; // Flush validation metrics
  
  const searchInput = qs("#customer-search-input");
  if (searchInput) searchInput.value = "";

  const form = qs("#customer-form");
  if (form) {
    form.reset();
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.textContent = "Save customer";
      delete submitBtn.dataset.originalText; // 🌟 Clear the button text cache
    }
  }
}

function clearMenuEdit() {
  state.editingMenuId = null;
  const form = qs("#menu-form");
  if (form) {
    form.reset();
    const title = qs("#menu-form-title");
    const submitBtn = qs("#menu-submit-btn");
    const cancelBtn = qs("#cancel-menu-edit");
    
    if (title) title.textContent = "Add menu item";
    if (submitBtn) {
      submitBtn.textContent = "Add item"; 
      delete submitBtn.dataset.originalText; // 🌟 Clear the button text cache
    }
    if (cancelBtn) cancelBtn.style.display = "none";
  }
}

