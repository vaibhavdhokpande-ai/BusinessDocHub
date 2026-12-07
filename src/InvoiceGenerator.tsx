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

type InvoiceItem = {
  id: string;
  description: string;
  quantity: string;
  rate: string;
};

type InvoiceDetails = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  taxRate: string;
  discountRate: string;
  paymentInstructions: string;
  notes: string;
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
];

const localDateInput = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const createItem = (): InvoiceItem => ({
  id: crypto.randomUUID(),
  description: "",
  quantity: "1",
  rate: "",
});

const initialDetails = (): InvoiceDetails => {
  const today = new Date();
  const dueDate = new Date(today);
  dueDate.setDate(dueDate.getDate() + 30);

  return {
    businessName: "",
    businessEmail: "",
    businessPhone: "",
    businessAddress: "",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    invoiceNumber: "INV-001",
    invoiceDate: localDateInput(today),
    dueDate: localDateInput(dueDate),
    currency: "USD",
    taxRate: "",
    discountRate: "",
    paymentInstructions: "",
    notes: "",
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

function InvoiceGenerator() {
  const [details, setDetails] = useState(initialDetails);
  const [items, setItems] = useState<InvoiceItem[]>([createItem()]);
  const [logo, setLogo] = useState("");
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    document.title = "Free Invoice Generator | Create & Print Invoices Online";
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute(
      "content",
      "Create a professional invoice online for free. Add your business and client details, itemized charges, tax, and payment terms, then print or save as PDF.",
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
    const discount = subtotal * (Math.max(0, Number(details.discountRate) || 0) / 100);
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * (Math.max(0, Number(details.taxRate) || 0) / 100);
    return { subtotal, discount, tax, total: taxableAmount + tax };
  }, [details.discountRate, details.taxRate, items]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: details.currency,
    }).format(amount);

  const updateDetails = (field: keyof InvoiceDetails, value: string) => {
    const isPercentage = field === "taxRate" || field === "discountRate";
    const maximum = field === "discountRate" ? 100 : Number.POSITIVE_INFINITY;
    const normalizedValue =
      isPercentage && value !== ""
        ? String(Math.min(maximum, Math.max(0, Number(value) || 0)))
        : value;
    setDetails((current) => ({ ...current, [field]: normalizedValue }));
  };

  const updateItem = (id: string, field: keyof Omit<InvoiceItem, "id">, value: string) => {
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
    <div className="invoice-page">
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
          <h1>Free invoice generator</h1>
          <p>
            Make a polished, itemized invoice in minutes. Add your details, check the
            live preview, then print it or save it as a PDF.
          </p>
          <div className="invoice-promises">
            <span><Check size={16} /> Free to create</span>
            <span><Check size={16} /> Totals calculated for you</span>
            <span><ShieldCheck size={16} /> No signup required</span>
          </div>
        </section>

        <section className="invoice-workspace" id="invoice-builder" aria-label="Invoice builder">
          <div className="invoice-editor">
            <div className="editor-heading">
              <div>
                <span className="invoice-step-label">YOUR INVOICE</span>
                <h2>Invoice details</h2>
              </div>
              <span className="editor-live"><span /> Live preview</span>
            </div>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">01</span>
                <div><h3>Your business</h3><p>Who is sending this invoice?</p></div>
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
                <label className="invoice-field field-wide">
                  <span>Business address</span>
                  <textarea rows={2} value={details.businessAddress} onChange={(event) => updateDetails("businessAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
                <div className="invoice-field field-wide">
                  <span>Business logo <small>Optional · PNG, JPG, or SVG · 2 MB max</small></span>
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
                <div><h3>Bill to</h3><p>Enter your client's contact details.</p></div>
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
                <label className="invoice-field field-wide">
                  <span>Client address</span>
                  <textarea rows={2} value={details.clientAddress} onChange={(event) => updateDetails("clientAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">03</span>
                <div><h3>Invoice information</h3><p>Set a reference number, dates, and currency.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Invoice number</span>
                  <input value={details.invoiceNumber} onChange={(event) => updateDetails("invoiceNumber", event.target.value)} placeholder="INV-001" />
                </label>
                <label className="invoice-field">
                  <span>Currency</span>
                  <select value={details.currency} onChange={(event) => updateDetails("currency", event.target.value)}>
                    {currencies.map((currency) => <option key={currency.code} value={currency.code}>{currency.code} — {currency.name}</option>)}
                  </select>
                </label>
                <label className="invoice-field">
                  <span>Invoice date</span>
                  <input type="date" value={details.invoiceDate} onChange={(event) => updateDetails("invoiceDate", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Due date</span>
                  <input type="date" value={details.dueDate} onChange={(event) => updateDetails("dueDate", event.target.value)} />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">04</span>
                <div><h3>Items and services</h3><p>List what you’re billing for. Amounts update automatically.</p></div>
              </div>
              <div className="invoice-item-editor">
                <div className="item-editor-head"><span>Description</span><span>Qty</span><span>Rate</span><span aria-hidden="true" /></div>
                {items.map((item) => (
                  <div className="item-editor-row" key={item.id}>
                    <input aria-label="Item description" value={item.description} onChange={(event) => updateItem(item.id, "description", event.target.value)} placeholder="Product or service" />
                    <input aria-label="Quantity" type="number" min="0" step="any" value={item.quantity} onChange={(event) => updateItem(item.id, "quantity", event.target.value)} />
                    <input aria-label="Rate" type="number" min="0" step="any" value={item.rate} onChange={(event) => updateItem(item.id, "rate", event.target.value)} placeholder="0.00" />
                    <button className="remove-item" type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((entry) => entry.id !== item.id) : current)} aria-label="Remove item" disabled={items.length === 1}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
              <button className="add-item-button" type="button" onClick={() => setItems((current) => [...current, createItem()])}><Plus size={16} /> Add line item</button>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">05</span>
                <div><h3>Tax, discount & style</h3><p>Apply optional amounts and add a touch of your brand.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Tax rate <small>%</small></span>
                  <input type="number" min="0" step="any" value={details.taxRate} onChange={(event) => updateDetails("taxRate", event.target.value)} placeholder="0" />
                </label>
                <label className="invoice-field">
                  <span>Discount <small>%</small></span>
                  <input type="number" min="0" max="100" step="any" value={details.discountRate} onChange={(event) => updateDetails("discountRate", event.target.value)} placeholder="0" />
                </label>
                <label className="invoice-field brand-color-field">
                  <span>Accent color</span>
                  <span className="color-control"><input type="color" value={details.brandColor} onChange={(event) => updateDetails("brandColor", event.target.value)} /><span>{details.brandColor.toUpperCase()}</span></span>
                </label>
                <label className="invoice-field field-wide">
                  <span>Payment instructions <small>Optional</small></span>
                  <textarea rows={2} value={details.paymentInstructions} onChange={(event) => updateDetails("paymentInstructions", event.target.value)} placeholder="Add your preferred payment method or bank details" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Notes or terms <small>Optional</small></span>
                  <textarea rows={2} value={details.notes} onChange={(event) => updateDetails("notes", event.target.value)} placeholder="A thank-you, project note, or payment terms" />
                </label>
              </div>
            </section>

            <button className="invoice-download-button editor-download" type="button" onClick={() => window.print()}>
              <Download size={18} /> Print or save as PDF
            </button>
            <p className="editor-footnote">Your details stay in this page. Use your browser’s print dialog to save a PDF.</p>
          </div>

          <aside className="invoice-preview-panel" aria-label="Live invoice preview">
            <div className="preview-toolbar">
              <div><span className="preview-indicator" /><span>LIVE PREVIEW</span></div>
              <button className="preview-print-button" type="button" onClick={() => window.print()}><Download size={15} /> PDF</button>
            </div>
            <article className="invoice-paper">
              <div className="paper-accent" style={{ backgroundColor: details.brandColor }} />
              <div className="paper-content">
                <div className="paper-top">
                  <div className="paper-sender">
                    {logo && <img className="paper-logo" src={logo} alt="Business logo" />}
                    <strong>{details.businessName || "Your business name"}</strong>
                    {details.businessAddress && <span>{details.businessAddress}</span>}
                    {details.businessEmail && <span>{details.businessEmail}</span>}
                    {details.businessPhone && <span>{details.businessPhone}</span>}
                  </div>
                  <div className="paper-title">
                    <h2 style={{ color: details.brandColor }}>INVOICE</h2>
                    <span>{details.invoiceNumber || "INV-001"}</span>
                  </div>
                </div>

                <div className="paper-rule" />
                <div className="paper-meta">
                  <div><span>INVOICE DATE</span><strong>{displayDate(details.invoiceDate)}</strong></div>
                  <div><span>PAYMENT DUE</span><strong>{displayDate(details.dueDate)}</strong></div>
                </div>

                <div className="paper-bill-to">
                  <span>BILL TO</span>
                  <strong>{details.clientName || "Client name"}</strong>
                  {details.clientAddress && <span>{details.clientAddress}</span>}
                  {details.clientEmail && <span>{details.clientEmail}</span>}
                  {details.clientPhone && <span>{details.clientPhone}</span>}
                </div>

                <table className="paper-items">
                  <thead><tr><th>DESCRIPTION</th><th>QTY</th><th>RATE</th><th>AMOUNT</th></tr></thead>
                  <tbody>
                    {items.map((item) => {
                      const amount = Math.max(0, Number(item.quantity) || 0) * Math.max(0, Number(item.rate) || 0);
                      return <tr key={item.id}><td>{item.description || "Item or service"}</td><td>{item.quantity || "0"}</td><td>{formatCurrency(Number(item.rate) || 0)}</td><td>{formatCurrency(amount)}</td></tr>;
                    })}
                  </tbody>
                </table>

                <div className="paper-totals">
                  <div><span>Subtotal</span><strong>{formatCurrency(totals.subtotal)}</strong></div>
                  {totals.discount > 0 && <div><span>Discount ({details.discountRate}%)</span><strong>−{formatCurrency(totals.discount)}</strong></div>}
                  {totals.tax > 0 && <div><span>Tax ({details.taxRate}%)</span><strong>{formatCurrency(totals.tax)}</strong></div>}
                  <div className="paper-total" style={{ color: details.brandColor }}><span>Total due</span><strong>{formatCurrency(totals.total)}</strong></div>
                </div>

                {(details.paymentInstructions || details.notes) && (
                  <div className="paper-notes">
                    {details.paymentInstructions && <div><strong>PAYMENT</strong><p>{details.paymentInstructions}</p></div>}
                    {details.notes && <div><strong>NOTE</strong><p>{details.notes}</p></div>}
                  </div>
                )}
                <div className="paper-thanks" style={{ color: details.brandColor }}>Thank you for your business.</div>
              </div>
            </article>
            <p className="preview-help">The preview updates as you fill in your invoice.</p>
          </aside>
        </section>

        <section className="invoice-guide" id="how-to">
          <div className="guide-heading">
            <span className="invoice-step-label">A SIMPLE WORKFLOW</span>
            <h2>How to make an invoice</h2>
            <p>Go from a blank page to a client-ready invoice in three straightforward steps.</p>
          </div>
          <div className="guide-steps">
            <article><span>01</span><h3>Add business and client details</h3><p>Enter both parties’ names and contact information, then set an invoice number and payment due date.</p></article>
            <article><span>02</span><h3>List items and check the total</h3><p>Describe each product or service, add its quantity and rate, and include any applicable tax or discount.</p></article>
            <article><span>03</span><h3>Print or save your invoice</h3><p>Review the live preview, then choose “Print or save as PDF” to print or download a shareable copy.</p></article>
          </div>
        </section>

        <section className="invoice-checklist">
          <div>
            <span className="invoice-step-label">GET THE DETAILS RIGHT</span>
            <h2>What should an invoice include?</h2>
            <p>A clear invoice helps your client understand what they owe and when it is due. Before sending, check that it includes:</p>
          </div>
          <ul>
            <li><Check size={17} /> Your business name and contact details</li>
            <li><Check size={17} /> Your client’s name and billing details</li>
            <li><Check size={17} /> A unique invoice number and issue date</li>
            <li><Check size={17} /> Itemized descriptions, quantities, and rates</li>
            <li><Check size={17} /> Currency, applicable tax, and total due</li>
            <li><Check size={17} /> Due date and payment instructions</li>
          </ul>
        </section>

        <section className="invoice-faq">
          <div className="guide-heading">
            <span className="invoice-step-label">COMMON QUESTIONS</span>
            <h2>Invoice generator FAQs</h2>
          </div>
          <div className="faq-list">
            <details><summary>Is this invoice generator free?</summary><p>Yes. You can fill out the invoice and print or save a PDF without creating an account.</p></details>
            <details><summary>How do I download an invoice as a PDF?</summary><p>Select “Print or save as PDF,” then choose “Save as PDF” or your system’s equivalent in the browser print dialog.</p></details>
            <details><summary>Can I add my logo and brand color?</summary><p>Yes. Upload an image logo and choose an accent color in the form. Both appear in the live invoice preview and printed copy.</p></details>
            <details><summary>How are tax and discounts calculated?</summary><p>The discount percentage is applied to the subtotal first. The tax percentage is then calculated on the discounted subtotal. Check local rules to determine which taxes apply to your invoice.</p></details>
            <details><summary>What is the difference between an invoice and a receipt?</summary><p>An invoice asks a customer to pay for goods or services. A receipt confirms that a payment has already been made.</p></details>
            <details><summary>Is an invoice the same as a tax invoice?</summary><p>Not always. Tax invoice requirements vary by location and business type. Add any locally required registration or tax details in your business information or notes before sending.</p></details>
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

export default InvoiceGenerator;
