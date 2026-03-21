import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "../styles/ProductsList.css";
import "../styles/RenterProducts.css";
import { useCart } from "../context/CartContext";
import { getProductById, getUserById } from "../services/api";

export default function RenterProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { add, getQtyInCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [qty, setQty] = useState(1);

  const inCart = useMemo(() => (product ? getQtyInCart(product.id) : 0), [product, getQtyInCart]);

  const available = useMemo(() => {
    const raw =
      product?.quantity ??
      product?.qty ??
      product?.available_quantity ??
      product?.availableQty ??
      product?.stock ??
      0;
    return Math.max(0, Number(raw) || 0);
  }, [product]);

  const remaining = useMemo(() => Math.max(0, available - inCart), [available, inCart]);

  useEffect(() => {
    let cancel = false;

    (async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setSeller(null);

        const res = await getProductById(id);
        const p = res?.data?.data ?? res?.data ?? res;

        if (cancel) return;

        if (!p) {
          setError("Product not found");
          setLoading(false);
          return;
        }

        setProduct(p);

        if (p?.seller) {
          setSeller(p.seller);
        } else {
          const sellerId = p?.seller_id ?? p?.user_id ?? p?.owner_id;
          if (sellerId) {
            try {
              const ures = await getUserById(sellerId);
              const u = ures?.data?.data ?? ures?.data ?? ures;
              if (!cancel) setSeller(u);
            } catch {}
          }
        }
      } catch {
        if (!cancel) setError("Failed to load product details");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();

    return () => {
      cancel = true;
    };
  }, [id]);

  useEffect(() => {
    if (remaining <= 0) setQty(1);
    else setQty((prev) => Math.max(1, Math.min(prev, remaining)));
  }, [remaining]);

  const onBack = () => {
    const from = location.state?.from;
    if (from) navigate(from);
    else navigate("/renter/products");
  };

  const onDec = () => setQty((q) => Math.max(1, q - 1));
  const onInc = () => setQty((q) => Math.min(remaining, q + 1));

  const onAdd = () => {
    if (!product || remaining <= 0) return;
    const safeQty = Math.max(1, Math.min(qty, remaining));
    add(product, safeQty);
  };

  if (loading) return <div className="plist-wrap"><div className="plist-empty">Loading…</div></div>;
  if (error) return <div className="plist-wrap"><div className="plist-empty">{error}</div></div>;
  if (!product) return <div className="plist-wrap"><div className="plist-empty">Product not found.</div></div>;

  const title = product.title ?? product.name ?? "";
  const image_url = product.image_url ?? product.imageUrl ?? product.image ?? "";
  const price_per_day = Number(product.price_per_day ?? product.pricePerDay ?? product.price ?? 0) || 0;

  return (
    <div className="plist-wrap">
      <div className="plist-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 className="plist-title">{title}</h1>
        <button className="btn ghost" onClick={onBack}>Back</button>
      </div>

      <div className="plist-card" style={{ padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16 }}>
          <div
            style={{
              width: "100%",
              height: 240,
              borderRadius: 12,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundImage: `url(${image_url})`
            }}
          />

          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>${price_per_day.toFixed(2)} / day</div>
            <div style={{ marginTop: 8 }}>
              <div>Available: <b>{available}</b></div>
              <div>In cart: <b>{inCart}</b></div>
              <div>Remaining: <b>{remaining}</b></div>
            </div>

            <div style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center" }}>
              <button className="btn ghost" onClick={onDec} disabled={qty <= 1}>-</button>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(remaining || 1, Number(e.target.value) || 1)))}
                style={{ width: 90, textAlign: "center" }}
              />
              <button className="btn ghost" onClick={onInc} disabled={qty >= remaining}>+</button>

              <button className="btn primary" onClick={onAdd} disabled={remaining <= 0}>
                Add to Cart
              </button>
            </div>

            <div style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 8 }}>Description</h3>
              <div>{product.description || "No description provided."}</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <h3 style={{ marginBottom: 8 }}>Seller Details</h3>
          {seller ? (
            <div style={{ lineHeight: 1.8 }}>
              <div><b>Name:</b> {`${seller.first_name || ""} ${seller.last_name || ""}`.trim() || seller.name || "—"}</div>
              <div><b>Email:</b> {seller.email_id || seller.email || "—"}</div>
              <div><b>Phone:</b> {seller.mobile || seller.phone || "—"}</div>
              <div><b>Location:</b> {(seller.city || seller.location_city || "—")}</div>
            </div>
          ) : (
            <div>Seller details not available.</div>
          )}
        </div>
      </div>
    </div>
  );
}
