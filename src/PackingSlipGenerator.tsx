import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import "./InvoiceGenerator.css";
import "./PackingSlipGenerator.css";

type PackingSlipItem = {
  id: string;
  sku: string;
  description: string;
  quantityOrdered: string;
  quantityShipped: string;
  unit: string;
};

type PackingSlipDetails = {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderAddress: string;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  recipientAddress: string;
  slipNumber: string;
  orderNumber: string;
  poReference: string;
  shipDate: string;
  carrier: string;
  trackingNumber: string;
  boxNumber: string;
  boxCount: string;
  packedBy: string;
  packedDate: string;
  notes: string;
};

const localDateInput = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const createItem = (): PackingSlipItem => ({
  id: crypto.randomUUID(),
  sku: "",
  description: "",
  quantityOrdered: "",
  quantityShipped: "",
  unit: "",
});

const initialDetails = (): PackingSlipDetails => {
  const today = new Date();
  return {
    senderName: "",
    senderEmail: "",
    senderPhone: "",
    senderAddress: "",
    recipientName: "",
    recipientEmail: "",
    recipientPhone: "",
    recipientAddress: "",
    slipNumber: `PS-${today.getFullYear()}-${String(Date.now()).slice(-6)}`,
    orderNumber: "",
    poReference: "",
    shipDate: localDateInput(today),
    carrier: "",
    trackingNumber: "",
    boxNumber: "1",
    boxCount: "1",
    packedBy: "",
    packedDate: localDateInput(today),
    notes: "",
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

const currentYear = new Date().getFullYear();
const quantity = (value: string) => Math.max(0, Math.trunc(Number(value) || 0));
const remainingQuantity = (item: PackingSlipItem) =>
  quantity(item.quantityShipped) <= quantity(item.quantityOrdered)
    ? quantity(item.quantityOrdered) - quantity(item.quantityShipped)
    : null;

function PackingSlipGenerator() {
  const [details, setDetails] = useState(initialDetails);
  const [items, setItems] = useState<PackingSlipItem[]>([createItem()]);

  useEffect(() => {
    document.title = "Free Packing Slip Generator | Create & Print Packing Slips";
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute(
      "content",
      "Create a free, printable packing slip with sender and recipient details, order references, SKUs, shipped quantities, tracking, and handling notes. Print or save as PDF.",
    );
  }, []);

  const totals = useMemo(
    () =>
      items.reduce(
        (result, item) => {
          result.ordered += quantity(item.quantityOrdered);
          result.shipped += quantity(item.quantityShipped);
          result.remaining += remainingQuantity(item) ?? 0;
          return result;
        },
        { ordered: 0, shipped: 0, remaining: 0 },
      ),
    [items],
  );
  const boxNumberIsInvalid =
    details.boxNumber !== "" &&
    details.boxCount !== "" &&
    Number(details.boxNumber) > Number(details.boxCount);
  const itemsWithContent = items.filter((item) =>
    [item.sku, item.description, item.quantityOrdered, item.quantityShipped, item.unit]
      .some((value) => value.trim() !== ""),
  );

  const updateDetails = (field: keyof PackingSlipDetails, value: string) => {
    const normalizedValue =
      field === "boxNumber" || field === "boxCount"
        ? value === ""
          ? ""
          : String(Math.max(1, Math.trunc(Number(value) || 1)))
        : value;
    setDetails((current) => ({ ...current, [field]: normalizedValue }));
  };

  const updateItem = (
    id: string,
    field: keyof Omit<PackingSlipItem, "id">,
    value: string,
  ) => {
    const normalizedValue =
      (field === "quantityOrdered" || field === "quantityShipped") && value !== ""
        ? String(Math.max(0, Math.trunc(Number(value) || 0)))
        : value;
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: normalizedValue } : item,
      ),
    );
  };

  return (
    <div className="invoice-page packing-slip-page">
      <header className="invoice-header">
        <a className="invoice-brand" href="/" aria-label="BusinessDocHub home">
          <span className="invoice-brand-mark"><FileText size={19} /></span>
          <span className="packing-brand-copy">
            <span>BusinessDoc<span>Hub</span></span>
            <small>Simple tools for better business</small>
          </span>
        </a>
        <nav className="packing-header-nav" aria-label="Page navigation">
          <a href="#how-to">How it works</a>
          <a href="#packing-slip-faqs">FAQs</a>
        </nav>
        <div className="packing-header-actions">
          <a className="invoice-back-link" href="/" aria-label="All document tools">
            <ArrowLeft size={15} /> <span>All tools</span>
          </a>
          <a className="packing-header-cta" href="#packing-slip-builder">
            Create a slip <ArrowRight size={15} />
          </a>
        </div>
      </header>

      <main>
        <section className="invoice-intro">
          <div className="invoice-eyebrow"><span /> FREE ONLINE TOOL · NO ACCOUNT NEEDED</div>
          <h1>Free packing slip generator</h1>
          <p>
            Make a clear, price-free packing slip for any shipment. Add order
            references, addresses, SKUs, and the quantities in this parcel, then
            print it or save it as a PDF.
          </p>
          <div className="invoice-promises">
            <span><Check size={16} /> Free to create</span>
            <span><Check size={16} /> Live shipment preview</span>
            <span><ShieldCheck size={16} /> No signup required</span>
          </div>
        </section>

        <section className="invoice-workspace" id="packing-slip-builder" aria-label="Packing slip builder">
          <div className="invoice-editor">
            <div className="editor-heading">
              <div>
                <span className="invoice-step-label">YOUR SHIPMENT</span>
                <h2>Packing slip details</h2>
              </div>
              <span className="editor-live"><span /> Live preview</span>
            </div>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">01</span>
                <div><h3>Ship from</h3><p>Identify the sender or warehouse.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Business or sender name</span>
                  <input value={details.senderName} onChange={(event) => updateDetails("senderName", event.target.value)} placeholder="e.g. Northstar Supply Co." />
                </label>
                <label className="invoice-field">
                  <span>Email address <small>Optional</small></span>
                  <input type="email" value={details.senderEmail} onChange={(event) => updateDetails("senderEmail", event.target.value)} placeholder="shipping@business.com" />
                </label>
                <label className="invoice-field">
                  <span>Phone number <small>Optional</small></span>
                  <input type="tel" value={details.senderPhone} onChange={(event) => updateDetails("senderPhone", event.target.value)} placeholder="+1 555 010 1234" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Ship-from address</span>
                  <textarea rows={2} value={details.senderAddress} onChange={(event) => updateDetails("senderAddress", event.target.value)} placeholder="Street address, city, region, postal code, country" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">02</span>
                <div><h3>Ship to</h3><p>Enter the delivery contact and destination.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Recipient or company name</span>
                  <input value={details.recipientName} onChange={(event) => updateDetails("recipientName", event.target.value)} placeholder="e.g. Acme Company" />
                </label>
                <label className="invoice-field">
                  <span>Email address <small>Optional</small></span>
                  <input type="email" value={details.recipientEmail} onChange={(event) => updateDetails("recipientEmail", event.target.value)} placeholder="receiving@company.com" />
                </label>
                <label className="invoice-field">
                  <span>Phone number <small>Optional</small></span>
                  <input type="tel" value={details.recipientPhone} onChange={(event) => updateDetails("recipientPhone", event.target.value)} placeholder="+1 555 010 5678" />
                </label>
                <label className="invoice-field field-wide">
                  <span>Delivery address</span>
                  <textarea rows={2} value={details.recipientAddress} onChange={(event) => updateDetails("recipientAddress", event.target.value)} placeholder="Street address, city, region, postal code, country" />
                </label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">03</span>
                <div><h3>Shipment information</h3><p>Use references that match the order and carrier records.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Packing slip number</span>
                  <input value={details.slipNumber} onChange={(event) => updateDetails("slipNumber", event.target.value)} placeholder="PS-2026-001" />
                </label>
                <label className="invoice-field">
                  <span>Ship date</span>
                  <input type="date" value={details.shipDate} onChange={(event) => updateDetails("shipDate", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Order number <small>Optional</small></span>
                  <input value={details.orderNumber} onChange={(event) => updateDetails("orderNumber", event.target.value)} placeholder="Order reference" />
                </label>
                <label className="invoice-field">
                  <span>PO reference <small>Optional</small></span>
                  <input value={details.poReference} onChange={(event) => updateDetails("poReference", event.target.value)} placeholder="Purchase order number" />
                </label>
                <label className="invoice-field">
                  <span>Carrier / ship via <small>Optional</small></span>
                  <input value={details.carrier} onChange={(event) => updateDetails("carrier", event.target.value)} placeholder="Carrier or shipping method" />
                </label>
                <label className="invoice-field">
                  <span>Tracking number <small>Optional</small></span>
                  <input value={details.trackingNumber} onChange={(event) => updateDetails("trackingNumber", event.target.value)} placeholder="Shipment tracking reference" />
                </label>
                <label className="invoice-field">
                  <span>Box number</span>
                  <input type="number" min="1" step="1" value={details.boxNumber} aria-invalid={boxNumberIsInvalid} onChange={(event) => updateDetails("boxNumber", event.target.value)} />
                </label>
                <label className="invoice-field">
                  <span>Total boxes in shipment</span>
                  <input type="number" min="1" step="1" value={details.boxCount} aria-invalid={boxNumberIsInvalid} onChange={(event) => updateDetails("boxCount", event.target.value)} />
                </label>
              </div>
              {boxNumberIsInvalid && (
                <p className="field-error" role="alert">Box number cannot be higher than the total number of boxes.</p>
              )}
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">04</span>
                <div><h3>Items in this parcel</h3><p>List what is physically packed, not just what was ordered.</p></div>
              </div>
              <div className="packing-item-list">
                {items.map((item, index) => (
                  <div className="packing-item-card" key={item.id}>
                    <div className="po-item-topline">
                      <span className="po-item-index">ITEM {String(index + 1).padStart(2, "0")}</span>
                      <button className="remove-item" type="button" onClick={() => setItems((current) => current.length > 1 ? current.filter((entry) => entry.id !== item.id) : current)} aria-label={`Remove item ${index + 1}`} disabled={items.length === 1}><Trash2 size={16} /></button>
                    </div>
                    <div className="editor-fields">
                      <label className="invoice-field">
                        <span>Item description</span>
                        <input value={item.description} onChange={(event) => updateItem(item.id, "description", event.target.value)} placeholder="A clear product name or description" />
                      </label>
                      <label className="invoice-field">
                        <span>SKU / item number <small>Optional</small></span>
                        <input value={item.sku} onChange={(event) => updateItem(item.id, "sku", event.target.value)} placeholder="SKU-001" />
                      </label>
                    </div>
                    <div className="packing-item-quantities">
                      <label className="invoice-field">
                        <span>Qty ordered</span>
                        <input type="number" min="0" step="1" value={item.quantityOrdered} onChange={(event) => updateItem(item.id, "quantityOrdered", event.target.value)} />
                      </label>
                      <label className="invoice-field">
                        <span>Qty in this box</span>
                        <input type="number" min="0" step="1" value={item.quantityShipped} aria-invalid={remainingQuantity(item) === null} onChange={(event) => updateItem(item.id, "quantityShipped", event.target.value)} />
                      </label>
                      <label className="invoice-field">
                        <span>Unit <small>Optional</small></span>
                        <input value={item.unit} onChange={(event) => updateItem(item.id, "unit", event.target.value)} placeholder="pcs" />
                      </label>
                    </div>
                    {remainingQuantity(item) === null && (
                      <p className="field-error" role="alert">Quantity in this box cannot exceed the quantity ordered for this item.</p>
                    )}
                  </div>
                ))}
              </div>
              <button className="add-item-button" type="button" onClick={() => setItems((current) => [...current, createItem()])}><Plus size={16} /> Add shipment item</button>
              <p className="packing-remainder-note">
                Remaining quantity is calculated from ordered quantity minus this box only.
                If earlier boxes shipped, reconcile those quantities in your order records.
              </p>
            </section>

            <section className="editor-section">
              <div className="editor-section-heading">
                <span className="editor-section-number">05</span>
                <div><h3>Packing notes</h3><p>Add handling instructions and identify the packer.</p></div>
              </div>
              <div className="editor-fields">
                <label className="invoice-field">
                  <span>Packed by <small>Optional</small></span>
                  <input value={details.packedBy} onChange={(event) => updateDetails("packedBy", event.target.value)} placeholder="Packer name" />
                </label>
                <label className="invoice-field">
                  <span>Date packed</span>
                  <input type="date" value={details.packedDate} onChange={(event) => updateDetails("packedDate", event.target.value)} />
                </label>
                <label className="invoice-field field-wide">
                  <span>Special handling or delivery instructions <small>Optional</small></span>
                  <textarea rows={3} value={details.notes} onChange={(event) => updateDetails("notes", event.target.value)} placeholder="Fragile, keep dry, do not stack, back-order details, or other relevant notes" />
                </label>
              </div>
            </section>

            <button className="invoice-download-button editor-download" type="button" onClick={() => window.print()}>
              <Download size={18} /> Print or save as PDF
            </button>
            <p className="editor-footnote">Packing slips list contents, not prices. Your details stay in this page; use your browser’s print dialog to save a PDF.</p>
          </div>

          <aside className="invoice-preview-panel" aria-label="Live packing slip preview">
            <div className="preview-toolbar">
              <div><span className="preview-indicator" /><span>LIVE PREVIEW</span></div>
              <button className="preview-print-button" type="button" onClick={() => window.print()}><Download size={15} /> PDF</button>
            </div>
            <article className="invoice-paper packing-slip-paper">
              <div className="paper-accent" />
              <div className="paper-content">
                <div className="paper-top">
                  <div className="paper-sender">
                    <strong>{details.senderName || "Your business name"}</strong>
                    {details.senderAddress && <span>{details.senderAddress}</span>}
                    {details.senderEmail && <span>{details.senderEmail}</span>}
                    {details.senderPhone && <span>{details.senderPhone}</span>}
                  </div>
                  <div className="paper-title">
                    <h2>PACKING SLIP</h2>
                    <span>{details.slipNumber || "PS-2026-001"}</span>
                  </div>
                </div>

                <div className="paper-rule" />
                <div className="packing-slip-meta">
                  <div><span>SHIP DATE</span><strong>{displayDate(details.shipDate)}</strong></div>
                  <div><span>ORDER #</span><strong>{details.orderNumber || "—"}</strong></div>
                  <div><span>PO REFERENCE</span><strong>{details.poReference || "—"}</strong></div>
                  <div><span>BOX</span><strong>{boxNumberIsInvalid ? "Check boxes" : `${details.boxNumber || "—"} of ${details.boxCount || "—"}`}</strong></div>
                </div>

                <div className="packing-slip-parties">
                  <div className="paper-bill-to">
                    <span>SHIP FROM</span>
                    <strong>{details.senderName || "Sender / warehouse"}</strong>
                    {details.senderAddress && <span>{details.senderAddress}</span>}
                    {details.senderEmail && <span>{details.senderEmail}</span>}
                    {details.senderPhone && <span>{details.senderPhone}</span>}
                  </div>
                  <div className="paper-bill-to">
                    <span>SHIP TO</span>
                    <strong>{details.recipientName || "Recipient name"}</strong>
                    {details.recipientAddress && <span>{details.recipientAddress}</span>}
                    {details.recipientEmail && <span>{details.recipientEmail}</span>}
                    {details.recipientPhone && <span>{details.recipientPhone}</span>}
                  </div>
                </div>

                {(details.carrier || details.trackingNumber) && (
                  <div className="packing-slip-carrier">
                    {details.carrier && <span><strong>SHIP VIA</strong> {details.carrier}</span>}
                    {details.trackingNumber && <span><strong>TRACKING #</strong> {details.trackingNumber}</span>}
                  </div>
                )}

                <table className="paper-items packing-slip-items">
                  <thead>
                    <tr><th>SKU</th><th>DESCRIPTION</th><th>ORDERED</th><th>IN THIS BOX</th><th>REMAINING*</th></tr>
                  </thead>
                  <tbody>
                    {itemsWithContent.length > 0 ? itemsWithContent.map((item) => (
                      <tr key={item.id}>
                        <td>{item.sku || "—"}</td>
                        <td>{item.description || "—"}{item.unit && <small>{item.unit}</small>}</td>
                        <td>{item.quantityOrdered || "—"}</td>
                        <td>{item.quantityShipped || "—"}</td>
                        <td>{!item.quantityOrdered && !item.quantityShipped ? "—" : remainingQuantity(item) ?? "Check qty"}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className="packing-slip-empty">No shipment items added yet.</td></tr>
                    )}
                  </tbody>
                </table>
                {itemsWithContent.length > 0 && (
                  <>
                    <p className="packing-slip-footnote">*Remaining is based on this box only and does not account for prior shipments.</p>
                    <div className="packing-slip-totals">
                      <span>{itemsWithContent.length} line {itemsWithContent.length === 1 ? "item" : "items"}</span>
                      <span>Ordered: <strong>{totals.ordered}</strong></span>
                      <span>In this box: <strong>{totals.shipped}</strong></span>
                      <span>Remaining*: <strong>{itemsWithContent.some((item) => remainingQuantity(item) === null) ? "Check qty" : totals.remaining}</strong></span>
                    </div>
                  </>
                )}

                {(details.notes || details.packedBy) && (
                  <div className="paper-notes packing-slip-notes">
                    {details.notes && <div><strong>PACKING / DELIVERY NOTES</strong><p>{details.notes}</p></div>}
                    {details.packedBy && <div><strong>PACKED BY</strong><p>{details.packedBy}</p></div>}
                  </div>
                )}
                <div className="packing-slip-signoff">
                  <span>Packed by: {details.packedBy || "________________________"}</span>
                  <span>Date packed: {displayDate(details.packedDate)}</span>
                </div>
                <div className="packing-slip-no-prices">CONTENTS DOCUMENT · NO PRICES OR PAYMENT DETAILS</div>
              </div>
            </article>
            <p className="preview-help">The preview updates as you fill in your shipment details.</p>
          </aside>
        </section>

        <section className="invoice-guide" id="how-to">
          <div className="guide-heading">
            <span className="invoice-step-label">PACK WITH CONFIDENCE</span>
            <h2>How to create a packing slip</h2>
            <p>A useful packing slip describes the contents of the parcel, so the receiver can check the delivery without needing prices or payment information.</p>
          </div>
          <div className="guide-steps">
            <article><span>01</span><h3>Add the shipment references</h3><p>Enter a unique packing slip number and the order or PO reference. Use the same references found on the order record.</p></article>
            <article><span>02</span><h3>List what is in this box</h3><p>Enter recognizable descriptions, SKUs, quantities ordered, and quantities physically packed. For multi-box shipments, create a slip for each box.</p></article>
            <article><span>03</span><h3>Review and print</h3><p>Check the destination, item counts, tracking reference, and handling notes. Print the slip or save it as a PDF, then place it with the parcel.</p></article>
          </div>
        </section>

        <section className="invoice-checklist">
          <div>
            <span className="invoice-step-label">A PRACTICAL CHECKLIST</span>
            <h2>What belongs on a packing slip?</h2>
            <p>Include enough information for the receiver to identify the shipment and verify its contents.</p>
          </div>
          <ul>
            <li><Check size={17} /> Packing slip number and order reference</li>
            <li><Check size={17} /> Sender and delivery addresses</li>
            <li><Check size={17} /> Product descriptions and SKUs</li>
            <li><Check size={17} /> Quantities ordered and packed in this parcel</li>
            <li><Check size={17} /> Carrier, tracking, and box number when available</li>
            <li><Check size={17} /> Handling notes and packer identification</li>
          </ul>
        </section>

        <section className="invoice-faq" id="packing-slip-faqs">
          <div className="guide-heading">
            <span className="invoice-step-label">COMMON QUESTIONS</span>
            <h2>Packing slip generator FAQs</h2>
          </div>
          <div className="faq-list">
            <details><summary>Is this packing slip generator free?</summary><p>Yes. Create a packing slip, review the live preview, and print or save it as a PDF without an account.</p></details>
            <details><summary>Should a packing slip include prices?</summary><p>Usually not. A packing slip helps the receiver verify shipment contents; an invoice or receipt handles prices, totals, and payment details. This generator intentionally keeps prices off the slip.</p></details>
            <details><summary>What is the difference between a packing slip and an invoice?</summary><p>A packing slip lists what is in a parcel and travels with the goods. An invoice lists charges and payment information and is used for billing. One document does not replace the other.</p></details>
            <details><summary>Can I use a packing slip for a partial shipment?</summary><p>Yes. Enter the ordered quantity and the quantity in this box. The remaining quantity shown is based on this box only; reconcile previous parcels in your order records before treating it as the total still outstanding.</p></details>
            <details><summary>How do I handle a shipment with multiple boxes?</summary><p>Make a separate slip for each box and update the box number and total box count. List only the items and quantities inside that specific box to make receiving and checking easier.</p></details>
            <details><summary>Is this a shipping label or customs form?</summary><p>No. It is a contents document for the parcel. Use your carrier to create a shipping label, and check official customs requirements for any international shipment.</p></details>
          </div>
        </section>
      </main>

      <footer className="invoice-footer packing-slip-footer">
        <div className="packing-footer-main">
          <div className="packing-footer-about">
            <a className="invoice-brand" href="/">
              <span className="invoice-brand-mark"><FileText size={18} /></span>
              <span>BusinessDoc<span>Hub</span></span>
            </a>
            <p>Free, practical documents to keep your business moving.</p>
          </div>
          <nav className="packing-footer-links" aria-label="Footer navigation">
            <a href="/">All tools</a>
            <a href="#how-to">How it works</a>
            <a href="#packing-slip-faqs">FAQs</a>
            <a href="/privacy-policy/">Privacy policy</a>
          </nav>
          <div className="packing-maker-credit">
            <span>Website made by</span>
            <a href="https://vtdtechnologies.vaibhavdhokpande.workers.dev/" target="_blank" rel="noopener noreferrer">
              VTD Technologies <ExternalLink size={13} />
            </a>
          </div>
        </div>
        <div className="packing-footer-bottom">
          <span>© {currentYear} BusinessDocHub. All rights reserved.</span>
          <span>Thoughtful tools. Clear paperwork.</span>
        </div>
      </footer>
    </div>
  );
}

export default PackingSlipGenerator;
