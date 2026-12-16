import { useEffect } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { STORE } from "./config";
import { useCart } from "./cart";
import { CartDrawer } from "./components";
import { Contact, Home, ProductPage, Shop } from "./pages";

export default function App() {
  const { count, setOpen } = useCart();
  const { pathname } = useLocation();
useEffect(() => {
  window.scrollTo(0, 0);
}, [pathname]);
  return (
    <>
      <div className="announce">Order in minutes on our WhatsApp &nbsp;|&nbsp; {STORE.tagline}</div>
      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" to="/"><img src={STORE.logo} alt="" /><span>{STORE.name}</span></Link>
          <nav className="nav">
            <NavLink to="/" end>Home</NavLink><NavLink to="/shop">Shop</NavLink><NavLink to="/contact">Contact</NavLink>
          </nav>
          <button className="cart-btn" onClick={() => setOpen(true)}>Cart{count > 0 && <em>{count}</em>}</button>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<div className="wrap sec empty">Page not found. <Link to="/" className="link">Go home</Link></div>} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-brand"><img src={STORE.logo} alt="" /><div><b>{STORE.name}</b><p>{STORE.about}</p></div></div>
          <div className="foot-links"><h4>Shop</h4><Link to="/shop?gender=Men">Men</Link><Link to="/shop?gender=Women">Women</Link><Link to="/shop?gender=Juniors">Juniors</Link><Link to="/shop?gender=Kids">Kids</Link><Link to="/shop?gender=NewBorn">New Born</Link></div>
          <div className="foot-links"><h4>Help</h4><Link to="/contact">Contact us</Link><a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
          <small>&copy; {new Date().getFullYear()} {STORE.name}. All rights reserved.</small>
        </div>
      </footer>
      <CartDrawer />
      <a className="wa-float" href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.1z"/></svg>
      </a>
    </>
  );
}
