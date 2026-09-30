import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useProducts, optimizeImg, money } from "./api";
import { STORE } from "./config";
import { useCart } from "./cart";
import { Grid, ProductCard } from "./components";

const GENDERS = ["Men", "Women", "Kids", "Unisex"];

export function Home() {
  const { data = [], isLoading } = useProducts();
  const latest = data.slice(0, 8);
  const hero = data.find((p) => p.images?.[0]);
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
          {hero && <div className="hero-media"><img className="hero-img" src={optimizeImg(hero.images[0], 700)} alt={hero.name} /><Link to={`/product/${hero._id}`} className="hero-tag"><small>New arrival</small><b>{hero.name}</b><span>{money(hero.sellingPrice)}</span></Link></div>}
        </div>
      </section>
      <section className="wrap sec">
        <h2 className="h2">Shop by category</h2><p className="sub">Find the right fit for everyone.</p>
        <div className="tiles">
          {GENDERS.map((g) => {
            const im = data.find((p) => p.gender === g && p.images?.[0])?.images[0];
            return (
              <Link key={g} to={`/shop?gender=${g}`} className="tile" style={im ? { "--img": `url(${optimizeImg(im, 500)})` } : undefined}>
                <span className="tile-n">{data.filter((p) => p.gender === g).length} styles</span><b>{g}</b><i>Explore &rsaquo;</i>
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
          <div><b>For the whole family</b><p>Men, women and kids collections in many sizes.</p></div>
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
        <div className="chips">{["All", ...GENDERS].map((g) => <button key={g} className={`chip ${g === gender ? "on" : ""}`} onClick={() => set("gender", g)}>{g}</button>)}</div>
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

export function ProductPage() {
  const { id } = useParams();
  const { data = [], isLoading } = useProducts();
  const { dispatch, setOpen } = useCart();
  const p = data.find((x) => x._id === id);
  const [img, setImg] = useState(0), [size, setSize] = useState(""), [color, setColor] = useState(""), [qty, setQty] = useState(1);
  if (isLoading) return <div className="wrap sec"><div className="skel" style={{ height: 420 }} /></div>;
  if (!p) return <div className="wrap sec empty">Product not found. <Link to="/shop" className="link">Back to shop</Link></div>;

  const s = size || p.sizes?.[0] || "", c = color || p.colors?.[0] || "";
  const add = (open) => {
    dispatch({ type: "add", item: { id: p._id, name: p.name, price: p.sellingPrice, size: s, color: c, qty, max: p.stockQuantity, img: p.images?.[0] || "" } });
    if (open) setOpen(true);
  };
  const related = data.filter((x) => x.category === p.category && x._id !== p._id).slice(0, 4);

  return (
    <div className="wrap sec">
      <p className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</p>
      <div className="detail">
        <div>
          <div className="main-img">{p.images?.[img] ? <img src={optimizeImg(p.images[img], 800)} alt={p.name} /> : <span className="noimg">No photo</span>}</div>
          {p.images?.length > 1 && <div className="thumbs">{p.images.map((u, i) => <button key={u} className={i === img ? "on" : ""} onClick={() => setImg(i)}><img src={optimizeImg(u, 120)} alt="" loading="lazy" /></button>)}</div>}
        </div>
        <div className="info">
          <p className="cat">{p.gender} &middot; {p.category}</p>
          <h1 className="h1">{p.name}</h1>
          <p className="price big">{money(p.sellingPrice)}</p>
          {p.description && <p className="desc">{p.description}</p>}
          {p.sizes?.length > 0 && <><h4>Size</h4><div className="chips">{p.sizes.map((x) => <button key={x} className={`chip ${x === s ? "on" : ""}`} onClick={() => setSize(x)}>{x}</button>)}</div></>}
          {p.colors?.length > 0 && <><h4>Color</h4><div className="chips">{p.colors.map((x) => <button key={x} className={`chip ${x === c ? "on" : ""}`} onClick={() => setColor(x)}>{x}</button>)}</div></>}
          <h4>Quantity</h4>
          <div className="qty lg"><button onClick={() => setQty(Math.max(1, qty - 1))}>&minus;</button><span>{qty}</span><button onClick={() => setQty(Math.min(p.stockQuantity, qty + 1))}>+</button></div>
          <div className="row"><button className="btn gold" onClick={() => add(true)}>Buy now</button><button className="btn ghost dark" onClick={() => add(false)}>Add to cart</button></div>
        </div>
      </div>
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
