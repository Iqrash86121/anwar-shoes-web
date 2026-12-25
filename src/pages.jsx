import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useProducts, optimizeImg, money, photos, colorPhoto, sizeQty, sizesInStock, allSizes, waLink } from "./api";
import { STORE, GENDERS, genderLabel } from "./config";
import { useCart } from "./cart";
import { Grid, Icon, LoadError, ProductCard, SlowNote, productMeta } from "./components";

const useTitle = (t) => useEffect(() => { document.title = t ? `${t} | ${STORE.name}` : `${STORE.name} | Men, Women & Kids Footwear`; }, [t]);

/* ---------- Home ---------- */

function Hero({ data }) {
  const picks = useMemo(() => data.filter((p) => photos(p)[0]).slice(0, 4), [data]);
  const [at, setAt] = useState(0);
  const p = picks[at] || picks[0];
  return (
    <section className="hero">
      <div className="hero-text">
        <h1>{STORE.tagline}</h1>
        <p>Shoes for men, women and kids. Pick your pair, choose your size and order on WhatsApp.</p>
        <Link to="/shop" className="btn">See all shoes</Link>
        {picks.length > 1 && (
          <div className="picks" role="group" aria-label="Newest pairs">
            {picks.map((x, i) => (
              <button key={x._id} aria-pressed={x === p} aria-label={x.name} onClick={() => setAt(i)}><img src={optimizeImg(photos(x)[0], 180)} alt="" /></button>
            ))}
          </div>
        )}
      </div>
      <div className="hero-media">
        {p ? (
          <>
            <img key={p._id} src={optimizeImg(photos(p)[0], 700)} srcSet={`${optimizeImg(photos(p)[0], 700)} 700w, ${optimizeImg(photos(p)[0], 1200)} 1200w`} sizes="(max-width: 700px) 230px, 50vw" alt={p.name} fetchpriority="high" />
            <Link to={`/product/${p._id}`} className="hero-tag"><b>{p.name}</b><span>{money(p.sellingPrice)}</span></Link>
          </>
        ) : <img className="hero-mark" src={STORE.mark} alt="" />}
      </div>
    </section>
  );
}

// Shoppers know their size before they know the style, so size comes first.
function SizeFinder({ data }) {
  // "All" keeps this section working when products have no gender set.
  const byGender = GENDERS.filter((g) => data.some((p) => p.gender === g && sizesInStock(p).length));
  const groups = byGender.length ? byGender : data.some((p) => sizesInStock(p).length) ? ["All"] : [];
  const [pick, setPick] = useState("");
  const g = groups.includes(pick) ? pick : groups[0];
  if (!g) return null;
  const list = g === "All" ? data : data.filter((p) => p.gender === g);
  return (
    <section className="sizes">
      <div className="wrap">
        <div className="sizes-head">
          <h2>What is your size?</h2>
          {groups.length > 1 && <div className="tabs" role="group" aria-label="Who is it for">
            {groups.map((x) => <button key={x} aria-pressed={x === g} onClick={() => setPick(x)}>{genderLabel(x)}</button>)}
          </div>}
        </div>
        <div className="ruler">
          {allSizes(list).map((s) => {
            const n = list.filter((p) => sizesInStock(p).includes(s)).length;
            return <Link key={s} to={`/shop?${g === "All" ? "" : `gender=${g}&`}size=${encodeURIComponent(s)}`}><b>{s.split(" (")[0]}{s.includes(" (") && <small> ({s.split(" (")[1]}</small>}</b><span>{n} {n === 1 ? "style" : "styles"}</span></Link>;
          })}
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const { data = [], isLoading, isError, refetch } = useProducts();
  useTitle("");
  const failed = isError && !data.length;
  const groups = GENDERS.map((g) => ({ g, items: data.filter((p) => p.gender === g) })).filter((x) => x.items.length);
  return (
    <>
      <Hero data={data} />
      <SizeFinder data={data} />
      <section className="wrap sec">
        <div className="sec-head"><h2>New arrivals</h2><Link to="/shop" className="link">See all shoes</Link></div>
        <SlowNote loading={isLoading} />
        {failed ? <LoadError retry={refetch} /> : <Grid loading={isLoading} list={data.slice(0, 8)} />}
      </section>
      {groups.length > 0 && (
        <section className="wrap sec">
          <h2>Shop for</h2>
          <div className="tiles">
            {groups.map(({ g, items }) => {
              const im = photos(items.find((p) => photos(p)[0]))[0];
              return (
                <Link key={g} to={`/shop?gender=${g}`} className="tile">
                  <div>{im && <img src={optimizeImg(im, 500)} srcSet={`${optimizeImg(im, 500)} 500w, ${optimizeImg(im, 800)} 800w`} sizes="(max-width: 700px) 160px, 50vw" alt="" loading="lazy" />}</div>
                  <b>{genderLabel(g)}</b><span>{items.length} {items.length === 1 ? "style" : "styles"}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <section className="how">
        <div className="wrap">
          <h2>How to order</h2>
          <ol>
            <li><b>Choose your pair</b><p>Pick a color and size. Only sizes in stock can be selected.</p></li>
            <li><b>Send your cart</b><p>Add your name and address. The order opens in WhatsApp, ready to send.</p></li>
            <li><b>We confirm it</b><p>We reply on WhatsApp and confirm the order with you directly.</p></li>
          </ol>
        </div>
      </section>
    </>
  );
}

/* ---------- Shop ---------- */

const FILTERS = ["gender", "category", "size", "q"];

export function Shop() {
  const { data = [], isLoading, isError, refetch } = useProducts();
  const [sp, setSp] = useSearchParams();
  const gender = sp.get("gender") || "All", category = sp.get("category") || "All", size = sp.get("size") || "", sort = sp.get("sort") || "new", term = sp.get("q") || "";
  const q = term.trim().toLowerCase();
  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    v && v !== "All" ? n.set(k, v) : n.delete(k);
    if (k === "gender") { n.delete("category"); n.delete("size"); }
    setSp(n, { replace: true });
  };
  const clear = () => { const n = new URLSearchParams(sp); FILTERS.forEach((k) => n.delete(k)); setSp(n, { replace: true }); };

  const inGender = useMemo(() => data.filter((p) => gender === "All" || p.gender === gender), [data, gender]);
  const cats = useMemo(() => [...new Set(inGender.map((p) => p.category).filter(Boolean))], [inGender]);
  const sizes = useMemo(() => allSizes(inGender.filter((p) => category === "All" || p.category === category)), [inGender, category]);
  const list = useMemo(() => {
    const l = inGender.filter((p) => (category === "All" || p.category === category) && (!size || sizesInStock(p).includes(size)) && (!q || `${p.name} ${p.category || ""}`.toLowerCase().includes(q)));
    if (sort === "low") l.sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sort === "high") l.sort((a, b) => b.sellingPrice - a.sellingPrice);
    return l;
  }, [inGender, category, size, sort, q]);

  const title = gender === "All" ? "All shoes" : genderLabel(gender);
  useTitle(title);
  const filtered = FILTERS.some((k) => sp.get(k));
  const failed = isError && !data.length;

  return (
    <div className="wrap sec shop">
      <h1>{title}</h1>
      <div className="filters">
        <div className="chips" role="group" aria-label="Who is it for">
          {["All", ...GENDERS].map((g) => <button key={g} className="chip" aria-pressed={g === gender} onClick={() => set("gender", g)}>{genderLabel(g)}</button>)}
        </div>
        <div className="selects">
          <input className="field" type="search" aria-label="Search shoes" placeholder="Search by name" value={term} onChange={(e) => set("q", e.target.value)} />
          {cats.length > 1 && <select className="field" aria-label="Type of shoe" value={category} onChange={(e) => set("category", e.target.value)}><option value="All">All types</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>}
          <select className="field" aria-label="Sort" value={sort} onChange={(e) => set("sort", e.target.value === "new" ? "" : e.target.value)}>
            <option value="new">Newest first</option><option value="low">Lowest price first</option><option value="high">Highest price first</option>
          </select>
        </div>
        {sizes.length > 0 && (
          <div className="size-row" role="group" aria-label="Size"><span>Size</span>
            {sizes.map((s) => <button key={s} className="size" aria-pressed={s === size} onClick={() => set("size", s === size ? "" : s)}>{s}</button>)}
          </div>
        )}
      </div>
      {failed ? <LoadError retry={refetch} /> : (
        <>
          <SlowNote loading={isLoading} />
          {!isLoading && <p className="count" role="status">{list.length} {list.length === 1 ? "style" : "styles"}{size && ` in size ${size}`}{filtered && <button className="link" onClick={clear}>Clear filters</button>}</p>}
          {!isLoading && !list.length ? (
            <div className="state"><h2>No shoes match these filters</h2><p>Try another size or type, or ask us on WhatsApp if we can find it.</p>
              <div className="row"><button className="btn" onClick={clear}>Clear filters</button><a className="btn line-btn" target="_blank" rel="noopener noreferrer" href={waLink(`Hello, I am looking for ${gender === "All" ? "" : `${genderLabel(gender)} `}shoes${size ? ` in size ${size}` : ""}.`)}>Ask on WhatsApp</a></div></div>
          ) : <Grid loading={isLoading} list={list} size={size} />}
        </>
      )}
    </div>
  );
}

/* ---------- Product ---------- */

// Full-screen photo viewer: arrows, swipe or buttons to move, Esc or a click outside to close.
function Lightbox({ images, start, onClose, alt }) {
  const [i, setI] = useState(start);
  const many = images.length > 1;
  const x0 = useRef(null), closeRef = useRef(null);
  const go = (d) => setI((x) => (x + d + images.length) % images.length);
  useEffect(() => {
    const back = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (many && e.key === "ArrowRight") go(1);
      else if (many && e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; back?.focus?.(); };
  }, []);
  const end = (e) => {
    const d = e.changedTouches[0].clientX - x0.current;
    if (many && Math.abs(d) > 50) go(d < 0 ? 1 : -1);
  };
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${alt} photos`} onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={end}>
      <button ref={closeRef} className="lb-close" onClick={onClose} aria-label="Close">&times;</button>
      {many && <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous photo">&#8249;</button>}
      <img src={optimizeImg(images[i], 1600)} alt={alt} onClick={(e) => e.stopPropagation()} />
      {many && <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next photo">&#8250;</button>}
      {many && <span className="lb-count">{i + 1} of {images.length}</span>}
    </div>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const { data = [], isLoading, isFetching, isError, refetch } = useProducts();
  const p = data.find((x) => x._id === id);
  useTitle(p?.name);
  if (!p && isError) return <div className="wrap sec"><LoadError retry={refetch} /></div>;
  if (!p && (isLoading || isFetching)) return <div className="wrap sec"><SlowNote loading /><div className="detail"><div className="main-img skel" /><div><div className="skel bar-a" /><div className="skel bar-b" /></div></div></div>;
  if (!p) return <div className="wrap sec state"><h1>This pair is no longer available</h1><p>It may be sold out. See what is in stock now.</p><Link to="/shop" className="btn">See all shoes</Link></div>;
  // key: a new product starts with a clean color, size and photo choice
  return <Product key={id} p={p} data={data} />;
}

function Product({ p, data }) {
  const [sp] = useSearchParams();
  const wanted = sp.get("size") || "";
  const { dispatch, setOpen } = useCart();
  const [zoom, setZoom] = useState(false), [img, setImg] = useState(null), [color, setColor] = useState(""), [size, setSize] = useState(wanted), [qty, setQty] = useState(1), [ask, setAsk] = useState(false);
  const sizeRef = useRef(null);
  const gallery = photos(p);

  // Stock can be tracked per color and size (variants), per size only, or as one total.
  const variants = p.variants || [];
  const hasVariants = variants.length > 0;
  const colorOut = (name) => hasVariants && variants.filter((v) => v.color === name).reduce((n, v) => n + v.quantity, 0) <= 0;
  const hasWanted = (name) => variants.some((v) => v.color === name && String(v.size) === wanted && v.quantity > 0);
  const c = color || (hasVariants && ((wanted && p.colors?.find(hasWanted)) || p.colors?.find((x) => !colorOut(x)))) || p.colors?.[0] || "";

  // Sold-out sizes stay visible but cannot be picked.
  const sizedVariants = variants.some((v) => v.size);
  const sizeList = sizedVariants
    ? variants.filter((v) => v.color === c && v.size).map((v) => ({ size: v.size, qty: v.quantity }))
    : p.sizeStock?.length
      ? p.sizeStock.map((r) => ({ size: r.size, qty: r.quantity }))
      : (p.sizes || []).map((x) => ({ size: x, qty: null }));
  const open = sizeList.filter((x) => x.qty === null || x.qty > 0);
  // The shopper picks the size, so nobody orders the wrong one by accident. A single size is picked for them.
  const s = open.find((x) => String(x.size) === String(size))?.size || (sizeList.length === 1 && open.length === 1 ? open[0].size : "");
  const needSize = sizeList.length > 0 && !s;

  // Quantity limit = stock of the chosen color + size (or size, or total stock)
  const stock = hasVariants
    ? (needSize ? (open.length ? 1 : 0) : variants.find((v) => v.color === c && (!sizedVariants || (v.size || "") === (s || "")))?.quantity ?? 0)
    : sizeQty(p, s) ?? p.stockQuantity ?? 0;
  const max = !hasVariants && needSize && !open.length ? 0 : stock;
  const soldOut = max < 1;
  const q = needSize ? 1 : Math.max(1, Math.min(qty, max));

  // The photo follows the chosen color; clicking a thumbnail overrides it.
  const shown = img !== null ? gallery[img] : colorPhoto(p, c) || gallery[0];

  const selectColor = (name) => { setColor(name); setImg(null); setQty(1); };
  const pickThumb = (u, i) => {
    setImg(i);
    const match = (p.colorImages || []).find((ci) => ci.image === u);
    if (match && !colorOut(match.color)) { setColor(match.color); setQty(1); }
  };
  const add = (openCart) => {
    if (needSize) {
      setAsk(true);
      sizeRef.current?.scrollIntoView({ block: "center" });
      sizeRef.current?.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
      return;
    }
    dispatch({ type: "add", item: { id: p._id, name: p.name, price: p.sellingPrice, size: s, color: c, qty: q, max, img: colorPhoto(p, c) || gallery[0] || "" } });
    if (openCart) setOpen(true);
  };

  const url = `${location.origin}/product/${p._id}`;
  const others = data.filter((x) => x._id !== p._id);
  const related = [...others.filter((x) => x.category === p.category && x.gender === p.gender), ...others.filter((x) => (x.category === p.category) !== (x.gender === p.gender))].slice(0, 4);

  return (
    <div className="wrap sec product">
      <nav className="crumb" aria-label="Breadcrumb"><Link to="/shop">All shoes</Link>{p.gender && <> / <Link to={`/shop?gender=${p.gender}`}>{genderLabel(p.gender)}</Link></>}</nav>
      <div className="detail">
        <div className="gallery">
          {shown
            ? <button className="main-img" onClick={() => setZoom(true)} aria-label="Enlarge photo"><img src={optimizeImg(shown, 1100)} alt={p.name} /></button>
            : <div className="main-img"><span className="noimg">Photo coming soon</span></div>}
          {gallery.length > 1 && <div className="thumbs">{gallery.map((u, i) => <button key={u} aria-pressed={u === shown} aria-label={`Photo ${i + 1}`} onClick={() => pickThumb(u, i)}><img src={optimizeImg(u, 180)} alt="" loading="lazy" /></button>)}</div>}
        </div>
        <div className="info">
          <h1>{p.name}</h1>
          <p className="meta">{productMeta(p)}</p>
          <p className="price big">{money(p.sellingPrice)}</p>
          {p.colors?.length > 0 && (
            <>
              <h2>Color: <span>{c}</span></h2>
              <div className="colors">
                {p.colors.map((x) => {
                  const ph = colorPhoto(p, x);
                  const out = colorOut(x);
                  return (
                    <button key={x} disabled={out} aria-pressed={x === c} title={out ? `${x}, sold out` : x} className={ph ? "swatch" : "chip"} onClick={() => selectColor(x)}>
                      {ph ? <img src={optimizeImg(ph, 160)} alt={x} /> : x}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {sizeList.length > 0 && (
            <div ref={sizeRef}>
              <h2>Size{s && <>: <span>{s}</span></>}</h2>
              <div className="size-grid">
                {sizeList.map((x) => (
                  <button key={x.size} disabled={x.qty !== null && x.qty <= 0} className="size" aria-pressed={x.size === s} onClick={() => { setSize(x.size); setQty(1); setAsk(false); }}>{x.size}</button>
                ))}
              </div>
              {ask && needSize && <p className="warn" role="alert">Choose your size first</p>}
            </div>
          )}
          {!needSize && max > 0 && max <= 3 && <p className="warn">Only {max} left{s && open.some((x) => x.size === s && x.qty !== null) ? " in this size" : ""}</p>}
          <div className="buy">
            <div className="qty lg" role="group" aria-label="Quantity"><button aria-label="One less" disabled={q <= 1} onClick={() => setQty(q - 1)}>&minus;</button><span>{q}</span><button aria-label="One more" disabled={needSize || q >= max} onClick={() => setQty(q + 1)}>+</button></div>
            <button className="btn line-btn" disabled={soldOut} onClick={() => add(false)}>Add to cart</button>
            <button className="btn gold" disabled={soldOut} onClick={() => add(true)}>{soldOut ? "Sold out" : "Buy now"}</button>
          </div>
          <a className="ask" target="_blank" rel="noopener noreferrer" href={waLink(`Hello, I have a question about ${p.name}${s ? `, size ${s}` : ""}.\n${url}`)}><Icon name="wa" />Ask about this pair on WhatsApp</a>
          {p.description && <div className="desc"><h2>About this pair</h2><p>{p.description}</p></div>}
        </div>
      </div>
      {zoom && shown && <Lightbox images={gallery} start={Math.max(0, gallery.indexOf(shown))} alt={p.name} onClose={() => setZoom(false)} />}
      {related.length > 0 && <section className="related"><h2>You may also like</h2><div className="grid">{related.map((x) => <ProductCard key={x._id} p={x} />)}</div></section>}
    </div>
  );
}

/* ---------- Contact and 404 ---------- */

export function Contact() {
  useTitle("Contact");
  return (
    <div className="contact">
      <div className="wrap">
        <h1>Talk to us on WhatsApp</h1>
        <p>Ask about a size, a color or your order. Send a photo of the shoe you want if you have one.</p>
        <a className="btn" href={waLink("Hello, I have a question about your shoes.")} target="_blank" rel="noopener noreferrer"><Icon name="wa" />Start a chat</a>
        <p className="num">+{STORE.whatsapp}</p>
      </div>
    </div>
  );
}

export function NotFound() {
  useTitle("Page not found");
  return <div className="wrap sec state"><h1>This page does not exist</h1><p>The link may be old or mistyped.</p><Link to="/shop" className="btn">See all shoes</Link></div>;
}
