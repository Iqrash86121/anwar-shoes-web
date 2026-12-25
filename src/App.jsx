import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { STORE, GENDERS, genderLabel } from "./config";
import { waLink } from "./api";
import { useCart } from "./cart";
import { CartDrawer, Icon, Toast } from "./components";
import { Contact, Home, NotFound, ProductPage, Shop } from "./pages";

function Header() {
  const { count, setOpen } = useCart();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const gender = pathname === "/shop" ? new URLSearchParams(search).get("gender") || "All" : "";
  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setQ("");
    e.target.querySelector("input").blur();
  };
  return (
    <header className="top">
      <div className="wrap top-in">
        <Link className="brand" to="/"><img src={STORE.mark} alt="" width="54" height="42" /><span>{STORE.name}</span></Link>
        <nav className="nav" aria-label="Main">
          <Link to="/shop" aria-current={gender === "All" ? "page" : undefined}>All shoes</Link>
          {GENDERS.map((g) => <Link key={g} to={`/shop?gender=${g}`} aria-current={gender === g ? "page" : undefined}>{genderLabel(g)}</Link>)}
          <Link to="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact</Link>
        </nav>
        <form className="top-search" role="search" onSubmit={submit}>
          <Icon name="search" />
          <input type="search" aria-label="Search shoes" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? "pair" : "pairs"}`}>
          <Icon name="bag" /><span>Cart</span>{count > 0 && <em key={count}>{count}</em>}
        </button>
      </div>
    </header>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  // New page starts at the top; Back returns to where the shopper was.
  useEffect(() => { if (navType !== "POP") window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <img className="foot-logo" src={STORE.logo} alt={STORE.name} width="512" height="460" loading="lazy" />
          <p className="foot-about">{STORE.about}</p>
          <nav aria-label="Shop"><h2>Shop</h2>{GENDERS.map((g) => <Link key={g} to={`/shop?gender=${g}`}>{genderLabel(g)}</Link>)}</nav>
          <nav aria-label="Help"><h2>Help</h2><Link to="/contact">Contact</Link><a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a></nav>
          <small>&copy; {new Date().getFullYear()} {STORE.name}</small>
        </div>
      </footer>
      <CartDrawer />
      <Toast />
      <a className="wa-float" href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><Icon name="wa" size={28} /></a>
    </>
  );
}
