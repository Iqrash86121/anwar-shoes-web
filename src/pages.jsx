import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useProducts, optimizeImg, money, photos, colorPhoto, sizeQty } from "./api";
import { STORE, GENDERS, genderLabel } from "./config";
import { useCart } from "./cart";
import { Grid, ProductCard } from "./components";

export function Home() {
  const { data = [], isLoading } = useProducts();
  const latest = data.slice(0, 8);
  const hero = data.find((p) => photos(p)[0]);
  return (
    <>
      <section className="hero">
        <div className="hero-arc" aria-hidden="true" />
        <div className="wrap hero-in">
          <div>
            <span className="pill">Anwar Shoes House</span>
            <h1>{STORE.tagline}.</h1>
            <p>Quality footwear for men, women and kids. Choose your pair and order in minutes on WhatsApp.</p>
            <div className="row"><Link to="/shop" className="btn gold">Shop the collection</Link><Link to="/contact" className="btn ghost">Contact us</Link></div>
          </div>
          {hero && <div className="hero-media"><img className="hero-img" src={optimizeImg(photos(hero)[0], 700)} alt={hero.name} /><Link to={`/product/${hero._id}`} className="hero-tag"><small>New arrival</small><b>{hero.name}</b><span>{money(hero.sellingPrice)}</span></Link></div>}
        </div>
      </section>
      <section className="wrap sec">
        <h2 className="h2">Shop by category</h2><p className="sub">Find the right fit for everyone.</p>
        <div className="tiles">
          {GENDERS.map((g) => {
            const im = photos(data.find((p) => p.gender === g && photos(p)[0]) || {})[0];
            return (
              <Link key={g} to={`/shop?gender=${g}`} className="tile" style={im ? { "--img": `url(${optimizeImg(im, 500)})` } : undefined}>
                <span className="tile-n">{data.filter((p) => p.gender === g).length} styles</span><b>{genderLabel(g)}</b><i>Explore &rsaquo;</i>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="wrap sec">
        <div className="sec-head"><h2 className="h2">New arrivals</h2><Link to="/shop" className="link">View all</Link></div>
        <Grid loading={isLoading} list={latest} />
      </section>
      <section className="band">
        <div className="wrap perks">
          <div><b>Order on WhatsApp</b><p>Add to cart and send your order in one tap.</p></div>
          <div><b>For the whole family</b><p>Men, women, juniors, kids and new born collections in many sizes.</p></div>
          <div><b>Live stock</b><p>Only items that are in stock are shown.</p></div>
        </div>
      </section>
      <section className="wrap sec">
        <div className="cta">
          <div><h2>Found your pair?</h2><p>Add it to your cart and send the order on WhatsApp. We confirm it with you directly.</p></div>
          <Link to="/shop" className="btn gold">Start shopping</Link>
        </div>
      </section>
    </>
  );
}

export function Shop() {
  const { data = [], isLoading, isError, refetch } = useProducts();
  const [sp, setSp] = useSearchParams();
  const gender = sp.get("gender") || "All", category = sp.get("category") || "All", sort = sp.get("sort") || "new", q = (sp.get("q") || "").toLowerCase();
  const set = (k, v) => { const n = new URLSearchParams(sp); v && v !== "All" ? n.set(k, v) : n.delete(k); if (k === "gender") n.delete("category"); setSp(n, { replace: true }); };

  const cats = useMemo(() => ["All", ...new Set(data.filter((p) => gender === "All" || p.gender === gender).map((p) => p.category).filter(Boolean))], [data, gender]);
  const list = useMemo(() => {
    const l = data.filter((p) => (gender === "All" || p.gender === gender) && (category === "All" || p.category === category) && (!q || p.name.toLowerCase().includes(q)));
    if (sort === "low") l.sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sort === "high") l.sort((a, b) => b.sellingPrice - a.sellingPrice);
    return l;
  }, [data, gender, category, sort, q]);

  return (
    <div className="wrap sec">
      <h1 className="h1">Shop</h1>
      <div className="bar">
        <div className="chips">{["All", ...GENDERS].map((g) => <button key={g} className={`chip ${g === gender ? "on" : ""}`} onClick={() => set("gender", g)}>{genderLabel(g)}</button>)}</div>
        <div className="bar-r">
          <input className="field" type="search" placeholder="Search shoes" defaultValue={sp.get("q") || ""} onChange={(e) => set("q", e.target.value)} />
          <select className="field" value={sort} onChange={(e) => set("sort", e.target.value)}>
            <option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>
      </div>
      <div className="chips sub">{cats.map((c) => <button key={c} className={`chip ${c === category ? "on" : ""}`} onClick={() => set("category", c)}>{c}</button>)}</div>
      {isError && <p className="empty">Could not load products. <button className="link" onClick={() => refetch()}>Try again</button></p>}
      {!isLoading && !isError && !list.length && <p className="empty">No products match your filters.</p>}
      <p className="count">{!isLoading && `${list.length} products`}</p>
      <Grid loading={isLoading} list={list} />
    </div>
  );
}

// Full-screen photo viewer: click the photo to open, arrows / swipe-less buttons to move, Esc or click outside to close.
function Lightbox({ images, start, onClose, alt }) {
  const [i, setI] = useState(start);
  const many = images.length > 1;
  const go = (d) => setI((x) => (x + d + images.length) % images.length);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (many && e.key === "ArrowRight") go(1);
      else if (many && e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <button className="lb-close" onClick={onClose} aria-label="Close">&times;</button>
      {many && <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous">&#8249;</button>}
      <img src={optimizeImg(images[i], 1600)} alt={alt} onClick={(e) => e.stopPropagation()} />
      {many && <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next">&#8250;</button>}
      {many && <span className="lb-count">{i + 1} / {images.length}</span>}
    </div>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const { data = [], isLoading } = useProducts();
  const { dispatch, setOpen } = useCart();
  const p = data.find((x) => x._id === id);
  const [zoom, setZoom] = useState(false), [img, setImg] = useState(null), [size, setSize] = useState(""), [color, setColor] = useState(""), [qty, setQty] = useState(1);
  if (isLoading) return <div className="wrap sec"><div className="skel" style={{ height: 420 }} /></div>;
  if (!p) return <div className="wrap sec empty">Product not found. <Link to="/shop" className="link">Back to shop</Link></div>;

  const gallery = photos(p);

  // Stock can be tracked per color and size (variants), per size only, or as one total.
  const variants = p.variants || [];
  const hasVariants = variants.length > 0;
  const colorTotal = (name) => variants.filter((v) => v.color === name).reduce((n, v) => n + v.quantity, 0);
  const colorOut = (name) => hasVariants && colorTotal(name) <= 0;
  const c = color || (hasVariants ? p.colors?.find((x) => !colorOut(x)) : p.colors?.[0]) || p.colors?.[0] || "";

  // Sold-out sizes stay visible but cannot be picked.
  const sizeList = hasVariants
    ? variants.filter((v) => v.color === c && v.size).map((v) => ({ size: v.size, qty: v.quantity }))
    : p.sizeStock?.length
      ? p.sizeStock.map((r) => ({ size: r.size, qty: r.quantity }))
      : (p.sizes || []).map((x) => ({ size: x, qty: null }));
  const firstAvailable = sizeList.find((x) => x.qty === null || x.qty > 0)?.size || "";
  const s = size && sizeList.some((x) => x.size === size) ? size : firstAvailable;

  // Quantity limit = stock of the chosen color + size (or size, or total stock)
  const variantQty = hasVariants ? variants.find((v) => v.color === c && (v.size || "") === (s || ""))?.quantity : undefined;
  const max = hasVariants ? variantQty ?? 0 : sizeQty(p, s) ?? p.stockQuantity;
  const q = Math.max(1, Math.min(qty, max));

  // The photo follows the chosen color; clicking a thumbnail overrides it.
  const shown = img !== null ? gallery[img] : colorPhoto(p, c) || gallery[0];

  const selectColor = (name) => { setColor(name); setImg(null); setSize(""); setQty(1); };
  const pickThumb = (u, i) => {
    setImg(i);
    const match = (p.colorImages || []).find((ci) => ci.image === u);
    if (match) { setColor(match.color); setSize(""); setQty(1); }
  };
  const pickSize = (x) => { setSize(x); setQty(1); };

  const add = (open) => {
    dispatch({ type: "add", item: { id: p._id, name: p.name, price: p.sellingPrice, size: s, color: c, qty: q, max, img: colorPhoto(p, c) || gallery[0] || "" } });
    if (open) setOpen(true);
  };
  const related = data.filter((x) => x.category === p.category && x._id !== p._id).slice(0, 4);

  return (
    <div className="wrap sec">
      <p className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</p>
      <div className="detail">
        <div>
          <div className={`main-img ${shown ? "zoomable" : ""}`} onClick={() => shown && setZoom(true)}>{shown ? <img src={optimizeImg(shown, 800)} alt={p.name} /> : <span className="noimg">No photo</span>}{shown && <span className="zoom-hint">Tap to enlarge</span>}</div>
          {gallery.length > 1 && <div className="thumbs">{gallery.map((u, i) => <button key={u} className={u === shown ? "on" : ""} onClick={() => pickThumb(u, i)}><img src={optimizeImg(u, 120)} alt="" loading="lazy" /></button>)}</div>}
        </div>
        <div className="info">
          <p className="cat">{genderLabel(p.gender)} &middot; {p.category}</p>
          <h1 className="h1">{p.name}</h1>
          <p className="price big">{money(p.sellingPrice)}</p>
          {p.description && <p className="desc">{p.description}</p>}
          {p.colors?.length > 0 && (
            <>
              <h4>Color{c ? `: ${c}` : ""}</h4>
              <div className="chips">
                {p.colors.map((x) => {
                  const ph = colorPhoto(p, x);
                  return (
                    <button key={x} disabled={colorOut(x)} className={`chip ${x === c ? "on" : ""} ${ph ? "has-img" : ""} ${colorOut(x) ? "out" : ""}`} onClick={() => selectColor(x)}>
                      {ph && <img className="chip-img" src={optimizeImg(ph, 60)} alt="" />}{x}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {sizeList.length > 0 && (
            <>
              <h4>Size</h4>
              <div className="chips">
                {sizeList.map((x) => {
                  const out = x.qty !== null && x.qty <= 0;
                  return (
                    <button key={x.size} disabled={out} className={`chip ${x.size === s ? "on" : ""} ${out ? "out" : ""}`} onClick={() => pickSize(x.size)}>
                      {x.size}{x.qty !== null && x.qty > 0 && x.qty <= 3 && <small> &middot; {x.qty} left</small>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <h4>Quantity</h4>
          <div className="qty lg"><button onClick={() => setQty(Math.max(1, q - 1))}>&minus;</button><span>{q}</span><button onClick={() => setQty(Math.min(max, q + 1))}>+</button></div>
          {max > 0 && max <= 5 && <p className="stock-hint">Only {max} left{s ? " in this size" : ""}</p>}
          <div className="row"><button className="btn gold" disabled={max < 1} onClick={() => add(true)}>Buy now</button><button className="btn ghost dark" disabled={max < 1} onClick={() => add(false)}>Add to cart</button></div>
        </div>
      </div>
      {zoom && shown && <Lightbox images={gallery} start={Math.max(0, gallery.indexOf(shown))} alt={p.name} onClose={() => setZoom(false)} />}
      {related.length > 0 && <><h2 className="h2" style={{ marginTop: 48 }}>You may also like</h2><div className="grid">{related.map((x) => <ProductCard key={x._id} p={x} />)}</div></>}
    </div>
  );
}

export function Contact() {
  return (
    <div className="wrap sec narrow">
      <h1 className="h1">Contact us</h1>
      <p className="desc">{STORE.about}</p>
      <div className="box">
        <h3>Order or ask a question</h3>
        <p>Message us on WhatsApp and we will reply as soon as possible.</p>
        <a className="btn wa" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hello, I have a question about your shoes.")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
      </div>
    </div>
  );
}
