import { useMemo, useState } from "react";
import {
  ArrowRight,
  Search,
  FileText,
  Receipt,
  FileCheck,
  ShoppingCart,
  Wallet,
  Truck,
  ClipboardList,
  Wrench,
  Package,
  ReceiptText,
  Menu,
  X,
  ShieldCheck,
  Zap,
  Globe2,
  ChevronRight,
} from "lucide-react";
import { tools, categories } from "./data/tools";
import InvoiceGenerator from "./InvoiceGenerator";
import QuoteMaker from "./QuoteMaker";
import PurchaseOrderGenerator from "./PurchaseOrderGenerator";
import PackingSlipGenerator from "./PackingSlipGenerator";

const iconMap = {
  receipt: Receipt,
  "file-check": FileCheck,
  "shopping-cart": ShoppingCart,
  "file-text": FileText,
  wallet: Wallet,
  truck: Truck,
  "clipboard-list": ClipboardList,
  wrench: Wrench,
  package: Package,
  "receipt-text": ReceiptText,
};

function App() {
  const path = window.location.pathname.replace(/\/+$/, "");

  if (path === "/invoice-generator") return <InvoiceGenerator />;
  if (path === "/quotation-maker") return <QuoteMaker />;
  if (path === "/purchase-order-generator") return <PurchaseOrderGenerator />;
  if (path === "/packing-slip-generator" || path === "/tools/packing-slip-generator") return <PackingSlipGenerator />;
  return <HomePage />;
}

function HomePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Tools");
  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory =
        activeCategory === "All Tools" || tool.category === activeCategory;
      const matchesSearch =
        tool.title.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const scrollToTools = () =>
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="site-shell">
      <header className="header">
        <a href="/" className="brand" aria-label="BusinessDocHub home">
          <span className="brand-mark"><FileText size={21} strokeWidth={2.2} /></span>
          <span>BusinessDoc<span className="brand-light">Hub</span></span>
        </a>
        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a href="#tools" onClick={() => setMobileMenu(false)}>Document Tools</a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How It Works</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
        </nav>
        <button className="header-cta" onClick={scrollToTools}>
          Explore tools <ArrowRight size={16} />
        </button>
        <button
          className="mobile-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot" />SIMPLE DOCUMENTS. SMARTER BUSINESS.</div>
            <h1>Business documents,<br /><span>made beautifully simple.</span></h1>
            <p className="hero-description">
              Create professional invoices, quotations, purchase orders, and more.
              Everything you need to run your business, all in one simple place.
            </p>
            <div className="hero-actions">
              <button className="primary-button" onClick={scrollToTools}>
                Explore free tools <ArrowRight size={17} />
              </button>
              <a className="secondary-link" href="#how-it-works">
                See how it works <ChevronRight size={17} />
              </a>
            </div>
            <div className="hero-trust">
              <span><ShieldCheck size={16} /> No sign-up required</span>
              <span><Zap size={16} /> Quick and simple</span>
              <span><Globe2 size={16} /> Built for everyone</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="document-back">
              <div className="doc-top-line" /><div className="doc-line short" />
              <div className="doc-line" /><div className="doc-line medium" />
            </div>
            <div className="document-front">
              <div className="doc-heading">
                <div><div className="doc-brand">YOUR BUSINESS</div><div className="doc-muted">Professional services</div></div>
                <div className="doc-label">INVOICE</div>
              </div>
              <div className="doc-divider" />
              <div className="doc-details">
                <div><small>BILL TO</small><b>Client name</b></div>
                <div><small>INVOICE NO.</small><b>#INV-001</b></div>
              </div>
              <div className="doc-table">
                <div className="doc-table-head"><span>DESCRIPTION</span><span>AMOUNT</span></div>
                <div><span>Professional service</span><b>$450.00</b></div>
                <div><span>Additional work</span><b>$120.00</b></div>
              </div>
              <div className="doc-total"><span>Total amount</span><strong>$570.00</strong></div>
              <div className="doc-stamp">READY TO SEND</div>
            </div>
            <div className="floating-note">
              <span className="note-icon"><FileCheck size={18} /></span>
              <span><b>Ready in seconds</b><small>Download your PDF</small></span>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div><strong>Free</strong><span>to use</span></div>
          <div><strong>10+</strong><span>document tools planned</span></div>
          <div><strong>PDF</strong><span>ready documents</span></div>
          <div><strong>Global</strong><span>business audience</span></div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <div>
              <div className="section-kicker">YOUR BUSINESS TOOLKIT</div>
              <h2>Everything you need.<br /><span>Nothing you don't.</span></h2>
              <p>Choose a document, fill in your details, and you're ready to go.</p>
            </div>
            <div className="tool-count">{filteredTools.length} tools available</div>
          </div>
          <div className="search-box">
            <Search size={19} />
            <input type="search" placeholder="Search for a document..." value={search}
              onChange={(event) => setSearch(event.target.value)} />
            <kbd>Search</kbd>
          </div>
          <div className="category-list">
            {categories.map((category) => (
              <button key={category}
                className={activeCategory === category ? "category active" : "category"}
                onClick={() => setActiveCategory(category)}>{category}</button>
            ))}
          </div>
          <div className="tool-grid">
            {filteredTools.map((tool) => {
              const Icon = iconMap[tool.icon as keyof typeof iconMap];
              return (
                <a className="tool-card" href={tool.slug === "invoice-generator" ? "/invoice-generator/" : tool.slug === "quotation-maker" ? "/quotation-maker/" : tool.slug === "purchase-order-generator" ? "/purchase-order-generator/" : tool.slug === "packing-slip-generator" ? "/packing-slip-generator/" : `/tools/${tool.slug}/`} key={tool.slug}>
                  <div className="tool-card-top">
                    <span className="tool-icon"><Icon size={21} /></span>
                    {tool.popular && <span className="popular-tag">POPULAR</span>}
                  </div>
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                  <div className="tool-card-bottom">
                    <span>{tool.category}</span>
                    <span className="card-arrow"><ArrowRight size={17} /></span>
                  </div>
                </a>
              );
            })}
          </div>
          {filteredTools.length === 0 && (
            <div className="empty-state">
              <Search size={28} /><h3>No matching tools found</h3>
              <p>Try another search term or choose a different category.</p>
              <button onClick={() => { setSearch(""); setActiveCategory("All Tools"); }}>Clear filters</button>
            </div>
          )}
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-kicker">A BETTER WAY TO GET THINGS DONE</div>
          <h2>Three steps. <span>One less thing to worry about.</span></h2>
          <div className="steps-grid">
            <div className="step-card"><span className="step-number">01</span><h3>Choose your document</h3><p>Find the business document that matches your needs.</p></div>
            <div className="step-card"><span className="step-number">02</span><h3>Add your details</h3><p>Enter your business, customer, and item information.</p></div>
            <div className="step-card"><span className="step-number">03</span><h3>Download and share</h3><p>Generate a clean document ready to print or share.</p></div>
          </div>
        </section>

        <section className="bottom-cta" id="about">
          <div>
            <div className="section-kicker">LESS PAPERWORK. MORE PROGRESS.</div>
            <h2>Make time for the work<br />that matters.</h2>
            <p>Simple business documents, without the complicated software.</p>
          </div>
          <button className="primary-button" onClick={scrollToTools}>Find your tool <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand"><span className="brand-mark"><FileText size={19} /></span><span>BusinessDoc<span className="brand-light">Hub</span></span></a>
        <p>Simple tools for better business.</p>
        <div className="footer-links">
          <a href="/about/">About</a><a href="/privacy-policy/">Privacy Policy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a>
        </div>
        <small>© {new Date().getFullYear()} BusinessDocHub. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;
