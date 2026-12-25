import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { optimizeImg, money, photos, sizesInStock, waLink } from "./api";
import { STORE, genderLabel } from "./config";
import { useCart } from "./cart";

const PATHS = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>,
  bag: <path d="M5 8h14l1 13H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />,
  wa: <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.1z" />,
};
export const Icon = ({ name, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{PATHS[name]}</svg>
);

export const productMeta = (p) => [p.gender && genderLabel(p.gender), p.category].filter(Boolean).join(", ");

// Phones have no hover, so they never download the second photo.
const canHover = window.matchMedia("(hover: hover)").matches;

const sizeText = (list) => (list.length > 5 ? `Sizes ${list[0]} to ${list[list.length - 1]}` : `Size${list.length > 1 ? "s" : ""} ${list.join(", ")}`);

export const ProductCard = memo(function ProductCard({ p, size }) {
  const [first, other] = photos(p);
  const second = canHover ? other : undefined;
  const sizes = sizesInStock(p);
  const colors = p.colors?.length || 0;
  const src = (u) => ({ src: optimizeImg(u, 500), srcSet: `${optimizeImg(u, 360)} 360w, ${optimizeImg(u, 500)} 500w`, sizes: "(max-width: 700px) 50vw, 300px" });
  return (
    <Link to={`/product/${p._id}${size ? `?size=${encodeURIComponent(size)}` : ""}`} className="card">
      <div className={`card-img ${second ? "two" : ""}`}>
        {first ? <img {...src(first)} alt={p.name} loading="lazy" decoding="async" /> : <span className="noimg">Photo coming soon</span>}
        {second && <img className="alt" {...src(second)} alt="" loading="lazy" decoding="async" />}
        {p.stockQuantity > 0 && p.stockQuantity <= 3 && <span className="badge">Only {p.stockQuantity} left</span>}
      </div>
      <h3>{p.name}</h3>
      <p className="price">{money(p.sellingPrice)}</p>
      <p className="meta">{sizes.length > 0 && sizeText(sizes)}{colors > 1 && <span>{colors} colors</span>}</p>
    </Link>
  );
});

export const Grid = ({ loading, list, size }) => (
  <div className="grid" aria-busy={loading}>
    {loading
      ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="card"><div className="card-img skel" /><div className="skel bar-a" /><div className="skel bar-b" /></div>)
      : list.map((p) => <ProductCard key={p._id} p={p} size={size} />)}
  </div>
);

// Shown when a first visit has to wait for the server to wake up.
export function SlowNote({ loading }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) return setSlow(false);
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [loading]);
  return <p className="note" role="status">{slow ? "Still loading the shoes. The first visit can take up to a minute." : ""}</p>;
}

export const LoadError = ({ retry }) => (
  <div className="state">
    <h2>The shoes did not load</h2>
    <p>Check your internet and try again, or ask for our latest pairs on WhatsApp.</p>
    <div className="row"><button className="btn" onClick={() => retry()}>Try again</button><a className="btn line-btn" href={waLink("Hello, please share your latest shoes.")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></div>
  </div>
);

export function Toast() {
  const { items, count, open, setOpen } = useCart();
  const prev = useRef(count);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const grew = count > prev.current;
    prev.current = count;
    if (open) return setShow(false);
    if (!grew) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 4500);
    return () => clearTimeout(t);
  }, [count, open]);
  return (
    <div className={`toast ${show ? "show" : ""}`} role="status">
      {show && items.length > 0 && <><span>Added to cart</span><button onClick={() => setOpen(true)}>View cart</button></>}
    </div>
  );
}

const EMPTY = { name: "", phone: "", address: "", note: "" };

export function CartDrawer() {
  const { items, dispatch, lineKey, total, count, open, setOpen } = useCart();
  const [form, setForm] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const closeRef = useRef(null), formRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; back?.focus?.(); };
  }, [open]);

  // Any change to the cart means the sent message is out of date.
  useEffect(() => setSent(false), [items]);

  const errors = {
    name: !form.name.trim() && "Write your name",
    phone: form.phone.replace(/\D/g, "").length < 10 && "Write a full phone number, like 0300 1234567",
    address: !form.address.trim() && "Write your address with the city",
  };
  const valid = !Object.values(errors).some(Boolean);

  const lines = items.map((i, n) =>
    `${n + 1}. ${i.name}${i.size ? ` | Size: ${i.size}` : ""}${i.color ? ` | Color: ${i.color}` : ""}\n   ${i.qty} x ${money(i.price)} = ${money(i.qty * i.price)}\n   ${location.origin}/product/${i.id}`);
  const msg = `*New Order - ${STORE.name}*\n\n*Customer:* ${form.name.trim()}\n*Phone:* ${form.phone.trim()}\n*Address:* ${form.address.trim()}\n\n*Items:*\n${lines.join("\n")}\n\n*Total: ${money(total)}*${form.note.trim() ? `\n\n*Note:* ${form.note.trim()}` : ""}`;

  const send = (e) => {
    if (valid) return setSent(true); // the link itself opens WhatsApp
    e.preventDefault();
    setTried(true);
    const bad = Object.keys(errors).find((k) => errors[k]);
    formRef.current?.querySelector(`[name=${bad}]`)?.focus();
  };
  const finish = () => { dispatch({ type: "clear" }); setForm({ ...form, note: "" }); setTried(false); setOpen(false); };

  const field = (k, label, props = {}, Tag = "input") => (
    <label className="fld">
      <span>{label}</span>
      <Tag name={k} value={form[k]} onChange={set(k)} aria-invalid={tried && !!errors[k]} {...props} />
      {tried && errors[k] && <em>{errors[k]}</em>}
    </label>
  );

  return (
    <>
      <div className={`overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} role="dialog" aria-modal="true" aria-label="Your cart" inert={open ? undefined : ""}>
        <header><h2>Your cart{count > 0 && ` (${count})`}</h2><button ref={closeRef} className="x" onClick={() => setOpen(false)} aria-label="Close cart">&times;</button></header>
        <div className="drawer-body">
          {!items.length && (
            <div className="state"><h3>No shoes here yet</h3><p>Pick a pair and a size, and it will show up here.</p><Link to="/shop" className="btn" onClick={() => setOpen(false)}>See all shoes</Link></div>
          )}
          {items.map((i) => {
            const k = lineKey(i);
            return (
              <div className="line" key={k}>
                {i.img ? <img src={optimizeImg(i.img, 180)} alt="" /> : <span className="line-ph" />}
                <div className="line-info">
                  <strong>{i.name}</strong>
                  <small>{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(", ")}</small>
                  <div className="qty">
                    <button disabled={i.qty <= 1} aria-label="One less" onClick={() => dispatch({ type: "qty", key: k, qty: i.qty - 1 })}>&minus;</button>
                    <span>{i.qty}</span>
                    <button disabled={i.qty >= i.max} aria-label="One more" onClick={() => dispatch({ type: "qty", key: k, qty: i.qty + 1 })}>+</button>
                  </div>
                </div>
                <div className="line-end"><b>{money(i.qty * i.price)}</b><button className="link" onClick={() => dispatch({ type: "remove", key: k })}>Remove</button></div>
              </div>
            );
          })}
          {items.length > 0 && (
            <div className="form" ref={formRef}>
              <h3>Where should we send it?</h3>
              {field("name", "Full name", { autoComplete: "name" })}
              {field("phone", "Phone number", { inputMode: "tel", autoComplete: "tel" })}
              {field("address", "Address and city", { rows: 2, autoComplete: "street-address" }, "textarea")}
              {field("note", "Note (optional)")}
            </div>
          )}
        </div>
        {items.length > 0 && (
          <footer>
            {sent ? (
              <div className="sent" role="status">
                <b>Did you press send in WhatsApp?</b>
                <p>Your order reaches us once the message is sent. We will confirm it with you there.</p>
                <div className="row"><button className="btn" onClick={finish}>Yes, empty my cart</button><a className="btn line-btn" href={waLink(msg)} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a></div>
              </div>
            ) : (
              <>
                <div className="total"><span>Total</span><b>{money(total)}</b></div>
                <a className="btn wa" href={waLink(msg)} target="_blank" rel="noopener noreferrer" onClick={send}><Icon name="wa" />Send order on WhatsApp</a>
              </>
            )}
          </footer>
        )}
      </aside>
    </>
  );
}
