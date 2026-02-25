import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:8000/api";

// ─── API Helpers ─────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem("access");

const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: authHeaders(),
    ...options,
  });
  if (!res.ok) throw res;
  if (res.status === 204) return null;
  return res.json();
}

// ─── Utilities ────────────────────────────────────────────────────────────────
const formatPrice = (p) => Number(p).toLocaleString("fa-IR") + " تومان";
const Stars = ({ rating }) => {
  const r = Math.round(Number(rating));
  return (
    <span style={{ color: "#f4a623", fontSize: "0.85rem" }}>
      {"★".repeat(r)}{"☆".repeat(5 - r)}
    </span>
  );
};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 2800); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
      background: type === "error" ? "#3a1010" : "#0f2318",
      color: type === "error" ? "#f87171" : "#4ade80",
      border: `1px solid ${type === "error" ? "#f87171" : "#4ade80"}`,
      padding: "11px 28px", borderRadius: 40, zIndex: 9999,
      fontFamily: "inherit", fontSize: "0.88rem",
      boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
      animation: "fadeUp 0.3s ease", whiteSpace: "nowrap"
    }}>{message}</div>
  );
}

// ─── Auth Modal ───────────────────────────────────────────────────────────────
function AuthModal({ onClose, onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "register") {
        await apiFetch("/auth/register/", {
          method: "POST",
          body: JSON.stringify({ username: form.username, password: form.password, email: form.email }),
        });
        setMode("login");
        setError("ثبت‌نام موفق! وارد شوید.");
      } else {
        const data = await apiFetch("/auth/login/", {
          method: "POST",
          body: JSON.stringify({ username: form.username, password: form.password }),
        });
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        onLogin(form.username);
        onClose();
      }
    } catch {
      setError("نام کاربری یا رمز اشتباه است");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#0e0e0e", border: "1px solid #2a2a2a", borderRadius: 20, padding: "36px 32px", width: "min(400px, 90vw)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: "2rem", marginBottom: 8 }}>◈</div>
          <div style={{ color: "#888", fontSize: "0.85rem" }}>{mode === "login" ? "به حساب خود وارد شوید" : "حساب جدید بسازید"}</div>
        </div>
        <div style={{ display: "flex", background: "#1a1a1a", borderRadius: 12, padding: 4, marginBottom: 24, gap: 4 }}>
          {["login", "register"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, background: mode === m ? "#f4a623" : "transparent",
              border: "none", color: mode === m ? "#000" : "#666",
              padding: "9px", borderRadius: 9, cursor: "pointer",
              fontWeight: 700, fontSize: "0.88rem", fontFamily: "inherit", transition: "all 0.2s"
            }}>{m === "login" ? "ورود" : "ثبت‌نام"}</button>
          ))}
        </div>
        {error && <div style={{ background: "#1a1a1a", color: error.includes("موفق") ? "#4ade80" : "#f87171", padding: "10px 14px", borderRadius: 10, marginBottom: 16, fontSize: "0.83rem", textAlign: "center" }}>{error}</div>}
        <form onSubmit={handle} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {mode === "register" && <input placeholder="ایمیل" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={inp} />}
          <input placeholder="نام کاربری" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} style={inp} required />
          <input type="password" placeholder="رمز عبور" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} style={inp} required />
          <button type="submit" disabled={loading} style={{
            background: "#f4a623", border: "none", color: "#000",
            padding: "13px", borderRadius: 12, cursor: "pointer",
            fontSize: "0.95rem", fontWeight: 800, fontFamily: "inherit", marginTop: 4,
            opacity: loading ? 0.7 : 1
          }}>{loading ? "..." : mode === "login" ? "ورود" : "ثبت‌نام"}</button>
        </form>
      </div>
    </div>
  );
}

const inp = {
  background: "#1a1a1a", border: "1px solid #2a2a2a", color: "#e8e8e8",
  padding: "12px 16px", borderRadius: 10, fontSize: "0.9rem", fontFamily: "inherit",
  outline: "none", textAlign: "right", width: "100%", boxSizing: "border-box"
};

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, onView, onAddToCart }) {
  const [hover, setHover] = useState(false);
  const imgSrc = product.image ? `http://localhost:8000${product.image}` : null;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: "#0e0e0e", border: `1px solid ${hover ? "#f4a623" : "#1e1e1e"}`,
        borderRadius: 16, overflow: "hidden", cursor: "pointer",
        transition: "all 0.25s ease", transform: hover ? "translateY(-4px)" : "none",
        boxShadow: hover ? "0 16px 40px rgba(0,0,0,0.5)" : "none",
        display: "flex", flexDirection: "column"
      }}
    >
      <div style={{ height: 180, background: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {imgSrc
          ? <img src={imgSrc} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span style={{ fontSize: "3.5rem" }}>📦</span>
        }
      </div>
      <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ background: "#1a1a1a", color: "#666", fontSize: "0.72rem", padding: "3px 10px", borderRadius: 20 }}>
            {product.category_name || "بدون دسته"}
          </span>
          {product.stock < 6 && product.stock > 0 && <span style={{ color: "#f87171", fontSize: "0.72rem" }}>موجودی کم</span>}
          {product.stock === 0 && <span style={{ color: "#f87171", fontSize: "0.72rem" }}>ناموجود</span>}
        </div>
        <h3 style={{ margin: 0, color: "#e8e8e8", fontSize: "0.95rem", fontWeight: 700, lineHeight: 1.5 }}>{product.name}</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Stars rating={product.rating} />
          <span style={{ color: "#444", fontSize: "0.75rem" }}>({Number(product.reviews).toLocaleString("fa-IR")})</span>
        </div>
        <p style={{ margin: 0, color: "#555", fontSize: "0.8rem", lineHeight: 1.6, flex: 1 }}>
          {product.description?.slice(0, 75)}...
        </p>
        <div style={{ color: "#f4a623", fontWeight: 800, fontSize: "1.05rem" }}>{formatPrice(product.price)}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onView(product)} style={{ flex: 1, background: "transparent", border: "1px solid #2a2a2a", color: "#888", padding: "8px", borderRadius: 10, cursor: "pointer", fontSize: "0.8rem", fontFamily: "inherit" }}>جزئیات</button>
          <button onClick={e => { e.stopPropagation(); onAddToCart(product); }} disabled={product.stock === 0} style={{
            flex: 2, background: product.stock === 0 ? "#1a1a1a" : "#f4a623", border: "none",
            color: product.stock === 0 ? "#444" : "#000", padding: "8px", borderRadius: 10,
            cursor: product.stock === 0 ? "not-allowed" : "pointer", fontSize: "0.8rem", fontWeight: 700, fontFamily: "inherit"
          }}>افزودن به سبد</button>
        </div>
      </div>
    </div>
  );
}

// ─── Product Detail Modal ─────────────────────────────────────────────────────
function ProductDetailModal({ productId, onAddToCart, onClose }) {
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/products/${productId}/`).then(setProduct).finally(() => setLoading(false));
  }, [productId]);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#0e0e0e", border: "1px solid #2a2a2a", borderRadius: 20, padding: 32, maxWidth: 560, width: "100%", maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, left: 16, background: "#1a1a1a", border: "none", color: "#888", width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: "1rem" }}>✕</button>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#444" }}>در حال بارگذاری...</div>
        ) : product ? (
          <>
            <div style={{ height: 200, background: "#1a1a1a", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, overflow: "hidden" }}>
              {product.image
                ? <img src={`http://localhost:8000${product.image}`} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: "4rem" }}>📦</span>}
            </div>
            <h2 style={{ color: "#e8e8e8", margin: "0 0 10px", fontSize: "1.3rem" }}>{product.name}</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <Stars rating={product.rating} />
              <span style={{ color: "#555", fontSize: "0.82rem" }}>{product.rating} از {Number(product.reviews).toLocaleString("fa-IR")} نظر</span>
            </div>
            <p style={{ color: "#666", lineHeight: 1.8, marginBottom: 20, fontSize: "0.88rem" }}>{product.description}</p>
            {product.specs?.length > 0 && (
              <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <div style={{ color: "#888", fontSize: "0.82rem", marginBottom: 10 }}>مشخصات:</div>
                {product.specs.map(s => (
                  <div key={s.id} style={{ color: "#ccc", fontSize: "0.83rem", padding: "4px 0", display: "flex", gap: 8 }}>
                    <span style={{ color: "#f4a623" }}>◆</span>{s.text}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ color: "#f4a623", fontWeight: 800, fontSize: "1.3rem" }}>{formatPrice(product.price)}</div>
              <div style={{ color: "#555", fontSize: "0.82rem" }}>موجودی: {product.stock}</div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid #2a2a2a", borderRadius: 10 }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ background: "transparent", border: "none", color: "#888", width: 36, height: 44, cursor: "pointer" }}>−</button>
                <span style={{ color: "#e8e8e8", width: 32, textAlign: "center" }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={{ background: "transparent", border: "none", color: "#888", width: 36, height: 44, cursor: "pointer" }}>+</button>
              </div>
              <button onClick={() => { onAddToCart(product, qty); onClose(); }} style={{ flex: 1, background: "#f4a623", border: "none", color: "#000", padding: "12px", borderRadius: 10, cursor: "pointer", fontSize: "0.95rem", fontWeight: 800, fontFamily: "inherit" }}>
                افزودن به سبد
              </button>
            </div>
          </>
        ) : <div style={{ color: "#f87171", textAlign: "center", padding: 40 }}>خطا در بارگذاری</div>}
      </div>
    </div>
  );
}

// ─── Cart Drawer ──────────────────────────────────────────────────────────────
function CartDrawer({ onClose, onCheckout, token, showToast }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCart = useCallback(() => {
    if (!token) return;
    apiFetch("/cart/").then(setCart).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const updateQty = async (itemId, qty) => {
    if (qty <= 0) {
      await apiFetch(`/cart/items/${itemId}/delete/`, { method: "DELETE" });
    } else {
      await apiFetch(`/cart/items/${itemId}/`, { method: "PUT", body: JSON.stringify({ quantity: qty }) });
    }
    loadCart();
  };

  const cartItems = cart?.items || cart?.cart_items || [];
  const total = cartItems.reduce((s, i) => s + Number(i.product?.price || 0) * i.quantity, 0);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 900 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        position: "absolute", top: 0, left: 0, bottom: 0,
        width: "min(380px, 100vw)", background: "#0e0e0e",
        borderRight: "1px solid #1e1e1e", display: "flex", flexDirection: "column", padding: "24px 18px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, color: "#e8e8e8", fontSize: "1rem" }}>سبد خرید</h2>
          <button onClick={onClose} style={{ background: "#1a1a1a", border: "none", color: "#888", width: 34, height: 34, borderRadius: "50%", cursor: "pointer" }}>✕</button>
        </div>
        {loading ? (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#444" }}>در حال بارگذاری...</div>
        ) : !cartItems.length ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "#444" }}>
            <span style={{ fontSize: "3rem" }}>🛒</span>
            <span>سبد خرید خالی است</span>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
              {cartItems.map(item => (
                <div key={item.id} style={{ background: "#1a1a1a", borderRadius: 12, padding: 12, display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#e8e8e8", fontSize: "0.83rem", fontWeight: 600, marginBottom: 4 }}>
                      {item.product?.name || `محصول #${item.product}`}
                    </div>
                    <div style={{ color: "#f4a623", fontSize: "0.8rem" }}>
                      {item.product?.price ? formatPrice(item.product.price) : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} style={{ background: "#2a2a2a", border: "none", color: "#888", width: 26, height: 26, borderRadius: 6, cursor: "pointer" }}>−</button>
                    <span style={{ color: "#e8e8e8", fontSize: "0.85rem", width: 20, textAlign: "center" }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} style={{ background: "#2a2a2a", border: "none", color: "#888", width: 26, height: 26, borderRadius: 6, cursor: "pointer" }}>+</button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid #1e1e1e", paddingTop: 16, marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ color: "#888" }}>جمع کل:</span>
                <span style={{ color: "#f4a623", fontWeight: 800 }}>{formatPrice(total)}</span>
              </div>
              <button onClick={onCheckout} style={{ width: "100%", background: "#f4a623", border: "none", color: "#000", padding: "13px", borderRadius: 12, cursor: "pointer", fontSize: "0.95rem", fontWeight: 800, fontFamily: "inherit" }}>
                تکمیل خرید ←
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(localStorage.getItem("username") || null);
  const [toast, setToast] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartVersion, setCartVersion] = useState(0);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const showMsg = (message, type = "success") => setToast({ message, type });

  // Load products
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    apiFetch(`/products/?${params}`).then(setProducts).catch(() => showMsg("خطا در بارگذاری محصولات", "error")).finally(() => setLoading(false));
  }, [category, search]);

  // Load categories
  useEffect(() => {
    // categories از product list استخراج میکنیم چون endpoint جداگانه نداریم
    apiFetch("/products/").then(data => {
      const cats = [...new Set(data.map(p => p.category).filter(Boolean))];
      setCategories(cats);
    });
  }, []);

  // Load cart count
  const refreshCartCount = useCallback(() => {
    if (!getToken()) return;
    apiFetch("/cart/").then(data => { const its = data.items || data.cart_items || []; setCartCount(its.length); }).catch(() => {});
  }, []);

  useEffect(() => { refreshCartCount(); }, [refreshCartCount]);

  const addToCart = async (product, qty = 1) => {
    if (!getToken()) { setShowAuth(true); return; }
    try {
      await apiFetch("/cart/add/", { method: "POST", body: JSON.stringify({ product_id: product.id, quantity: qty }) });
      showMsg(`✓ ${product.name} به سبد اضافه شد`);
      refreshCartCount();
      setCartVersion(v => v + 1);
    } catch {
      showMsg("خطا در افزودن به سبد", "error");
    }
  };

  const checkout = async () => {
    try {
      await apiFetch("/checkout/", { method: "POST" });
      setShowCart(false);
      setCartCount(0);
      setOrderSuccess(true);
      setTimeout(() => setOrderSuccess(false), 4000);
    } catch {
      showMsg("خطا در ثبت سفارش", "error");
    }
  };

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    setUser(null);
    setCartCount(0);
    showMsg("خروج موفق");
  };

  const handleLogin = (username) => {
    localStorage.setItem("username", username);
    setUser(username);
    refreshCartCount();
    showMsg(`خوش آمدید، ${username}!`);
  };

  return (
    <div dir="rtl" style={{ minHeight: "100vh", background: "#080808", fontFamily: "'Vazirmatn', Tahoma, sans-serif", color: "#e8e8e8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #080808; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }
        @keyframes fadeUp { from { opacity: 0; transform: translateX(-50%) translateY(10px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        input::placeholder { color: #444; }
        button { font-family: inherit; }
      `}</style>

      {/* Header */}
      <header style={{ background: "rgba(8,8,8,0.95)", borderBottom: "1px solid #1a1a1a", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 500, backdropFilter: "blur(10px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#f4a623", fontSize: "1.3rem" }}>◈</span>
          <span style={{ color: "#e8e8e8", fontWeight: 800, fontSize: "1.1rem", letterSpacing: 1 }}>بازار نوین</span>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {user ? (
            <>
              <span style={{ color: "#666", fontSize: "0.83rem" }}>سلام، {user}</span>
              <button onClick={logout} style={{ background: "transparent", border: "1px solid #2a2a2a", color: "#666", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: "0.8rem" }}>خروج</button>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)} style={{ background: "transparent", border: "1px solid #2a2a2a", color: "#888", padding: "7px 16px", borderRadius: 10, cursor: "pointer", fontSize: "0.83rem" }}>ورود / ثبت‌نام</button>
          )}
          <button onClick={() => { if (!user) { setShowAuth(true); return; } setShowCart(true); }} style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", color: "#e8e8e8", padding: "7px 16px", borderRadius: 10, cursor: "pointer", fontSize: "0.88rem", display: "flex", alignItems: "center", gap: 6 }}>
            🛒
            {cartCount > 0 && <span style={{ background: "#f4a623", color: "#000", borderRadius: "50%", width: 18, height: 18, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 800 }}>{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* Hero */}
      <div style={{ padding: "48px 24px 32px", textAlign: "center", borderBottom: "1px solid #1a1a1a" }}>
        <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.4rem)", fontWeight: 800, marginBottom: 10, color: "#e8e8e8" }}>
          بهترین محصولات،{" "}
          <span style={{ color: "#f4a623" }}>بهترین قیمت‌ها</span>
        </h1>
        <p style={{ color: "#555", marginBottom: 24, fontSize: "0.9rem" }}>خرید آنلاین با ضمانت اصالت کالا</p>
        <input
          placeholder="جستجو در محصولات..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ ...inp, maxWidth: 460, width: "100%", padding: "13px 20px", fontSize: "0.95rem", textAlign: "center", border: "1px solid #2a2a2a" }}
        />
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div style={{ padding: "16px 24px", display: "flex", gap: 8, overflowX: "auto", borderBottom: "1px solid #1a1a1a" }}>
          <button onClick={() => setCategory("")} style={{ background: !category ? "#f4a623" : "#1a1a1a", border: "none", color: !category ? "#000" : "#666", padding: "7px 16px", borderRadius: 20, cursor: "pointer", whiteSpace: "nowrap", fontSize: "0.82rem", fontWeight: !category ? 700 : 400 }}>همه</button>
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c === category ? "" : c)} style={{ background: category === c ? "#f4a623" : "#1a1a1a", border: "none", color: category === c ? "#000" : "#666", padding: "7px 16px", borderRadius: 20, cursor: "pointer", whiteSpace: "nowrap", fontSize: "0.82rem", fontWeight: category === c ? 700 : 400 }}>{c}</button>
          ))}
        </div>
      )}

      {/* Products */}
      <main style={{ padding: "24px", maxWidth: 1280, margin: "0 auto" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#444" }}>در حال بارگذاری...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#444" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>🔍</div>
            محصولی یافت نشد
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 18 }}>
            {products.map(p => (
              <ProductCard key={p.id} product={p} onView={p => setSelectedProductId(p.id)} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </main>

      {/* Overlays */}
      {selectedProductId && <ProductDetailModal productId={selectedProductId} onAddToCart={addToCart} onClose={() => setSelectedProductId(null)} />}
      {showCart && <CartDrawer key={cartVersion} onClose={() => setShowCart(false)} onCheckout={checkout} token={getToken()} showToast={showMsg} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleLogin} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {orderSuccess && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ fontSize: "4rem" }}>✓</div>
          <h2 style={{ color: "#4ade80" }}>سفارش ثبت شد!</h2>
          <p style={{ color: "#666" }}>سفارش شما با موفقیت ثبت شد و در حال پردازش است.</p>
        </div>
      )}
    </div>
  );
}
