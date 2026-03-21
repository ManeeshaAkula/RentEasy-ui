import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/RenterProducts.css";
import "../styles/ProductsList.css";
import { useCart } from "../context/CartContext";
import { getProductsList, getCategoryByCode } from "../services/api";

export default function RenterProducts() {
  const location = useLocation();
  const navigate = useNavigate();
  const { add, getQtyInCart } = useCart();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryMap, setCategoryMap] = useState({});
  const [desired, setDesired] = useState({});

  useEffect(() => {
    let cancel = false;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const params = new URLSearchParams(location.search);
        const q = (params.get("q") || "").trim();

        const res = await getProductsList(q);
        const data = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];

        if (!cancel) setRows(data);
      } catch {
        if (!cancel) setError("Failed to load products.");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();

    return () => {
      cancel = true;
    };
  }, [location.search]);

  useEffect(() => {
    let cancel = false;

    (async () => {
      try {
        const res = await getCategoryByCode("PRODUCTS");
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const map = {};
        list.forEach((c) => {
          if (c.id) map[String(c.id)] = c.name || c.value || c.label || "";
        });
        if (!cancel) setCategoryMap(map);
      } catch {}
    })();

    return () => {
      cancel = true;
    };
  }, []);

  const normalizedRows = useMemo(() => {
    return (rows || []).map((p) => {
      const id = p.id ?? p.product_id ?? p._id;
      const title = p.title ?? p.name ?? "";
      const image_url = p.image_url ?? p.imageUrl ?? p.image ?? "";
      const price_per_day = Number(p.price_per_day ?? p.pricePerDay ?? p.price ?? 0) || 0;

      const qtyRaw = p.quantity ?? p.qty ?? p.available_quantity ?? p.availableQty ?? p.stock ?? 0;
      const quantity = Math.max(0, Number(qtyRaw) || 0);

      const location_city = p.location_city ?? p.city ?? "";
      const location_state = p.location_state ?? p.state ?? "";
      const location_zip = p.location_zip ?? p.zip ?? "";

      return {
        ...p,
        id,
        title,
        image_url,
        price_per_day,
        quantity,
        location_city,
        location_state,
        location_zip,
      };
    });
  }, [rows]);

  const setDesiredQty = (id, value) => {
    const n = Number(value);
    const v = Number.isFinite(n) ? Math.floor(n) : 1;
    setDesired((prev) => ({ ...prev, [String(id)]: v }));
  };

  const remainingFor = (p) => {
    const inCart = getQtyInCart(p.id);
    return Math.max(0, Number(p.quantity || 0) - inCart);
  };

  const gridCols = "2fr 1fr 1fr 0.7fr 1.6fr 1.2fr 1fr";

  return (
    <div className="plist-wrap">
      <div className="plist-head">
        <h1 className="plist-title">Browse Products</h1>
      </div>

      <div className="plist-card">
        {loading ? (
          <div className="plist-empty">Loading…</div>
        ) : error ? (
          <div className="plist-empty">{error}</div>
        ) : normalizedRows.length === 0 ? (
          <div className="plist-empty">No products found.</div>
        ) : (
          <div className="plist-table" role="table" aria-label="Browse Products">
            <div className="plist-row plist-row-head" role="row" style={{ gridTemplateColumns: gridCols }}>
              <div className="c t" role="columnheader">Item</div>
              <div className="c" role="columnheader">Category</div>
              <div className="c" role="columnheader">Price/Day</div>
              <div className="c" role="columnheader">Available</div>
              <div className="c" role="columnheader">Location</div>
              <div className="c" role="columnheader">Qty</div>
              <div className="c a" role="columnheader">Add</div>
            </div>

            {normalizedRows.map((p) => {
              const inCart = getQtyInCart(p.id);
              const remaining = remainingFor(p);

              const rawDesired = desired[String(p.id)] ?? 1;
              const clampedDesired = Math.max(
                1,
                Math.min(Number(rawDesired) || 1, Math.max(1, remaining || 1))
              );

              const canDec = clampedDesired > 1;
              const canInc = clampedDesired < remaining;
              const canAdd = remaining > 0;

              const onDec = () => setDesiredQty(p.id, clampedDesired - 1);
              const onInc = () => setDesiredQty(p.id, clampedDesired + 1);

              const onInput = (e) => {
                const v = e.target.value;
                if (v === "") return setDesiredQty(p.id, 1);
                setDesiredQty(p.id, v);
              };

              const onBlur = () => {
                const next = desired[String(p.id)] ?? 1;
                const fixed = Math.max(1, Math.min(Number(next) || 1, Math.max(1, remaining || 1)));
                setDesiredQty(p.id, fixed);
              };

              const onAdd = () => {
                if (!canAdd) return;
                const qtyToAdd = Math.max(1, Math.min(clampedDesired, remaining));
                add(p, qtyToAdd);
              };

              return (
                <div
                  key={p.id}
                  className="plist-row plist-clickable"
                  role="row"
                  style={{ gridTemplateColumns: gridCols }}
                  onClick={() =>
                    navigate(`/renter/products/${p.id}`, {
                      state: { from: location.pathname + location.search },
                    })
                  }
                >
                  <div className="c t" role="cell">
                    <div className="plist-titlecell">
                      <div className="thumb" style={{ backgroundImage: `url(${p.image_url || ""})` }} />
                      <div className="meta">
                        <div className="name">{p.title}</div>
                        <div className="sub line-clamp-1">
                          In cart: {inCart} • Remaining: {remaining}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="c" role="cell">
                    {categoryMap[p.category_id] || p.category_id}
                  </div>

                  <div className="c" role="cell">
                    ${Number(p.price_per_day ?? 0).toFixed(2)}
                  </div>

                  <div className="c" role="cell">{p.quantity}</div>

                  <div className="c" role="cell">
                    {p.location_city}, {p.location_state} {p.location_zip}
                  </div>

                  <div className="c" role="cell" onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <button className="btn ghost" disabled={!canDec} onClick={onDec}>-</button>
                      <input
                        type="number"
                        min={1}
                        value={clampedDesired}
                        onChange={onInput}
                        onBlur={onBlur}
                        style={{ width: 72, textAlign: "center" }}
                      />
                      <button className="btn ghost" disabled={!canInc} onClick={onInc}>+</button>
                    </div>
                  </div>

                  <div className="c a" role="cell" onClick={(e) => e.stopPropagation()}>
                    <button className="btn primary" disabled={!canAdd} onClick={onAdd}>
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
