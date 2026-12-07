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
import "./PurchaseOrderGenerator.css";

type PurchaseOrderItem = {
  id: string;
  sku: string;
  description: string;
  quantity: string;
  unit: string;
  unitPrice: string;
};

type PurchaseOrderDetails = {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerTaxId: string;
  buyerAddress: string;
  vendorName: string;
  vendorContact: string;
  vendorEmail: string;
  vendorPhone: string;
  vendorTaxId: string;
  vendorAddress: string;
  shipTo: string;
  poNumber: string;
  poDate: string;
  expectedDelivery: string;
  currency: string;
  paymentTerms: string;
  shipVia: string;
  fob: string;
  taxMode: "single" | "gst-intra" | "gst-inter";
  taxLabel: string;
  taxRate: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  shipping: string;
  otherCharges: string;
  notes: string;
  terms: string;
  preparedBy: string;
  authorizedBy: string;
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

const createItem = (): PurchaseOrderItem => ({
  id: crypto.randomUUID(),
  sku: "",
  description: "",
  quantity: "1",
  unit: "pcs",
  unitPrice: "",
});

const initialDetails = (): PurchaseOrderDetails => {
  const today = new Date();
  const expectedDelivery = new Date(today);
  expectedDelivery.setDate(expectedDelivery.getDate() + 14);

  return {
    buyerName: "",
    buyerEmail: "",
    buyerPhone: "",
    buyerTaxId: "",
    buyerAddress: "",
    vendorName: "",
    vendorContact: "",
    vendorEmail: "",
    vendorPhone: "",
    vendorTaxId: "",
    vendorAddress: "",
    shipTo: "",
    poNumber: `PO-${today.getFullYear()}-0001`,
    poDate: localDateInput(today),
    expectedDelivery: localDateInput(expectedDelivery),
    currency: "USD",
    paymentTerms: "Net 30",
    shipVia: "",
    fob: "",
    taxMode: "single",
    taxLabel: "Tax",
    taxRate: "",
    discountType: "percentage",
    discountValue: "",
    shipping: "",
    otherCharges: "",
    notes: "",
    terms: "",
    preparedBy: "",
    authorizedBy: "",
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

function PurchaseOrderGenerator() {
  const [details, setDetails] = useState(initialDetails);
  const [items, setItems] = useState<PurchaseOrderItem[]>([createItem()]);
  const [logo, setLogo] = useState("");
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    document.title = "Free Purchase Order Generator | Create & Print POs";
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute(
      "content",
      "Create a purchase order online for free. Add buyer and vendor details, items, delivery and payment terms, discounts, tax, and charges, then print or save as PDF.",
    );
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) =>
        sum +
        Math.max(0, Number(item.quantity) || 0) *
          Math.max(0, Number(item.unitPrice) || 0),
      0,
    );
    const enteredDiscount = Math.max(0, Number(details.discountValue) || 0);
    const discount =
      details.discountType === "percentage"
        ? subtotal * (Math.min(100, enteredDiscount) / 100)
        : Math.min(subtotal, enteredDiscount);
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * (Math.max(0, Number(details.taxRate) || 0) / 100);
    const taxFirstPart = Math.round((tax * 100) / 2) / 100;
    const taxSecondPart = tax - taxFirstPart;
    const shipping = Math.max(0, Number(details.shipping) || 0);
    const otherCharges = Math.max(0, Number(details.otherCharges) || 0);
    return {
      subtotal,
      discount,
      tax,
      taxFirstPart,
      taxSecondPart,
      shipping,
      otherCharges,
      total: taxableAmount + tax + shipping + otherCharges,
    };
  }, [
    details.discountType,
    details.discountValue,
    details.otherCharges,
    details.shipping,
    details.taxRate,
    items,
  ]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: details.currency,
    }).format(amount);

  const updateDetails = (field: keyof PurchaseOrderDetails, value: string) => {
    let normalizedValue = value;
    if (field === "taxRate" || field === "discountValue" || field === "shipping" || field === "otherCharges") {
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

  const updateItem = (
    id: string,
    field: keyof Omit<PurchaseOrderItem, "id">,
    value: string,
  ) => {
    const normalizedValue =
      (field === "quantity" || field === "unitPrice") && value !== ""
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
    <div className="invoice-page purchase-order-page">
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
          <h1>Free purchase order generator</h1>
          <p>
            Create a clear order for your supplier. Add buyer and vendor details,
            item specifications, delivery instructions, and agreed terms, then
            print or save your PO as a PDF.
          </p>
          <div className="invoice-promises">
            <span><Check size={16} /> Free to create</span>
            <span><Check size={16} /> Live order totals</span>
            <span><ShieldCheck size={16} /> No signup required</span>
          </div>
        </section>

        <section className="invoice-workspace" id="purchase-order-builder" aria-label="Purchase order builder">
          <div className="invoice-editor">
            <div className="editor-heading">
              <div>
                <span className="invoice-step-label">YOUR ORDER</span>
                <h2>Purchase order details</h2>
              </div>
              <span className="editor-live"><span /> Live preview</span>
            </div>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">01</span>
                <div><h3>Buyer information</h3><p>Your company is placing this order.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Company name</span>
                  <input value={details.buyerName} onChange={(event) => updateDetails("buyerName", event.target.value)} placeholder="e.g. Northstar Studio" />
                </label>
                <label className="invoice-field">
                  <span>Buyer or contact name <small>Optional</small></span>
                  <input value={details.preparedBy} onChange={(event) => updateDetails("preparedBy", event.target.value)} placeholder="Person placing the order" />
                </label>
                <label className="invoice-field">
                  <span>Email address</span>
                  <input type="email" value={details.buyerEmail} onChange={(event) => updateDetails("buyerEmail", event.target.value)} placeholder="purchasing@business.com" />
                </label>
                <label className="invoice-field">
                  <span>Phone number <small>Optional</small></span>
                  <input type="tel" value={details.buyerPhone} onChange={(event) => updateDetails("buyerPhone", event.target.value)} placeholder="+1 555 010 1234" />
                </label>
                <label className="invoice-field">
                  <span>Tax or registration ID <small>Optional</small></span>
                  <input value={details.buyerTaxId} onChange={(event) => updateDetails("buyerTaxId", event.target.value)} placeholder="Tax ID / GSTIN" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Billing address</span>
                  <textarea rows={2} value={details.buyerAddress} onChange={(event) => updateDetails("buyerAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
                <div className="invoice-field field-wide">
                  <span>Company logo <small>Optional · Image file · 2 MB max</small></span>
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
                <div><h3>Vendor information</h3><p>Who will supply the goods or services?</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Vendor or supplier name</span>
                  <input value={details.vendorName} onChange={(event) => updateDetails("vendorName", event.target.value)} placeholder="e.g. Acme Supplies" />
                </label>
                <label className="invoice-field">
                  <span>Vendor contact <small>Optional</small></span>
                  <input value={details.vendorContact} onChange={(event) => updateDetails("vendorContact", event.target.value)} placeholder="Contact person" />
                </label>
                <label className="invoice-field">
                  <span>Email address</span>
                  <input type="email" value={details.vendorEmail} onChange={(event) => updateDetails("vendorEmail", event.target.value)} placeholder="orders@supplier.com" />
                </label>
                <label className="invoice-field">
                  <span>Phone number <small>Optional</small></span>
                  <input type="tel" value={details.vendorPhone} onChange={(event) => updateDetails("vendorPhone", event.target.value)} placeholder="+1 555 010 5678" />
                </label>
                <label className="invoice-field">
                  <span>Tax or registration ID <small>Optional</small></span>
                  <input value={details.vendorTaxId} onChange={(event) => updateDetails("vendorTaxId", event.target.value)} placeholder="Tax ID / GSTIN" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Vendor address</span>
                  <textarea rows={2} value={details.vendorAddress} onChange={(event) => updateDetails("vendorAddress", event.target.value)} placeholder="Street address, city, postal code" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Ship to <small>Optional · Leave blank if same as billing address</small></span>
                  <textarea rows={2} value={details.shipTo} onChange={(event) => updateDetails("shipTo", event.target.value)} placeholder="Delivery address, receiving contact, or location" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">03</span>
                <div><h3>Order information</h3><p>Set the PO reference, dates, currency, and delivery terms.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Purchase order number</span>
                  <input value={details.poNumber} onChange={(event) => updateDetails("poNumber", event.target.value)} placeholder="PO-2026-0001" />
                </label>
                <label className="invoice-field">
                  <span>Currency</span>
                  <select value={details.currency} onChange={(event) => updateDetails("currency", event.target.value)}>
                    {currencies.map((currency) => <option key={currency.code} value={currency.code}>{currency.code} — {currency.name}</option>)}
                  </select>
                </label>
                <label className="invoice-field">
                  <span>Order date</span>
                  <input type="date" value={details.poDate} onChange={(event) => updateDetails("poDate", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Expected delivery <small>Optional</small></span>
                  <input type="date" value={details.expectedDelivery} onChange={(event) => updateDetails("expectedDelivery", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Payment terms</span>
                  <input value={details.paymentTerms} onChange={(event) => updateDetails("paymentTerms", event.target.value)} placeholder="e.g. Net 30" />
                </label>
                <label className="invoice-field">
                  <span>Ship via <small>Optional</small></span>
                  <input value={details.shipVia} onChange={(event) => updateDetails("shipVia", event.target.value)} placeholder="Carrier or shipping method" />
                </label>
                <label className="invoice-field">
                  <span>FOB / delivery terms <small>Optional</small></span>
                  <input value={details.fob} onChange={(event) => updateDetails("fob", event.target.value)} placeholder="e.g. FOB destination" />
                </label>
                <label className="invoice-field">
                  <span>Authorized by <small>Optional</small></span>
                  <input value={details.authorizedBy} onChange={(event) => updateDetails("authorizedBy", event.target.value)} placeholder="Approver name or title" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">04</span>
                <div><h3>Items to order</h3><p>Include exact descriptions, quantities, units, and agreed prices.</p></div>
              </div>
              <div className="po-item-list">
                {items.map((item, index) => (
                  <div className="po-item-card" key={item.id}>
                    <div className="po-item-topline">
                      <span className="po-item-index">ITEM {String(index + 1).padStart(2, "0")}</span>
                      <button className="remove-item" type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((entry) => entry.id !== item.id) : current)} aria-label="Remove item" disabled={items.length === 1}><Trash2 size={16} /></button>
                    </div>
                    <label className="invoice-field">
                      <span>Item description</span>
                      <input value={item.description} onChange={(event) => updateItem(item.id, "description", event.target.value)} placeholder="Product, material, or service specification" />
                    </label>
                    <div className="po-item-details">
                      <label className="invoice-field">
                        <span>SKU <small>Optional</small></span>
                        <input value={item.sku} onChange={(event) => updateItem(item.id, "sku", event.target.value)} placeholder="SKU" />
                      </label>
                      <label className="invoice-field">
                        <span>Quantity</span>
                        <input aria-label={`Quantity for item ${index + 1}`} type="number" min="0" step="any" value={item.quantity} onChange={(event) => updateItem(item.id, "quantity", event.target.value)} />
                      </label>
                      <label className="invoice-field">
                        <span>Unit</span>
                        <input value={item.unit} onChange={(event) => updateItem(item.id, "unit", event.target.value)} placeholder="pcs" />
                      </label>
                      <label className="invoice-field">
                        <span>Unit price</span>
                        <input aria-label={`Unit price for item ${index + 1}`} type="number" min="0" step="any" value={item.unitPrice} onChange={(event) => updateItem(item.id, "unitPrice", event.target.value)} placeholder="0.00" />
                      </label>
                    </div>
                    <div className="po-item-amount"><span>Line total</span><strong>{formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}</strong></div>
                  </div>
                ))}
              </div>
              <button className="add-item-button" type="button" onClick={() => setItems((current) => [...current, createItem()])}><Plus size={16} /> Add order item</button>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">05</span>
                <div><h3>Tax, discount & notes</h3><p>Choose a tax treatment and clarify any special instructions.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field field-wide">
                  <span>Tax treatment</span>
                  <select value={details.taxMode} onChange={(event) => updateDetails("taxMode", event.target.value)}>
                    <option value="single">Single tax rate</option>
                    <option value="gst-intra">GST within state · CGST + SGST</option>
                    <option value="gst-inter">GST between states · IGST</option>
                  </select>
                </label>
                {details.taxMode === "single" && (
                  <label className="invoice-field">
                    <span>Tax label</span>
                    <input value={details.taxLabel} onChange={(event) => updateDetails("taxLabel", event.target.value)} placeholder="Tax, VAT, GST" />
                  </label>
                )}
                <label className="invoice-field">
                  <span>{details.taxMode === "single" ? "Tax rate" : "GST rate"} <small>%</small></span>
                  <input type="number" min="0" step="any" value={details.taxRate} onChange={(event) => updateDetails("taxRate", event.target.value)} placeholder="0" />
                </label>
                <label className="invoice-field">
                  <span>Discount</span>
                  <span className="po-discount-control">
                    <input aria-label="Discount amount" type="number" min="0" max={details.discountType === "percentage" ? 100 : undefined} step="any" value={details.discountValue} onChange={(event) => updateDetails("discountValue", event.target.value)} placeholder="0" />
                    <select aria-label="Discount type" value={details.discountType} onChange={(event) => {
                      const discountType = event.target.value as PurchaseOrderDetails["discountType"];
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
                  <span>Shipping <small>{details.currency}</small></span>
                  <input type="number" min="0" step="any" value={details.shipping} onChange={(event) => updateDetails("shipping", event.target.value)} placeholder="0.00" />
                </label>
                <label className="invoice-field">
                  <span>Other charges <small>{details.currency}</small></span>
                  <input type="number" min="0" step="any" value={details.otherCharges} onChange={(event) => updateDetails("otherCharges", event.target.value)} placeholder="0.00" />
                </label>
                <label className="invoice-field">
                  <span>Accent color</span>
                  <span className="color-control"><input type="color" value={details.brandColor} onChange={(event) => updateDetails("brandColor", event.target.value)} /><span>{details.brandColor.toUpperCase()}</span></span>
                </label>
                <label className="invoice-field field-wide">
                  <span>Notes or special instructions <small>Optional</small></span>
                  <textarea rows={2} value={details.notes} onChange={(event) => updateDetails("notes", event.target.value)} placeholder="Packaging, quality requirements, delivery window, or other instructions" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Terms and conditions <small>Optional</small></span>
                  <textarea rows={2} value={details.terms} onChange={(event) => updateDetails("terms", event.target.value)} placeholder="Add any conditions for fulfilling this order" />
                </label>
              </div>
            </section>

            <button className="invoice-download-button editor-download" type="button" onClick={() => window.print()}>
              <Download size={18} /> Print or save purchase order as PDF
            </button>
            <p className="editor-footnote">This document records your order request; confirm supplier acceptance separately.</p>
          </div>

          <aside className="invoice-preview-panel" aria-label="Live purchase order preview">
            <div className="preview-toolbar">
              <div><span className="preview-indicator" /><span>LIVE PREVIEW</span></div>
              <button className="preview-print-button" type="button" onClick={() => window.print()}><Download size={15} /> PDF</button>
            </div>
            <article className="invoice-paper po-paper">
              <div className="paper-accent" style={{ backgroundColor: details.brandColor }} />
              <div className="paper-content">
                <div className="paper-top">
                  <div className="paper-sender">
                    {logo && <img className="paper-logo" src={logo} alt="Company logo" />}
                    <strong>{details.buyerName || "Your company"}</strong>
                    {details.buyerAddress && <span>{details.buyerAddress}</span>}
                    {details.buyerEmail && <span>{details.buyerEmail}</span>}
                    {details.buyerPhone && <span>{details.buyerPhone}</span>}
                    {details.buyerTaxId && <span>Tax ID: {details.buyerTaxId}</span>}
                  </div>
                  <div className="paper-title">
                    <h2 style={{ color: details.brandColor }}>PURCHASE<br />ORDER</h2>
                    <span>{details.poNumber || "PO-0001"}</span>
                  </div>
                </div>

                <div className="paper-rule" />
                <div className="paper-meta po-paper-meta">
                  <div><span>ORDER DATE</span><strong>{displayDate(details.poDate)}</strong></div>
                  <div><span>EXPECTED DELIVERY</span><strong>{displayDate(details.expectedDelivery)}</strong></div>
                  <div><span>PAYMENT TERMS</span><strong>{details.paymentTerms || "—"}</strong></div>
                </div>

                <div className="po-parties">
                  <div className="paper-bill-to">
                    <span>VENDOR</span>
                    <strong>{details.vendorName || "Vendor name"}</strong>
                    {details.vendorContact && <span>Attn: {details.vendorContact}</span>}
                    {details.vendorAddress && <span>{details.vendorAddress}</span>}
                    {details.vendorEmail && <span>{details.vendorEmail}</span>}
                    {details.vendorPhone && <span>{details.vendorPhone}</span>}
                    {details.vendorTaxId && <span>Tax ID: {details.vendorTaxId}</span>}
                  </div>
                  <div className="paper-bill-to">
                    <span>SHIP TO</span>
                    <strong>{details.buyerName || "Your company"}</strong>
                    {details.shipTo ? <span>{details.shipTo}</span> : details.buyerAddress && <span>{details.buyerAddress}</span>}
                  </div>
                </div>

                {(details.shipVia || details.fob) && (
                  <div className="po-shipping-meta">
                    {details.shipVia && <span><strong>SHIP VIA</strong> {details.shipVia}</span>}
                    {details.fob && <span><strong>FOB / TERMS</strong> {details.fob}</span>}
                  </div>
                )}

                <table className="paper-items po-paper-items">
                  <thead><tr><th>SKU</th><th>ITEM DESCRIPTION</th><th>QTY</th><th>UNIT PRICE</th><th>AMOUNT</th></tr></thead>
                  <tbody>
                    {items.map((item) => {
                      const amount = Math.max(0, Number(item.quantity) || 0) * Math.max(0, Number(item.unitPrice) || 0);
                      return <tr key={item.id}><td>{item.sku || "—"}</td><td>{item.description || "Product or service"}</td><td>{item.quantity} {item.unit}</td><td>{formatCurrency(Number(item.unitPrice) || 0)}</td><td>{formatCurrency(amount)}</td></tr>;
                    })}
                  </tbody>
                </table>

                <div className="paper-totals">
                  <div><span>Subtotal</span><strong>{formatCurrency(totals.subtotal)}</strong></div>
                  {totals.discount > 0 && <div><span>Discount ({details.discountType === "percentage" ? `${details.discountValue}%` : formatCurrency(totals.discount)})</span><strong>−{formatCurrency(totals.discount)}</strong></div>}
                  {totals.tax > 0 && details.taxMode === "gst-intra" && <>
                    <div><span>CGST ({Number(details.taxRate) / 2}%)</span><strong>{formatCurrency(totals.taxFirstPart)}</strong></div>
                    <div><span>SGST ({Number(details.taxRate) / 2}%)</span><strong>{formatCurrency(totals.taxSecondPart)}</strong></div>
                  </>}
                  {totals.tax > 0 && details.taxMode === "gst-inter" && <div><span>IGST ({details.taxRate}%)</span><strong>{formatCurrency(totals.tax)}</strong></div>}
                  {totals.tax > 0 && details.taxMode === "single" && <div><span>{details.taxLabel || "Tax"} ({details.taxRate}%)</span><strong>{formatCurrency(totals.tax)}</strong></div>}
                  {totals.shipping > 0 && <div><span>Shipping</span><strong>{formatCurrency(totals.shipping)}</strong></div>}
                  {totals.otherCharges > 0 && <div><span>Other charges</span><strong>{formatCurrency(totals.otherCharges)}</strong></div>}
                  <div className="paper-total" style={{ color: details.brandColor }}><span>Order total</span><strong>{formatCurrency(totals.total)}</strong></div>
                </div>

                {(details.notes || details.terms) && (
                  <div className="paper-notes">
                    {details.notes && <div><strong>NOTES / SPECIAL INSTRUCTIONS</strong><p>{details.notes}</p></div>}
                    {details.terms && <div><strong>TERMS & CONDITIONS</strong><p>{details.terms}</p></div>}
                  </div>
                )}
                <div className="po-approval">
                  {details.preparedBy && <div><span>PREPARED BY</span><strong>{details.preparedBy}</strong></div>}
                  {details.authorizedBy && <div><span>AUTHORIZED BY</span><strong>{details.authorizedBy}</strong></div>}
                </div>
                <div className="paper-thanks" style={{ color: details.brandColor }}>Please confirm this order and the expected delivery date.</div>
              </div>
            </article>
            <p className="preview-help">The preview updates as you fill in your purchase order.</p>
          </aside>
        </section>

        <section className="invoice-guide" id="how-to">
          <div className="guide-heading">
            <span className="invoice-step-label">A CLEAR ORDER, STEP BY STEP</span>
            <h2>How to create a purchase order</h2>
            <p>Prepare a written order that gives your supplier the information needed to fulfill it correctly.</p>
          </div>
          <div className="guide-steps">
            <article><span>01</span><h3>Enter buyer and vendor details</h3><p>Add both companies’ names and contact information, a unique PO number, and the delivery destination.</p></article>
            <article><span>02</span><h3>Specify items and order terms</h3><p>List exact products or services, quantities, units, and agreed prices. Include delivery, payment, and special handling terms.</p></article>
            <article><span>03</span><h3>Review and send the PO</h3><p>Check the tax and total, print or save a PDF, and send it to the vendor for confirmation before fulfillment.</p></article>
          </div>
        </section>

        <section className="invoice-checklist">
          <div>
            <span className="invoice-step-label">BEFORE YOU SEND IT</span>
            <h2>What should a purchase order include?</h2>
            <p>Complete order details help the supplier deliver the right goods to the right place under the agreed terms.</p>
          </div>
          <ul>
            <li><Check size={17} /> Buyer and vendor names and addresses</li>
            <li><Check size={17} /> A unique PO number and order date</li>
            <li><Check size={17} /> Item descriptions, SKUs, and quantities</li>
            <li><Check size={17} /> Unit prices and currency</li>
            <li><Check size={17} /> Expected delivery and ship-to address</li>
            <li><Check size={17} /> Payment terms, tax, shipping, and notes</li>
          </ul>
        </section>

        <section className="invoice-faq">
          <div className="guide-heading">
            <span className="invoice-step-label">COMMON QUESTIONS</span>
            <h2>Purchase order FAQs</h2>
          </div>
          <div className="faq-list">
            <details><summary>What is a purchase order?</summary><p>A purchase order (PO) is a document a buyer sends to a vendor describing the goods or services requested, quantities, prices, and agreed order terms. Whether it creates a binding commitment depends on acceptance and the applicable agreement and law.</p></details>
            <details><summary>What is the difference between a purchase order and an invoice?</summary><p>A buyer issues a purchase order to request goods or services under stated terms. A vendor issues an invoice to request payment after supplying them. A PO is not proof of delivery or payment.</p></details>
            <details><summary>Can I add expected delivery and payment terms?</summary><p>Yes. Add an expected delivery date, payment terms, shipping method, and optional FOB or delivery terms. Confirm these details with your vendor before placing the order.</p></details>
            <details><summary>Can this generator calculate GST?</summary><p>Yes. Choose a single tax rate, an intra-state CGST plus SGST split, or an inter-state IGST rate. Tax registrations, place-of-supply rules, and the correct tax treatment depend on your transaction; verify them before issuing a PO.</p></details>
            <details><summary>Can I include discounts, shipping, and other charges?</summary><p>Yes. Apply a percentage or fixed discount, then enter shipping and other charges. The displayed calculation applies tax to the discounted item subtotal and adds shipping and other charges afterward. Tax treatment of freight or fees can vary by jurisdiction.</p></details>
            <details><summary>Does this tool send the PO or record vendor acceptance?</summary><p>No. It creates a printable document or PDF using the browser’s print dialog. Send it to your vendor separately and keep a record of their confirmation.</p></details>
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

export default PurchaseOrderGenerator;
