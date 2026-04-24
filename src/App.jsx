import * as React from "react";
import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const COMPANY_EMAIL = "operations@datastruma.com";

const defaultCustomers = [
  {
    id: 1,
    name: "Queen Esther Trading LLC",
    email: "operations@queenesthertrading.com",
    destination: "Dubai",
    goodsType: "Fashion Items",
  },
  {
    id: 2,
    name: "Aisha General Goods",
    email: "aisha@goodsmail.com",
    destination: "Nigeria",
    goodsType: "General Cargo",
  },
];

const rates = {
  Dubai: 10.5,
  Nigeria: 12.0,
  Ghana: 11.2,
  Kenya: 11.8,
  SaudiArabia: 11.4,
};

const initialTracking = [
  { id: 1, label: "Pickup confirmed", time: "09:10 AM", done: true },
  { id: 2, label: "Warehouse received", time: "04:25 PM", done: true },
  { id: 3, label: "Flight departed", time: "01:40 AM", done: true },
  { id: 4, label: "Arrival scan", time: "07:55 AM", done: true },
  { id: 5, label: "Customs cleared", time: "02:20 PM", done: true },
  { id: 6, label: "Out for delivery", time: "10:00 AM", done: false },
];

const initialIssues = [
  {
    id: "MIS-1001",
    customer: "Aisha General Goods",
    shipmentId: "ROA-DXB-19822",
    issue: "1 carton missing after arrival",
    lastSeen: "Dubai Sorting Hub",
    status: "Investigating",
    updatedAt: new Date().toLocaleTimeString(),
  },
  {
    id: "MIS-1002",
    customer: "Blue Palm Retail",
    shipmentId: "ROA-KEN-55210",
    issue: "Parcel delayed after customs",
    lastSeen: "Nairobi Customs Desk",
    status: "Customer Updated",
    updatedAt: new Date().toLocaleTimeString(),
  },
];

const tabs = [
  { key: "quote", label: "Shipping Calculator" },
  { key: "invoice", label: "Invoice Generator" },
  { key: "tracking", label: "Shipment Tracking" },
  { key: "missing", label: "Missing Goods" },
  { key: "documents", label: "Document Upload" },
  { key: "chat", label: "AI Assistant" },
  { key: "scenario", label: "Scenario Builder" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("quote");

  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem("datastruma-logistics-customers");
    return saved ? JSON.parse(saved) : defaultCustomers;
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState(() => {
    const saved = localStorage.getItem("datastruma-selected-customer");
    return saved ? Number(saved) : 1;
  });

  const selectedCustomer =
    customers.find((customer) => customer.id === selectedCustomerId) || customers[0];

  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");
  const [showNewCustomer, setShowNewCustomer] = useState(false);

  const [destination, setDestination] = useState(selectedCustomer?.destination || "Dubai");
  const [weight, setWeight] = useState(10);
  const [goodsType, setGoodsType] = useState(selectedCustomer?.goodsType || "Fashion Items");
  const [estimate, setEstimate] = useState(null);

  const [invoiceEmail, setInvoiceEmail] = useState(selectedCustomer?.email || "");
  const [invoiceSending, setInvoiceSending] = useState(false);
  const [invoiceStatus, setInvoiceStatus] = useState("");

  const [trackingId] = useState("ROA-DXB-20481");
  const [trackingEvents, setTrackingEvents] = useState(initialTracking);
  const [liveSyncTime, setLiveSyncTime] = useState(new Date().toLocaleTimeString());

  const [issues, setIssues] = useState(initialIssues);
  const [issueCustomer, setIssueCustomer] = useState("Aisha General Goods");
  const [issueShipmentId, setIssueShipmentId] = useState("ROA-DXB-19822");
  const [issueText, setIssueText] = useState("1 carton missing after arrival");
  const [issueLocation, setIssueLocation] = useState("Dubai Sorting Hub");

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Welcome to the Datastruma logistics assistant. I can help with shipping charges, invoice summaries, shipment updates, uploaded documents, and missing-goods workflows.",
    },
  ]);

  const [scenario, setScenario] = useState({
    businessName: "Rock of Ages Group",
    industry: "Logistics, gadgets, and renewable energy",
    problem:
      "Manual charge calculation, invoice delays, repeated customer follow-ups, missing-goods handling, and limited visibility across logistics operations.",
    outcome:
      "Faster quoting, cleaner invoicing, customer self-service, document processing, and better issue handling.",
    heroTitle: "Logistics operations in one connected workspace",
    heroText:
      "A Datastruma-powered workspace for quotes, shipment tracking, invoicing, document upload, and customer support.",
  });

  useEffect(() => {
    localStorage.setItem("datastruma-logistics-customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("datastruma-selected-customer", String(selectedCustomerId));
  }, [selectedCustomerId]);

  useEffect(() => {
    if (selectedCustomer) {
      setDestination(selectedCustomer.destination || "Dubai");
      setGoodsType(selectedCustomer.goodsType || "General Cargo");
      setInvoiceEmail(selectedCustomer.email || "");
    }
  }, [selectedCustomer]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveSyncTime(new Date().toLocaleTimeString());
      setTrackingEvents((prev) =>
        prev.map((event, index) =>
          index === 5
            ? {
                ...event,
                done: true,
                time: new Date().toLocaleTimeString(),
              }
            : event
        )
      );
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const quoteValues = useMemo(() => {
    const rate = rates[destination] || 0;
    const subtotal = Number(weight || 0) * rate;
    const handling = subtotal > 0 ? 15 : 0;
    const vat = subtotal * 0.075;
    const total = subtotal + handling + vat;
    return { rate, subtotal, handling, vat, total };
  }, [destination, weight]);

  const liveStats = useMemo(() => {
    return [
      { label: "Active Shipments", value: "148" },
      { label: "Open Issues", value: String(issues.length) },
      { label: "Customers Saved", value: String(customers.length) },
      { label: "Documents Processed", value: String(uploadedFiles.length) },
    ];
  }, [issues.length, customers.length, uploadedFiles.length]);

  function addChat(text, role = "user") {
    setChatMessages((prev) => [...prev, { role, text }]);
  }

  function saveNewCustomer() {
    if (!newCustomerName.trim() || !newCustomerEmail.trim()) return;

    const newCustomer = {
      id: Date.now(),
      name: newCustomerName.trim(),
      email: newCustomerEmail.trim(),
      destination,
      goodsType,
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    setSelectedCustomerId(newCustomer.id);
    setInvoiceEmail(newCustomer.email);
    setNewCustomerName("");
    setNewCustomerEmail("");
    setShowNewCustomer(false);
  }

  function calculateEstimate() {
    setEstimate({
      customerName: selectedCustomer?.name || newCustomerName || "New Customer",
      destination,
      goodsType,
      weight: Number(weight || 0),
      ...quoteValues,
    });
  }

  async function sendInvoice() {
    if (!invoiceEmail.trim()) {
      setInvoiceStatus("Enter a customer email first.");
      return;
    }

    const invoicePayload = {
      companyEmail: COMPANY_EMAIL,
      customerEmail: invoiceEmail,
      customerName: selectedCustomer?.name || "Customer",
      destination,
      goodsType,
      weight,
      ...quoteValues,
    };

    try {
      setInvoiceSending(true);
      setInvoiceStatus("");

      const response = await fetch(`${API_BASE}/api/send-invoice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoicePayload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Invoice send failed");
      }

      setInvoiceStatus(`Invoice processed successfully for ${invoiceEmail}.`);
      addChat(
        `Invoice processed for ${invoiceEmail}. Total amount is $${quoteValues.total.toFixed(
          2
        )}.`,
        "assistant"
      );
    } catch (error) {
      setInvoiceStatus(error.message || "Invoice send failed.");
    } finally {
      setInvoiceSending(false);
    }
  }

  async function handleDocumentUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploadingFile(true);
      setUploadStatus("");

      const response = await fetch(`${API_BASE}/api/upload-doc`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Upload failed");
      }

      setUploadedFiles((prev) => [data, ...prev]);
      setUploadStatus(`${data.filename} processed successfully.`);
      addChat(
        `${data.filename} has been processed. You can now ask questions about this document.`,
        "assistant"
      );
    } catch (error) {
      setUploadStatus(error.message || "Upload failed.");
    } finally {
      setUploadingFile(false);
      event.target.value = "";
    }
  }

  async function sendChatMessage(message) {
    const msg = (message ?? chatInput).trim();
    if (!msg || chatLoading) return;

    addChat(msg, "user");
    setChatInput("");
    setChatLoading(true);

    const context = {
      businessName: scenario.businessName,
      industry: scenario.industry,
      destination,
      goodsType,
      weight,
      customerName: selectedCustomer?.name || "Customer",
      customerEmail: invoiceEmail,
      trackingId,
      quoteValues,
      currentIssues: issues,
      uploadedFiles: uploadedFiles.map((file) => file.filename),
    };

    try {
      const response = await fetch(`${API_BASE}/api/gemini`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, context }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "AI request failed");
      }

      addChat(data.reply || "No response returned.", "assistant");
    } catch {
      addChat(localAssistantFallback(msg, context), "assistant");
    } finally {
      setChatLoading(false);
    }
  }

  function createMissingGoodsCase() {
    const newCase = {
      id: `MIS-${Date.now().toString().slice(-4)}`,
      customer: issueCustomer,
      shipmentId: issueShipmentId,
      issue: issueText,
      lastSeen: issueLocation,
      status: "Investigating",
      updatedAt: new Date().toLocaleTimeString(),
    };

    setIssues((prev) => [newCase, ...prev]);
  }

  function updateIssueStatus(id, status) {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              updatedAt: new Date().toLocaleTimeString(),
            }
          : item
      )
    );
  }

  function applyScenario() {
    setScenario((prev) => ({
      ...prev,
      heroTitle: `${prev.businessName} operations in one connected workspace`,
      heroText: `A Datastruma-powered workspace for ${prev.industry.toLowerCase()} teams handling quoting, invoicing, shipment tracking, uploaded documents, and customer support.`,
    }));
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <section className="bg-gradient-to-r from-[#1d2c6f] via-[#1f4ca2] to-[#0c6fb0] text-white">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                Datastruma • Configurable operations workspace
              </div>

              <h1 className="max-w-3xl text-4xl font-bold leading-tight lg:text-6xl">
                {scenario.heroTitle}
              </h1>

              <p className="mt-5 max-w-2xl text-base text-blue-100 lg:text-lg">
                {scenario.heroText}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveTab("quote")}
                  className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#1d2c6f]"
                >
                  Open workspace
                </button>
                <button
                  onClick={() => setActiveTab("scenario")}
                  className="rounded-2xl border border-white/25 px-5 py-3 text-sm font-medium text-white"
                >
                  Customize scenario
                </button>
              </div>

              <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-blue-100">
                AI assistant:{" "}
                <span className="font-semibold text-white">
                  Gemini via backend proxy with Rock of Ages memory
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {liveStats.map((stat) => (
                <div key={stat.label} className="rounded-3xl bg-white/10 p-6 backdrop-blur-sm">
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <div className="mt-2 text-sm text-blue-100">{stat.label}</div>
                </div>
              ))}
              <div className="rounded-3xl bg-white/10 p-6 backdrop-blur-sm sm:col-span-2">
                <div className="text-sm text-blue-100">Last sync</div>
                <div className="mt-2 text-2xl font-bold">{liveSyncTime}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          <aside className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="mb-3 text-sm font-semibold text-slate-500">Workspace</div>

            <div className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                    activeTab === tab.key
                      ? "bg-[#2244a5] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <div className="font-semibold">Business outcome</div>
              <p className="mt-2 leading-6">{scenario.outcome}</p>
            </div>
          </aside>

          <main className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:p-7">
            {activeTab === "quote" && (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Shipping Calculator</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Select a saved customer or add a new customer, then submit to generate a live estimate.
                    </p>
                  </div>
                  <button
                    onClick={calculateEstimate}
                    className="rounded-2xl bg-[#2244a5] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Generate estimate
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-4 rounded-3xl bg-slate-50 p-5">
                    <Field label="Saved Customers">
                      <div className="flex gap-2">
                        <select
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(Number(e.target.value))}
                          className={inputClass}
                        >
                          {customers.map((customer) => (
                            <option key={customer.id} value={customer.id}>
                              {customer.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => setShowNewCustomer((prev) => !prev)}
                          className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white"
                        >
                          {showNewCustomer ? "Close" : "New"}
                        </button>
                      </div>
                    </Field>

                    {showNewCustomer && (
                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="grid gap-3">
                          <Field label="New Customer Name">
                            <input
                              value={newCustomerName}
                              onChange={(e) => setNewCustomerName(e.target.value)}
                              className={inputClass}
                            />
                          </Field>
                          <Field label="New Customer Email">
                            <input
                              value={newCustomerEmail}
                              onChange={(e) => setNewCustomerEmail(e.target.value)}
                              className={inputClass}
                            />
                          </Field>
                          <button
                            onClick={saveNewCustomer}
                            className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
                          >
                            Save customer
                          </button>
                        </div>
                      </div>
                    )}

                    <Field label="Customer Email">
                      <input
                        value={invoiceEmail}
                        onChange={(e) => setInvoiceEmail(e.target.value)}
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Goods Type">
                      <input
                        value={goodsType}
                        onChange={(e) => setGoodsType(e.target.value)}
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Destination">
                      <select
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className={inputClass}
                      >
                        {Object.keys(rates).map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Weight (kg)">
                      <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <div className="rounded-3xl bg-[#182b70] p-6 text-white">
                    <div className="text-sm text-blue-200">Estimate</div>

                    <div className="mt-5 grid gap-4">
                      <ResultRow label="Rate per kg" value={`$${quoteValues.rate.toFixed(2)}`} />
                      <ResultRow label="Base shipping" value={`$${quoteValues.subtotal.toFixed(2)}`} />
                      <ResultRow label="Handling" value={`$${quoteValues.handling.toFixed(2)}`} />
                      <ResultRow label="VAT" value={`$${quoteValues.vat.toFixed(2)}`} />
                    </div>

                    <div className="mt-6 rounded-2xl bg-white/10 p-4">
                      <div className="text-sm text-blue-200">Total estimate</div>
                      <div className="mt-2 text-4xl font-bold">${quoteValues.total.toFixed(2)}</div>
                    </div>

                    <div className="mt-6 text-sm leading-6 text-blue-100">
                      {estimate
                        ? `${estimate.weight}kg to ${estimate.destination} for ${estimate.customerName}. Estimate prepared and ready for invoice generation.`
                        : "Press Generate estimate after entering the shipment details."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "invoice" && (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Invoice Generator</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Prepare the invoice from the latest estimate and process it for the customer email.
                    </p>
                  </div>
                  <button
                    onClick={sendInvoice}
                    disabled={invoiceSending}
                    className="rounded-2xl bg-[#2244a5] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {invoiceSending ? "Processing..." : "Process invoice"}
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
                  <div className="rounded-3xl border border-slate-200 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                      <div>
                        <div className="text-2xl font-bold text-[#1d2c6f]">
                          Datastruma Logistics Workspace
                        </div>
                        <div className="mt-2 text-sm text-slate-600">Operations and billing</div>
                      </div>
                      <div className="text-right text-sm text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-900">From:</span> {COMPANY_EMAIL}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">To:</span>{" "}
                          {invoiceEmail || "Enter customer email"}
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 py-5 md:grid-cols-2">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">Customer</div>
                        <div className="mt-2 text-sm text-slate-700">{selectedCustomer?.name}</div>
                        <div className="text-sm text-slate-700">{invoiceEmail}</div>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">Shipment</div>
                        <div className="mt-2 text-sm text-slate-700">Goods: {goodsType}</div>
                        <div className="text-sm text-slate-700">Destination: {destination}</div>
                        <div className="text-sm text-slate-700">Weight: {weight}kg</div>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            <th className="px-4 py-3 font-medium">Description</th>
                            <th className="px-4 py-3 font-medium">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-slate-200">
                            <td className="px-4 py-3">
                              Shipping charge ({weight}kg × ${quoteValues.rate.toFixed(2)})
                            </td>
                            <td className="px-4 py-3">${quoteValues.subtotal.toFixed(2)}</td>
                          </tr>
                          <tr className="border-t border-slate-200">
                            <td className="px-4 py-3">Handling fee</td>
                            <td className="px-4 py-3">${quoteValues.handling.toFixed(2)}</td>
                          </tr>
                          <tr className="border-t border-slate-200">
                            <td className="px-4 py-3">VAT</td>
                            <td className="px-4 py-3">${quoteValues.vat.toFixed(2)}</td>
                          </tr>
                          <tr className="border-t border-slate-200 bg-blue-50 font-semibold text-[#1d2c6f]">
                            <td className="px-4 py-3">Total</td>
                            <td className="px-4 py-3">${quoteValues.total.toFixed(2)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {invoiceStatus && (
                      <div className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
                        {invoiceStatus}
                      </div>
                    )}
                  </div>

                  <div className="rounded-3xl bg-slate-50 p-6">
                    <div className="text-sm font-semibold text-slate-700">Invoice settings</div>
                    <div className="mt-4 grid gap-4">
                      <Field label="Company Email">
                        <input value={COMPANY_EMAIL} readOnly className={`${inputClass} bg-slate-100`} />
                      </Field>
                      <Field label="Customer Email">
                        <input
                          value={invoiceEmail}
                          onChange={(e) => setInvoiceEmail(e.target.value)}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Customer Name">
                        <input
                          value={selectedCustomer?.name || ""}
                          readOnly
                          className={`${inputClass} bg-slate-100`}
                        />
                      </Field>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "tracking" && (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Shipment Tracking</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Live shipment timeline with automatic refresh status.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700">
                    Tracking ID: {trackingId} • Updated {liveSyncTime}
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
                  <div className="rounded-3xl bg-slate-50 p-6">
                    <div className="mb-5 text-lg font-semibold">Tracking timeline</div>
                    <div className="space-y-4">
                      {trackingEvents.map((item) => (
                        <div key={item.id} className="flex items-start gap-4">
                          <div
                            className={`mt-1 h-4 w-4 rounded-full ${
                              item.done ? "bg-emerald-500" : "bg-slate-300"
                            }`}
                          />
                          <div>
                            <div className="font-medium text-slate-900">{item.label}</div>
                            <div className="text-sm text-slate-500">{item.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl bg-[#182b70] p-6 text-white">
                    <div className="text-sm text-blue-200">Current delivery state</div>
                    <div className="mt-2 text-2xl font-bold">
                      {trackingEvents[5]?.done ? "Out for delivery" : "Awaiting dispatch"}
                    </div>
                    <p className="mt-4 text-sm leading-6 text-blue-100">
                      This view is designed for customer service and operations teams to answer status questions quickly.
                    </p>
                    <div className="mt-6 rounded-2xl bg-white/10 p-4 text-sm leading-6 text-blue-100">
                      Automatic refresh is active. For production, connect this to shipment scan events, carrier APIs, or warehouse updates.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "missing" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold">Missing Goods</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Create issue records and keep the case board updated in real time.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <div className="grid gap-4">
                      <Field label="Customer">
                        <input
                          value={issueCustomer}
                          onChange={(e) => setIssueCustomer(e.target.value)}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Shipment ID">
                        <input
                          value={issueShipmentId}
                          onChange={(e) => setIssueShipmentId(e.target.value)}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Last Seen Location">
                        <input
                          value={issueLocation}
                          onChange={(e) => setIssueLocation(e.target.value)}
                          className={inputClass}
                        />
                      </Field>
                      <Field label="Issue Details">
                        <textarea
                          value={issueText}
                          onChange={(e) => setIssueText(e.target.value)}
                          className={`${inputClass} min-h-[110px]`}
                        />
                      </Field>
                      <button
                        onClick={createMissingGoodsCase}
                        className="rounded-2xl bg-[#2244a5] px-4 py-3 text-sm font-semibold text-white"
                      >
                        Create case
                      </button>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-slate-200 p-5">
                    <div className="mb-4 text-lg font-semibold">Active case board</div>
                    <div className="space-y-4">
                      {issues.map((item) => (
                        <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="font-semibold text-slate-900">
                                {item.id} • {item.customer}
                              </div>
                              <div className="mt-1 text-sm text-slate-600">{item.issue}</div>
                              <div className="mt-2 text-sm text-slate-500">
                                Shipment: {item.shipmentId} • Last seen: {item.lastSeen}
                              </div>
                            </div>
                            <div className="min-w-[180px]">
                              <select
                                value={item.status}
                                onChange={(e) => updateIssueStatus(item.id, e.target.value)}
                                className={inputClass}
                              >
                                <option>Investigating</option>
                                <option>Warehouse Review</option>
                                <option>Customer Updated</option>
                                <option>Resolved</option>
                              </select>
                              <div className="mt-2 text-xs text-slate-500">Updated {item.updatedAt}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "documents" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold">Document Upload</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Upload receipts, invoices, Excel files, Word documents, PDFs, CSVs, or text files. The AI assistant can use processed documents when answering questions.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                  <div className="rounded-3xl bg-slate-50 p-6">
                    <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:bg-slate-50">
                      <div className="text-lg font-semibold text-slate-900">
                        Upload business document
                      </div>
                      <div className="mt-2 text-sm text-slate-600">
                        PDF, Word, Excel, CSV, TXT
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx,.xlsx,.xls,.csv,.txt"
                        onChange={handleDocumentUpload}
                      />
                      <div className="mt-5 rounded-2xl bg-[#2244a5] px-5 py-3 text-sm font-semibold text-white">
                        {uploadingFile ? "Processing..." : "Choose file"}
                      </div>
                    </label>

                    {uploadStatus && (
                      <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
                        {uploadStatus}
                      </div>
                    )}
                  </div>

                  <div className="rounded-3xl border border-slate-200 p-6">
                    <div className="text-lg font-semibold text-slate-900">Processed Documents</div>

                    <div className="mt-4 space-y-3">
                      {uploadedFiles.length === 0 ? (
                        <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                          No documents uploaded yet.
                        </div>
                      ) : (
                        uploadedFiles.map((file, index) => (
                          <div key={index} className="rounded-2xl border border-slate-200 p-4">
                            <div className="font-semibold text-slate-900">{file.filename}</div>
                            <div className="mt-1 text-xs text-slate-500">
                              {file.charactersProcessed} characters processed
                            </div>
                            <p className="mt-3 text-sm leading-6 text-slate-600">{file.preview}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-3xl bg-[#182b70] p-6 text-white">
                  <div className="text-lg font-semibold">How to use it</div>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    After uploading a receipt, invoice, Excel file, or PDF, go to the AI Assistant and ask questions like:
                    “Summarize the uploaded invoice,” “What amount is on the receipt?”, “Create a customer update from this document,” or “Find missing shipment details.”
                  </p>
                </div>
              </div>
            )}

            {activeTab === "chat" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold">AI Assistant</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Ask about Rock of Ages, charges, invoices, tracking, uploaded documents, or missing goods.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
                  <div className="rounded-3xl border border-slate-200">
                    <div className="h-[430px] space-y-3 overflow-y-auto p-5">
                      {chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                              msg.role === "user"
                                ? "bg-[#2244a5] text-white"
                                : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      ))}

                      {chatLoading && (
                        <div className="flex justify-start">
                          <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                            Thinking...
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-slate-200 p-4">
                      <div className="flex gap-3">
                        <input
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                          placeholder="Ask about charges, invoices, tracking, Rock of Ages, or uploaded documents"
                          className={`${inputClass} flex-1`}
                        />
                        <button
                          onClick={() => sendChatMessage()}
                          className="rounded-2xl bg-[#2244a5] px-5 py-3 text-sm font-semibold text-white"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-slate-50 p-4">
                    <div className="text-sm font-semibold text-slate-700">Quick actions</div>
                    <div className="mt-3 space-y-2">
                      {[
                        "What does Rock of Ages Group do?",
                        "Calculate 10kg to Dubai",
                        "Prepare invoice summary",
                        "Where is shipment ROA-DXB-20481?",
                        "Summarize the uploaded document",
                      ].map((reply) => (
                        <button
                          key={reply}
                          onClick={() => sendChatMessage(reply)}
                          className="w-full rounded-2xl bg-white px-4 py-3 text-left text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 rounded-2xl bg-white p-4 text-xs leading-6 text-slate-600 ring-1 ring-slate-200">
                      AI memory includes Rock of Ages website context, workspace activity, and uploaded documents processed during this session.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "scenario" && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold">Scenario Builder</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Enter the business context and adjust this workspace for another client or use case.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <div className="grid gap-4">
                      <Field label="Business Name">
                        <input
                          value={scenario.businessName}
                          onChange={(e) =>
                            setScenario((prev) => ({ ...prev, businessName: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Industry">
                        <input
                          value={scenario.industry}
                          onChange={(e) =>
                            setScenario((prev) => ({ ...prev, industry: e.target.value }))
                          }
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Problem Statement">
                        <textarea
                          value={scenario.problem}
                          onChange={(e) =>
                            setScenario((prev) => ({ ...prev, problem: e.target.value }))
                          }
                          className={`${inputClass} min-h-[110px]`}
                        />
                      </Field>

                      <Field label="Outcome">
                        <textarea
                          value={scenario.outcome}
                          onChange={(e) =>
                            setScenario((prev) => ({ ...prev, outcome: e.target.value }))
                          }
                          className={`${inputClass} min-h-[100px]`}
                        />
                      </Field>

                      <button
                        onClick={applyScenario}
                        className="rounded-2xl bg-[#2244a5] px-4 py-3 text-sm font-semibold text-white"
                      >
                        Apply scenario
                      </button>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-slate-200 p-6">
                    <div className="text-sm font-semibold text-slate-500">Live scenario output</div>
                    <div className="mt-4 rounded-2xl bg-[#182b70] p-5 text-white">
                      <div className="text-2xl font-bold">{scenario.businessName}</div>
                      <div className="mt-2 text-sm text-blue-100">{scenario.industry}</div>

                      <div className="mt-5">
                        <div className="text-sm font-semibold text-blue-200">Problem</div>
                        <p className="mt-2 text-sm leading-6 text-blue-100">{scenario.problem}</p>
                      </div>

                      <div className="mt-5">
                        <div className="text-sm font-semibold text-blue-200">Expected outcome</div>
                        <p className="mt-2 text-sm leading-6 text-blue-100">{scenario.outcome}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}

function localAssistantFallback(message, context) {
  const lower = message.toLowerCase();
  const { destination, weight, quoteValues, trackingId, customerName } = context;

  if (lower.includes("rock of ages")) {
    return "Rock of Ages Group operates across logistics, gadgets, and renewable energy. Its logistics arm supports air and sea freight, personal shopping, customs handling, and customer shipment support.";
  }

  if (lower.includes("calculate") || lower.includes("kg") || lower.includes("charge")) {
    return `For ${weight}kg going to ${destination}, the rate is $${quoteValues.rate.toFixed(
      2
    )} per kg. Base shipping is $${quoteValues.subtotal.toFixed(
      2
    )}. Handling is $${quoteValues.handling.toFixed(2)}. VAT is $${quoteValues.vat.toFixed(
      2
    )}. Total is $${quoteValues.total.toFixed(2)}.`;
  }

  if (lower.includes("invoice")) {
    return `Invoice summary ready for ${customerName}. Total amount is $${quoteValues.total.toFixed(
      2
    )}. Customer email on file is ${context.customerEmail}.`;
  }

  if (
    lower.includes("tracking") ||
    lower.includes(trackingId.toLowerCase()) ||
    lower.includes("where is")
  ) {
    return `Shipment ${trackingId} is active. Latest status shows arrival completed and dispatch progressing.`;
  }

  if (lower.includes("missing")) {
    return "A missing-goods case can be created from the Missing Goods tab with shipment ID, customer name, and last known location.";
  }

  if (
    lower.includes("document") ||
    lower.includes("receipt") ||
    lower.includes("pdf") ||
    lower.includes("excel")
  ) {
    return "Upload the document in the Document Upload tab first. Once processed, the AI assistant can answer questions about it during this session.";
  }

  return "I can help with shipping charges, invoice summaries, shipment updates, Rock of Ages questions, uploaded documents, and missing-goods workflows.";
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-2 text-sm font-medium text-slate-700">{label}</div>
      {children}
    </label>
  );
}

function ResultRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
      <span className="text-sm text-blue-100">{label}</span>
      <span className="text-lg font-semibold text-white">{value}</span>
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2244a5]";