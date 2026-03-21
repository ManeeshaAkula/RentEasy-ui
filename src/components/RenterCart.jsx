import React, { useState } from "react";
import "../styles/RenterCart.css";
import { useCart } from "../context/CartContext";
import { productsCheckout } from "../services/api";

export default function RenterCart() {
  const { items, setQty, remove, clear, totals } = useCart();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const onRentNow = async () => {
    if (!items.length) return;

    const buyer_id = localStorage.getItem("userId");
    if (!buyer_id) {
      setErr("Please login again.");
      return;
    }

    const payload = {
      buyer_id,
      items: items.map((it) => ({
        product_id: it.id,
        qty: Number(it.qty) || 1
      }))
    };

    console.log("checkout payload", payload);

    try {
      setLoading(true);
      setErr("");

      const res = await productsCheckout(payload);
      console.log("checkout response", res);

      const data = res?.data?.data || res?.data || res;

      clear();

      const receiptUrl = data?.receiptUrl;
      if (receiptUrl) {
        window.open(receiptUrl, "_blank", "noopener,noreferrer");
      }
    } catch (e) {
      console.log("checkout error", e?.response?.data || e);
      setErr(e?.response?.data?.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rc-wrap">
      <div className="rc-head">
        <h1 className="rc-title">Your Cart</h1>
        {items.length ? (
          <button className="btn ghost" onClick={clear} disabled={loading}>
            Clear Cart
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rc-empty">Your cart is empty.</div>
      ) : (
        <div className="rc-grid">
          <div className="rc-list">
            <div className="rc-row rc-head-row">
              <div className="c item">Item</div>
              <div className="c qty">Qty</div>
              <div className="c price">Price/Day</div>
              <div className="c subtotal">Subtotal</div>
              <div className="c actions">Actions</div>
            </div>

            <div className="rc-body">
              {items.map((it) => (
                <div key={it.id} className="rc-row">
                  <div className="c item">
                    <div className="rc-itemcell">
                      <div className="thumb" style={{ backgroundImage: `url(${it.image_url})` }} />
                      <div className="meta">
                        <div className="name">{it.title}</div>
                        <div className="sub">${it.price_per_day}/day</div>
                      </div>
                    </div>
                  </div>

                  <div className="c qty">
                    <input
                      type="number"
                      min={1}
                      value={it.qty}
                      disabled={loading}
                      onChange={(e) => setQty(it.id, e.target.value)}
                    />
                  </div>

                  <div className="c price">${Number(it.price_per_day).toFixed(2)}</div>
                  <div className="c subtotal">${(Number(it.price_per_day) * Number(it.qty)).toFixed(2)}</div>

                  <div className="c actions">
                    <button className="btn danger" disabled={loading} onClick={() => remove(it.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="rc-summary">
            <div className="rc-card">
              <div className="rc-line">
                <span>Subtotal</span>
                <b>${totals.subtotal.toFixed(2)}</b>
              </div>
              <div className="rc-line">
                <span>Deposit</span>
                <b>${totals.deposit.toFixed(2)}</b>
              </div>
              <div className="rc-total">
                <span>Total</span>
                <b>${totals.total.toFixed(2)}</b>
              </div>

              {err ? <div style={{ marginTop: 10 }}>{err}</div> : null}

              <button className="btn primary rc-checkout" disabled={loading} onClick={onRentNow}>
                {loading ? "Processing..." : "Rent Now"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}