import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  ImagePlus,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import "./InvoiceGenerator.css";
import "./QuoteMaker.css";

type QuoteItem = {
  id: string;
  description: string;
  quantity: string;
  rate: string;
};

type QuoteDetails = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessTaxId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  clientTaxId: string;
  quoteNumber: string;
  issueDate: string;
  validUntil: string;
  currency: string;
  taxRate: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  additionalCharges: string;
  scope: string;
  terms: string;
  brandColor: string;
};

const currencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "INR", name: "Indian Rupee" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "NZD", name: "New Zealand Dollar" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "NGN", name: "Nigerian Naira" },
];

const localDateInput = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const createItem = (): QuoteItem => ({
  id: crypto.randomUUID(),
  description: "",
  quantity: "1",
  rate: "",
});

const initialDetails = (): QuoteDetails => {
  const today = new Date();
  const validUntil = new Date(today);
  validUntil.setDate(validUntil.getDate() + 30);

  return {
    businessName: "",
    businessEmail: "",
    businessPhone: "",
    businessAddress: "",
    businessTaxId: "",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    clientTaxId: "",
    quoteNumber: "QUO-001",
    issueDate: localDateInput(today),
    validUntil: localDateInput(validUntil),
    currency: "USD",
    taxRate: "",
    discountType: "percentage",
    discountValue: "",
    additionalCharges: "",
    scope: "",
    terms: "",
    brandColor: "#267153",
  };
};

const displayDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

function QuoteMaker() {
  const [details, setDetails] = useState(initialDetails);
  const [items, setItems] = useState<QuoteItem[]>([createItem()]);
  const [logo, setLogo] = useState("");
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    document.title = "Free Quotation Maker | Create & Print Quotes Online";
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute(
      "content",
      "Create a professional quotation online for free. Add your client, itemized pricing, taxes, discounts, quote validity, and terms, then print or save as PDF.",
    );
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) =>
        sum +
        Math.max(0, Number(item.quantity) || 0) *
          Math.max(0, Number(item.rate) || 0),
      0,
    );
    const enteredDiscount = Math.max(0, Number(details.discountValue) || 0);
    const discount =
      details.discountType === "percentage"
        ? subtotal * (Math.min(100, enteredDiscount) / 100)
        : Math.min(subtotal, enteredDiscount);
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * (Math.max(0, Number(details.taxRate) || 0) / 100);
    const charges = Math.max(0, Number(details.additionalCharges) || 0);
    return { subtotal, discount, tax, charges, total: taxableAmount + tax + charges };
  }, [details.additionalCharges, details.discountType, details.discountValue, details.taxRate, items]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: details.currency,
    }).format(amount);

  const updateDetails = (field: keyof QuoteDetails, value: string) => {
    let normalizedValue = value;
    if (field === "taxRate" || field === "discountValue" || field === "additionalCharges") {
      if (value !== "") {
        const minimum = Math.max(0, Number(value) || 0);
        normalizedValue =
          field === "discountValue" && details.discountType === "percentage"
            ? String(Math.min(100, minimum))
            : String(minimum);
      }
    }
    setDetails((current) => ({ ...current, [field]: normalizedValue }));
  };

  const updateItem = (id: string, field: keyof Omit<QuoteItem, "id">, value: string) => {
    const normalizedValue =
      (field === "quantity" || field === "rate") && value !== ""
        ? String(Math.max(0, Number(value) || 0))
        : value;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: normalizedValue } : item)),
    );
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    setLogoError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoError("Choose an image file for your logo.");
      event.currentTarget.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Your logo must be 2 MB or smaller.");
      event.currentTarget.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
      } else {
        setLogoError("We couldn't read that image. Please choose another file.");
      }
    };
    reader.onerror = () => setLogoError("We couldn't read that image. Please try again.");
    reader.readAsDataURL(file);
  };

  return (
    <div className="invoice-page quote-page">
      <header className="invoice-header">
        <a className="invoice-brand" href="/" aria-label="BusinessDocHub home">
          <span className="invoice-brand-mark"><FileText size={19} /></span>
          <span>BusinessDoc<span>Hub</span></span>
        </a>
        <a className="invoice-back-link" href="/">
          <ArrowLeft size={16} /> All document tools
        </a>
      </header>

      <main>
        <section className="invoice-intro">
          <div className="invoice-eyebrow"><span /> FREE ONLINE TOOL · NO ACCOUNT NEEDED</div>
          <h1>Free quotation maker</h1>
          <p>
            Prepare a clear, professional quote before the work begins. Add your
            pricing and terms, set a validity date, then print or save it as a PDF.
          </p>
          <div className="invoice-promises">
            <span><Check size={16} /> Free to create</span>
            <span><Check size={16} /> Live price calculations</span>
            <span><ShieldCheck size={16} /> No signup required</span>
          </div>
        </section>

        <section className="invoice-workspace" id="quote-builder" aria-label="Quotation builder">
          <div className="invoice-editor">
            <div className="editor-heading">
              <div>
                <span className="invoice-step-label">YOUR QUOTE</span>
                <h2>Quotation details</h2>
              </div>
              <span className="editor-live"><span /> Live preview</span>
            </div>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">01</span>
                <div><h3>Your business</h3><p>Who is preparing this quotation?</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Business name</span>
                  <input value={details.businessName} onChange={(event) => updateDetails("businessName", event.target.value)} placeholder="e.g. Northstar Studio" />
                </label>
                <label className="invoice-field">
                  <span>Email address</span>
                  <input type="email" value={details.businessEmail} onChange={(event) => updateDetails("businessEmail", event.target.value)} placeholder="you@business.com" />
                </label>
                <label className="invoice-field">
                  <span>Phone number <small>Optional</small></span>
                  <input type="tel" value={details.businessPhone} onChange={(event) => updateDetails("businessPhone", event.target.value)} placeholder="+1 555 010 1234" />
                </label>
                <label className="invoice-field">
                  <span>Tax or registration ID <small>Optional</small></span>
                  <input value={details.businessTaxId} onChange={(event) => updateDetails("businessTaxId", event.target.value)} placeholder="Tax ID / GSTIN" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Business address</span>
                  <textarea rows={2} value={details.businessAddress} onChange={(event) => updateDetails("businessAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
                <div className="invoice-field field-wide">
                  <span>Business logo <small>Optional · Image file · 2 MB max</small></span>
                  <label className="logo-upload">
                    <ImagePlus size={17} />
                    <span>{logo ? "Change logo" : "Choose a logo"}</span>
                    <input type="file" accept="image/*" onChange={handleLogoChange} />
                  </label>
                  {logoError && <p className="field-error" role="alert">{logoError}</p>}
                </div>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">02</span>
                <div><h3>Quote for</h3><p>Add the client receiving this proposal.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Client name or business</span>
                  <input value={details.clientName} onChange={(event) => updateDetails("clientName", event.target.value)} placeholder="e.g. Acme Company" />
                </label>
                <label className="invoice-field">
                  <span>Client email</span>
                  <input type="email" value={details.clientEmail} onChange={(event) => updateDetails("clientEmail", event.target.value)} placeholder="client@company.com" />
                </label>
                <label className="invoice-field">
                  <span>Client phone <small>Optional</small></span>
                  <input type="tel" value={details.clientPhone} onChange={(event) => updateDetails("clientPhone", event.target.value)} placeholder="+1 555 010 5678" />
                </label>
                <label className="invoice-field">
                  <span>Client tax or registration ID <small>Optional</small></span>
                  <input value={details.clientTaxId} onChange={(event) => updateDetails("clientTaxId", event.target.value)} placeholder="Tax ID / GSTIN" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Client address</span>
                  <textarea rows={2} value={details.clientAddress} onChange={(event) => updateDetails("clientAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">03</span>
                <div><h3>Quote information</h3><p>Give the quote a reference and set how long it is valid.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Quote number</span>
                  <input value={details.quoteNumber} onChange={(event) => updateDetails("quoteNumber", event.target.value)} placeholder="QUO-001" />
                </label>
                <label className="invoice-field">
                  <span>Currency</span>
                  <select value={details.currency} onChange={(event) => updateDetails("currency", event.target.value)}>
                    {currencies.map((currency) => <option key={currency.code} value={currency.code}>{currency.code} — {currency.name}</option>)}
                  </select>
                </label>
                <label className="invoice-field">
                  <span>Issue date</span>
                  <input type="date" value={details.issueDate} onChange={(event) => updateDetails("issueDate", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Valid until</span>
                  <input type="date" value={details.validUntil} onChange={(event) => updateDetails("validUntil", event.target.value)} />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">04</span>
                <div><h3>Items and services</h3><p>Break down what you’re proposing and the price for each item.</p></div>
              </div>
              <div className="invoice-item-editor">
                <div className="item-editor-head"><span>Description</span><span>Qty</span><span>Unit price</span><span aria-hidden="true" /></div>
                {items.map((item) => (
                  <div className="item-editor-row" key={item.id}>
                    <input aria-label="Item description" value={item.description} onChange={(event) => updateItem(item.id, "description", event.target.value)} placeholder="Product or service" />
                    <input aria-label="Quantity" type="number" min="0" step="any" value={item.quantity} onChange={(event) => updateItem(item.id, "quantity", event.target.value)} />
                    <input aria-label="Unit price" type="number" min="0" step="any" value={item.rate} onChange={(event) => updateItem(item.id, "rate", event.target.value)} placeholder="0.00" />
                    <button className="remove-item" type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((entry) => entry.id !== item.id) : current)} aria-label="Remove item" disabled={items.length === 1}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
              <button className="add-item-button" type="button" onClick={() => setItems((current) => [...current, createItem()])}><Plus size={16} /> Add line item</button>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">05</span>
                <div><h3>Discount, tax & terms</h3><p>Customize your price breakdown and proposal details.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Discount</span>
                  <span className="quote-discount-control">
                    <input aria-label="Discount amount" type="number" min="0" max={details.discountType === "percentage" ? 100 : undefined} step="any" value={details.discountValue} onChange={(event) => updateDetails("discountValue", event.target.value)} placeholder="0" />
                    <select aria-label="Discount type" value={details.discountType} onChange={(event) => {
                      const discountType = event.target.value as QuoteDetails["discountType"];
                      setDetails((current) => ({
                        ...current,
                        discountType,
                        discountValue:
                          discountType === "percentage"
                            ? String(Math.min(100, Number(current.discountValue) || 0))
                            : current.discountValue,
                      }));
                    }}>
                      <option value="percentage">%</option>
                      <option value="fixed">{details.currency}</option>
                    </select>
                  </span>
                </label>
                <label className="invoice-field">
                  <span>Tax rate <small>%</small></span>
                  <input type="number" min="0" step="any" value={details.taxRate} onChange={(event) => updateDetails("taxRate", event.target.value)} placeholder="0" />
                </label>
                <label className="invoice-field">
                  <span>Additional charges <small>{details.currency}</small></span>
                  <input type="number" min="0" step="any" value={details.additionalCharges} onChange={(event) => updateDetails("additionalCharges", event.target.value)} placeholder="0.00" />
                </label>
                <label className="invoice-field">
                  <span>Accent color</span>
                  <span className="color-control"><input type="color" value={details.brandColor} onChange={(event) => updateDetails("brandColor", event.target.value)} /><span>{details.brandColor.toUpperCase()}</span></span>
                </label>
                <label className="invoice-field field-wide">
                  <span>Scope or project description <small>Optional</small></span>
                  <textarea rows={2} value={details.scope} onChange={(event) => updateDetails("scope", event.target.value)} placeholder="Describe the proposed work, deliverables, or services" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Terms and conditions <small>Optional</small></span>
                  <textarea rows={2} value={details.terms} onChange={(event) => updateDetails("terms", event.target.value)} placeholder="Add payment terms, timeline, exclusions, or other conditions" />
                </label>
              </div>
            </section>

            <button className="invoice-download-button editor-download" type="button" onClick={() => window.print()}>
              <Download size={18} /> Print or save quote as PDF
            </button>
            <p className="editor-footnote">A quotation proposes a price; it is not a request for payment.</p>
          </div>

          <aside className="invoice-preview-panel" aria-label="Live quotation preview">
            <div className="preview-toolbar">
              <div><span className="preview-indicator" /><span>LIVE PREVIEW</span></div>
              <button className="preview-print-button" type="button" onClick={() => window.print()}><Download size={15} /> PDF</button>
            </div>
            <article className="invoice-paper quote-paper">
              <div className="paper-accent" style={{ backgroundColor: details.brandColor }} />
              <div className="paper-content">
                <div className="paper-top">
                  <div className="paper-sender">
                    {logo && <img className="paper-logo" src={logo} alt="Business logo" />}
                    <strong>{details.businessName || "Your business name"}</strong>
                    {details.businessAddress && <span>{details.businessAddress}</span>}
                    {details.businessEmail && <span>{details.businessEmail}</span>}
                    {details.businessPhone && <span>{details.businessPhone}</span>}
                    {details.businessTaxId && <span>Tax ID: {details.businessTaxId}</span>}
                  </div>
                  <div className="paper-title">
                    <h2 style={{ color: details.brandColor }}>QUOTATION</h2>
                    <span>{details.quoteNumber || "QUO-001"}</span>
                  </div>
                </div>

                <div className="paper-rule" />
                <div className="paper-meta">
                  <div><span>ISSUED</span><strong>{displayDate(details.issueDate)}</strong></div>
                  <div><span>VALID UNTIL</span><strong>{displayDate(details.validUntil)}</strong></div>
                </div>

                <div className="paper-bill-to">
                  <span>PREPARED FOR</span>
                  <strong>{details.clientName || "Client name"}</strong>
                  {details.clientAddress && <span>{details.clientAddress}</span>}
                  {details.clientEmail && <span>{details.clientEmail}</span>}
                  {details.clientPhone && <span>{details.clientPhone}</span>}
                  {details.clientTaxId && <span>Tax ID: {details.clientTaxId}</span>}
                </div>

                {details.scope && <div className="quote-scope"><span>PROJECT SCOPE</span><p>{details.scope}</p></div>}

                <table className="paper-items">
                  <thead><tr><th>DESCRIPTION</th><th>QTY</th><th>UNIT PRICE</th><th>AMOUNT</th></tr></thead>
                  <tbody>
                    {items.map((item) => {
                      const amount = Math.max(0, Number(item.quantity) || 0) * Math.max(0, Number(item.rate) || 0);
                      return <tr key={item.id}><td>{item.description || "Product or service"}</td><td>{item.quantity || "0"}</td><td>{formatCurrency(Number(item.rate) || 0)}</td><td>{formatCurrency(amount)}</td></tr>;
                    })}
                  </tbody>
                </table>

                <div className="paper-totals">
                  <div><span>Subtotal</span><strong>{formatCurrency(totals.subtotal)}</strong></div>
                  {totals.discount > 0 && <div><span>Discount ({details.discountType === "percentage" ? `${details.discountValue}%` : formatCurrency(totals.discount)})</span><strong>−{formatCurrency(totals.discount)}</strong></div>}
                  {totals.tax > 0 && <div><span>Tax ({details.taxRate}%)</span><strong>{formatCurrency(totals.tax)}</strong></div>}
                  {totals.charges > 0 && <div><span>Additional charges</span><strong>{formatCurrency(totals.charges)}</strong></div>}
                  <div className="paper-total" style={{ color: details.brandColor }}><span>Total quoted</span><strong>{formatCurrency(totals.total)}</strong></div>
                </div>

                {details.terms && (
                  <div className="paper-notes">
                    <div><strong>TERMS & CONDITIONS</strong><p>{details.terms}</p></div>
                  </div>
                )}
                <div className="paper-thanks" style={{ color: details.brandColor }}>Thank you for considering our proposal.</div>
              </div>
            </article>
            <p className="preview-help">The preview updates as you fill in your quotation.</p>
          </aside>
        </section>

        <section className="invoice-guide" id="how-to">
          <div className="guide-heading">
            <span className="invoice-step-label">A SIMPLE WORKFLOW</span>
            <h2>How to make a quotation</h2>
            <p>Prepare a client-ready quote with clear pricing and a time limit for the offer.</p>
          </div>
          <div className="guide-steps">
            <article><span>01</span><h3>Add business and client details</h3><p>Enter your contact information and the client’s details, then give your quotation a unique reference number.</p></article>
            <article><span>02</span><h3>Describe the work and pricing</h3><p>List products or services with quantities and unit prices. Add any applicable tax, discount, or extra charge.</p></article>
            <article><span>03</span><h3>Set validity and share the quote</h3><p>Choose an issue date and valid-until date, review the proposal, then print or save it as a PDF to send to your client.</p></article>
          </div>
        </section>

        <section className="invoice-checklist">
          <div>
            <span className="invoice-step-label">CLEAR PRICING BUILDS TRUST</span>
            <h2>What should a quotation include?</h2>
            <p>A well-structured quote helps prevent misunderstandings about the proposed work, price, and timeline.</p>
          </div>
          <ul>
            <li><Check size={17} /> Your business and client contact details</li>
            <li><Check size={17} /> A unique quote number and issue date</li>
            <li><Check size={17} /> A clear scope of work or deliverables</li>
            <li><Check size={17} /> Itemized quantities and unit prices</li>
            <li><Check size={17} /> Currency, discounts, and applicable taxes</li>
            <li><Check size={17} /> Valid-until date and terms or exclusions</li>
          </ul>
        </section>

        <section className="invoice-faq">
          <div className="guide-heading">
            <span className="invoice-step-label">COMMON QUESTIONS</span>
            <h2>Quotation maker FAQs</h2>
          </div>
          <div className="faq-list">
            <details><summary>Is this quotation maker free?</summary><p>Yes. Create your quote and print or save a PDF without signing up for an account.</p></details>
            <details><summary>What is the difference between a quotation, an estimate, and an invoice?</summary><p>A quotation proposes a price and scope for a client to consider. An estimate is generally an approximate cost. An invoice requests payment for goods or services already supplied. This tool creates a quotation, not an invoice.</p></details>
            <details><summary>Why does a quotation have a validity date?</summary><p>A valid-until date tells the client how long the quoted pricing and terms are offered. It helps avoid leaving a price open-ended if costs or availability change.</p></details>
            <details><summary>Can I add a tax rate and a discount?</summary><p>Yes. Add a percentage tax rate and choose either a percentage or fixed-amount discount. The discount is applied to the subtotal before tax; tax rules vary, so confirm the correct treatment for your location.</p></details>
            <details><summary>Can I customize the quote with my logo and brand color?</summary><p>Yes. Upload your logo and choose an accent color. The live preview and printable quotation reflect your selections.</p></details>
            <details><summary>Does this tool collect online approval or payment?</summary><p>No. It creates a printable quotation PDF. Send the quote to your client separately to review and accept; it does not collect payment or record acceptance.</p></details>
          </div>
        </section>
      </main>

      <footer className="invoice-footer">
        <a className="invoice-brand" href="/"><span className="invoice-brand-mark"><FileText size={18} /></span><span>BusinessDoc<span>Hub</span></span></a>
        <p>Simple tools for better business.</p>
        <a href="/privacy-policy/">Privacy Policy</a>
      </footer>
    </div>
  );
}

export default QuoteMaker;
