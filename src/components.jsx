import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { optimizeImg, money, photos } from "./api";
import { STORE, genderLabel } from "./config";
import { useCart } from "./cart";

export const ProductCard = memo(function ProductCard({ p }) {
  return (
    <Link to={`/product/${p._id}`} className="card">
      <div className="card-img">
        {photos(p)[0] ? <img src={optimizeImg(photos(p)[0])} alt={p.name} loading="lazy" decoding="async" /> : <span className="noimg">No photo</span>}
        {p.stockQuantity <= 3 && <span className="badge">Only {p.stockQuantity} left</span>}
      </div>
      <div className="card-body">
        <p className="cat">{genderLabel(p.gender)} &middot; {p.category}</p>
        <h3>{p.name}</h3>
        <p className="price">{money(p.sellingPrice)}</p>
      </div>
    </Link>
  );
});

export const Grid = ({ loading, list }) => (
  <div className="grid">
    {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="card skel" />) : list.map((p) => <ProductCard key={p._id} p={p} />)}
  </div>
);

export function CartDrawer() {
  const { items, dispatch, lineKey, total, open, setOpen } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const valid = items.length && form.name.trim() && form.phone.trim() && form.address.trim();

  const sendOrder = () => {
    const lines = items.map((i, n) =>
      `${n + 1}. ${i.name}${i.size ? ` | Size: ${i.size}` : ""}${i.color ? ` | Color: ${i.color}` : ""}\n   ${i.qty} x ${money(i.price)} = ${money(i.qty * i.price)}`);
    const msg = `*New Order - ${STORE.name}*\n\n*Customer:* ${form.name}\n*Phone:* ${form.phone}\n*Address:* ${form.address}\n\n*Items:*\n${lines.join("\n")}\n\n*Total: ${money(total)}*${form.note ? `\n\n*Note:* ${form.note}` : ""}`;
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    dispatch({ type: "clear" });
    setOpen(false);
  };

  return (
    <>
      <div className={`overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <header><h2>Your cart</h2><button className="x" onClick={() => setOpen(false)} aria-label="Close cart">&times;</button></header>
        <div className="drawer-body">
          {!items.length && <p className="empty">Your cart is empty.</p>}
          {items.map((i) => {
            const k = lineKey(i);
            return (
              <div className="line" key={k}>
                {i.img && <img src={optimizeImg(i.img, 120)} alt="" />}
                <div className="line-info">
                  <strong>{i.name}</strong>
                  <small>{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")}</small>
                  <div className="qty">
                    <button onClick={() => dispatch({ type: "qty", key: k, qty: i.qty - 1 })}>&minus;</button>
                    <span>{i.qty}</span>
                    <button onClick={() => dispatch({ type: "qty", key: k, qty: i.qty + 1 })}>+</button>
                    <button className="rm" onClick={() => dispatch({ type: "remove", key: k })}>Remove</button>
                  </div>
                </div>
                <b>{money(i.qty * i.price)}</b>
              </div>
            );
          })}
          {items.length > 0 && (
            <div className="form">
              <input placeholder="Full name *" value={form.name} onChange={set("name")} />
              <input placeholder="Phone number *" inputMode="tel" value={form.phone} onChange={set("phone")} />
              <textarea placeholder="Delivery address *" rows="2" value={form.address} onChange={set("address")} />
              <input placeholder="Notes (optional)" value={form.note} onChange={set("note")} />
            </div>
          )}
        </div>
        <footer>
          <div className="total"><span>Total</span><b>{money(total)}</b></div>
          <button className="btn wa" disabled={!valid} onClick={sendOrder}>Place order on WhatsApp</button>
        </footer>
      </aside>
    </>
  );
}
