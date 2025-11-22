// src/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";
import TreatmentFlow from "./checkin/TreatmentFlow";

// ====== STATIC OTC CATALOG ======
const OTC_CATEGORIES = [
  { id: "all", label: "All conditions" },
  { id: "pain", label: "Pain & fever" },
  { id: "cold", label: "Cold, flu & cough" },
  { id: "allergy", label: "Allergy" },
  { id: "stomach", label: "Stomach & digestion" },
  { id: "skin", label: "Skin & topical" },
  { id: "supplements", label: "Vitamins & wellness" },
];

const OTC_MEDICATIONS = [
  {
    id: "acetaminophen-regular",
    name: "Acetaminophen",
    brandHint: "Tylenol®-style",
    strength: "325 mg",
    form: "Tablets",
    category: "pain",
    tags: ["headache", "fever", "muscle pain"],
    commonUse: "Mild to moderate pain and fever relief.",
    caution: "Follow maximum daily dose. Avoid combining with other acetaminophen products.",
    badges: ["Gentle on stomach", "Popular choice"],
  },
  {
    id: "ibuprofen-200",
    name: "Ibuprofen",
    brandHint: "Advil® / Motrin®-style",
    strength: "200 mg",
    form: "Tablets / caplets",
    category: "pain",
    tags: ["inflammation", "joint pain", "cramps"],
    commonUse: "Pain with inflammation, such as joint and muscle pain.",
    caution: "Take with food. Ask your doctor if you have kidney, heart, or stomach issues.",
    badges: ["Anti-inflammatory"],
  },
  {
    id: "naproxen-220",
    name: "Naproxen",
    brandHint: "Aleve®-style",
    strength: "220 mg",
    form: "Caplets",
    category: "pain",
    tags: ["long-lasting", "arthritis"],
    commonUse: "Longer-acting relief for joint and muscle pain.",
    caution: "Take with food. Check with your provider if you’re on blood thinners.",
    badges: ["Long-acting"],
  },
  {
    id: "loratadine-10",
    name: "Loratadine",
    brandHint: "Claritin®-style",
    strength: "10 mg",
    form: "Tablets",
    category: "allergy",
    tags: ["seasonal allergies", "itchy eyes", "sneezing"],
    commonUse: "Daytime allergy relief without drowsiness for many people.",
    caution: "Ask your provider before use if pregnant or breastfeeding.",
    badges: ["Non-drowsy", "Once daily"],
  },
  {
    id: "cetirizine-10",
    name: "Cetirizine",
    brandHint: "Reactine®-style",
    strength: "10 mg",
    form: "Tablets",
    category: "allergy",
    tags: ["allergies", "hives"],
    commonUse: "Allergy and hives relief, may cause some drowsiness.",
    caution: "Use caution with driving until you know how it affects you.",
    badges: ["Potent relief"],
  },
  {
    id: "dextromethorphan",
    name: "Dextromethorphan",
    brandHint: "DM cough syrup-style",
    strength: "Varies (10–20 mg per dose)",
    form: "Syrup / liquid gels",
    category: "cold",
    tags: ["dry cough", "night-time"],
    commonUse: "Short-term relief of dry, hacking cough.",
    caution: "Do not combine with certain antidepressants (MAOIs / SSRIs). Ask your pharmacist.",
    badges: ["Dry cough"],
  },
  {
    id: "glycerin-saline-nasal",
    name: "Saline Nasal Spray",
    brandHint: "Generic",
    strength: "Isotonic saline",
    form: "Nasal spray",
    category: "cold",
    tags: ["congestion", "dry nose"],
    commonUse: "Moisturizes dry nasal passages and gently helps with congestion.",
    caution: "Usually safe for most people. Check if you’ve had recent nasal surgery.",
    badges: ["Drug-free"],
  },
  {
    id: "omeprazole-20",
    name: "Omeprazole",
    brandHint: "Prilosec®-style",
    strength: "20 mg",
    form: "Delayed-release capsules",
    category: "stomach",
    tags: ["heartburn", "acid reflux"],
    commonUse: "Short-term treatment of frequent heartburn.",
    caution: "Not for immediate relief. Discuss long-term use with your provider.",
    badges: ["Once daily"],
  },
  {
    id: "antacid-chewable",
    name: "Antacid Chewables",
    brandHint: "Tums®-style",
    strength: "500–750 mg",
    form: "Chewable tablets",
    category: "stomach",
    tags: ["heartburn", "indigestion"],
    commonUse: "Fast-acting relief of heartburn and acid indigestion.",
    caution: "Contains calcium; ask about use if you have kidney disease.",
    badges: ["Fast relief"],
  },
  {
    id: "polyethylene-glycol",
    name: "Polyethylene Glycol 3350",
    brandHint: "RestoraLAX®-style",
    strength: "17 g per dose",
    form: "Powder",
    category: "stomach",
    tags: ["constipation"],
    commonUse: "Short-term relief of occasional constipation.",
    caution: "Use as directed; ask pharmacist if symptoms last more than a week.",
    badges: ["Gentle laxative"],
  },
  {
    id: "hydrocortisone-1",
    name: "Hydrocortisone 1% Cream",
    brandHint: "Generic steroid cream",
    strength: "1%",
    form: "Topical cream",
    category: "skin",
    tags: ["rash", "itching", "eczema"],
    commonUse: "Helps reduce itching and redness from minor skin irritations.",
    caution: "Avoid face/groin unless directed. Do not use on broken skin.",
    badges: ["Topical steroid"],
  },
  {
    id: "clotrimazole-cream",
    name: "Clotrimazole Cream",
    brandHint: "Canesten®-style",
    strength: "1%",
    form: "Topical cream",
    category: "skin",
    tags: ["athlete’s foot", "fungal infection"],
    commonUse: "Treats certain fungal skin infections like athlete’s foot.",
    caution: "Use for the full course even if symptoms improve.",
    badges: ["Antifungal"],
  },
  {
    id: "vitamin-d-1000",
    name: "Vitamin D",
    brandHint: "Generic",
    strength: "1,000 IU",
    form: "Tablets / softgels",
    category: "supplements",
    tags: ["bone health"],
    commonUse: "Supports bone health and vitamin D levels.",
    caution: "High doses should be supervised by a provider.",
    badges: ["Daily supplement"],
  },
  {
    id: "multivitamin-adult",
    name: "Adult Multivitamin",
    brandHint: "Centrum®-style",
    strength: "Once daily",
    form: "Tablets",
    category: "supplements",
    tags: ["general health"],
    commonUse: "Broad nutritional support for adults.",
    caution: "Not a replacement for a balanced diet.",
    badges: ["Once daily"],
  },
];

export const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [showCheckin, setShowCheckin] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("today"); // 'today' | 'browse'
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  // browse tab state
  const [selectedCondition, setSelectedCondition] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [otcCart, setOtcCart] = useState([]);

  const navigate = useNavigate();

  // ====== LOAD REAL PRESCRIPTIONS & HISTORY FROM BACKEND ======
  useEffect(() => {
    const token = localStorage.getItem("medyou_token");
    if (!token) {
      setError("You need to log in to view your dashboard.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [rxRes, hxRes] = await Promise.all([
          fetch("http://localhost:4000/api/me/prescriptions", { headers }),
          fetch("http://localhost:4000/api/me/history", { headers }),
        ]);

        if (!rxRes.ok || !hxRes.ok) {
          throw new Error("Could not load records from MedYou API.");
        }

        const rxData = await rxRes.json();
        const hxData = await hxRes.json();

        setPrescriptions(rxData.prescriptions || []);
        setHistory(hxData.history || []);
        setError("");
      } catch (err) {
        console.error(err);
        setError("Something went wrong while loading your records.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ====== ACCOUNT INFO FROM LOCALSTORAGE ======
  const storedAccount = (() => {
    try {
      const raw = localStorage.getItem("medyou_account");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const firstName =
    storedAccount?.patient?.firstName ||
    (storedAccount?.email ? storedAccount.email.split("@")[0] : "there");

  const closestPharmacy = storedAccount?.closestPharmacy || "your pharmacy";

  const avatarInitials = (() => {
    if (storedAccount?.patient?.firstName && storedAccount?.patient?.lastName) {
      return (
        storedAccount.patient.firstName[0] +
        storedAccount.patient.lastName[0]
      ).toUpperCase();
    }
    if (storedAccount?.email) {
      return storedAccount.email.substring(0, 2).toUpperCase();
    }
    return "MY";
  })();

  // ====== SUMMARY METRICS BASED ON REAL PRESCRIPTIONS ======
  const summary = (() => {
    let dosesToday = 0;
    let lowStock = 0;

    prescriptions.forEach((rx) => {
      // Try to infer "doses per day" from common field names; default = 1
      const dosesPerDay =
        (typeof rx.dailyDoses === "number" && rx.dailyDoses) ||
        (typeof rx.dosesPerDay === "number" && rx.dosesPerDay) ||
        (typeof rx.timesPerDay === "number" && rx.timesPerDay) ||
        1;

      dosesToday += dosesPerDay;

      // Try a few field names that might store remaining pills / inventory
      const remaining =
        typeof rx.remainingPills === "number"
          ? rx.remainingPills
          : typeof rx.pillsRemaining === "number"
          ? rx.pillsRemaining
          : typeof rx.pillsLeft === "number"
          ? rx.pillsLeft
          : typeof rx.inventory === "number"
          ? rx.inventory
          : typeof rx.quantityRemaining === "number"
          ? rx.quantityRemaining
          : null;

      if (typeof remaining === "number" && remaining <= 5) {
        lowStock += 1;
      }
    });

    // Discussion list is purely front-end and can still use localStorage
    let discussionItems = 0;
    try {
      const list = JSON.parse(
        localStorage.getItem("medyou_discussion_list") || "[]"
      );
      discussionItems = Array.isArray(list) ? list.length : 0;
    } catch {
      discussionItems = 0;
    }

    return { dosesToday, lowStock, discussionItems };
  })();

  // ====== HANDLERS ======
  const handleLogout = () => {
    localStorage.removeItem("medyou_token");
    localStorage.removeItem("medyou_account");
    localStorage.removeItem("medyou_account_email");
    navigate("/login");
  };

  const toggleAccountMenu = () => {
    setAccountMenuOpen((prev) => !prev);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  // ====== BROWSE TAB HELPERS ======
  const filteredMedications = OTC_MEDICATIONS.filter((med) => {
    const inCategory =
      selectedCondition === "all" || med.category === selectedCondition;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inCategory;
    const haystack = [
      med.name,
      med.brandHint,
      med.commonUse,
      med.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return inCategory && haystack.includes(q);
  });

  const addToCart = (med) => {
    setOtcCart((prev) => {
      if (prev.some((item) => item.id === med.id)) {
        showToast("Already in your request list.");
        return prev;
      }
      const next = [...prev, med];
      showToast("Added to request cart.");
      return next;
    });
  };

  const removeFromCart = (id) => {
    setOtcCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSendRequest = () => {
    if (otcCart.length === 0) {
      showToast("Add at least one medication before sending.");
      return;
    }
    // In a real build, this would POST to your API.
    showToast(
      `Request to ${closestPharmacy} drafted with ${otcCart.length} item(s).`
    );
    setOtcCart([]);
  };

  const handleSaveForDiscussion = (med) => {
    try {
      const raw = localStorage.getItem("medyou_discussion_list") || "[]";
      const list = JSON.parse(raw);
      const safeList = Array.isArray(list) ? list : [];
      const key = `otc-${med.id}`;

      if (safeList.some((item) => item.key === key)) {
        showToast("Already saved to your discussion list.");
        return;
      }

      const next = [
        ...safeList,
        {
          key,
          type: "otc-medication",
          label: med.name,
          note: med.commonUse,
          addedAt: new Date().toISOString(),
        },
      ];

      localStorage.setItem("medyou_discussion_list", JSON.stringify(next));
      showToast("Saved to discussion list for your pharmacist visit.");
    } catch (e) {
      console.error(e);
      showToast("Could not save right now. Please try again.");
    }
  };

  return (
    <div className="dashboard-root">
      {/* ====== HEADER ====== */}
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <div className="dashboard-logo-pill" aria-hidden="true">
            💊
          </div>
          <div className="dashboard-logo-text">
            Med<span>You</span>
          </div>
        </div>

        <div className="dashboard-user-menu">
          <button
            type="button"
            className="user-profile-btn"
            onClick={toggleAccountMenu}
            aria-haspopup="true"
            aria-expanded={accountMenuOpen ? "true" : "false"}
          >
            <span className="user-profile-name">
              {storedAccount?.patient?.firstName
                ? `Hi, ${storedAccount.patient.firstName}`
                : storedAccount?.email || "Demo user"}
            </span>
            <div className="user-avatar" aria-hidden="true">
              {avatarInitials}
            </div>
            <span className="dropdown-arrow">▾</span>
          </button>

          {accountMenuOpen && (
            <div className="account-dropdown" role="menu">
              <button
                className="menu-item"
                type="button"
                onClick={() => showToast("Account settings coming soon")}
              >
                My account
              </button>
              <button
                className="menu-item"
                type="button"
                onClick={() =>
                  showToast("Profile customization coming soon")
                }
              >
                Profile &amp; settings
              </button>
              <div className="menu-divider" />
              <button
                className="menu-item text-red"
                type="button"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ====== TABS ====== */}
      <nav className="app-tabs" role="tablist">
        <button
          className={`tab-btn ${activeTab === "today" ? "active" : ""}`}
          role="tab"
          aria-selected={activeTab === "today"}
          onClick={() => handleTabChange("today")}
        >
          Today
        </button>
        <button
          className={`tab-btn ${activeTab === "browse" ? "active" : ""}`}
          role="tab"
          aria-selected={activeTab === "browse"}
          onClick={() => handleTabChange("browse")}
        >
          Browse medications
        </button>
      </nav>

      <main className="dashboard-main">
        {/* ====== TODAY TAB (USES REAL PRESCRIPTIONS) ====== */}
        {activeTab === "today" && (
          <>
            <section className="today-summary">
              <div className="summary-card">
                <div className="summary-icon-wrapper bg-blue">
                  <span className="summary-icon">📊</span>
                </div>
                <div className="summary-text">
                  <span className="summary-label">Doses today</span>
                  <span className="summary-value">
                    {prescriptions.length === 0 && !loading
                      ? "--"
                      : summary.dosesToday || "--"}
                  </span>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon-wrapper bg-orange">
                  <span className="summary-icon">⚠️</span>
                </div>
                <div className="summary-text">
                  <span className="summary-label">Low on pills</span>
                  <span className="summary-value">{summary.lowStock}</span>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon-wrapper bg-teal">
                  <span className="summary-icon">💬</span>
                </div>
                <div className="summary-text">
                  <span className="summary-label">Discussion items</span>
                  <span className="summary-value">
                    {summary.discussionItems}
                  </span>
                </div>
              </div>
            </section>

            {/* HERO */}
            <section className="dashboard-hero">
              <div className="dashboard-hero-text">
                <p className="dashboard-eyebrow">Welcome back</p>
                <h1 className="dashboard-hero-title">Hi {firstName},</h1>
                <p className="dashboard-hero-sub">
                  Your medications and medical history are securely linked to{" "}
                  <strong>{closestPharmacy}</strong>.
                </p>
                <p className="dashboard-hero-sub">
                  Review what’s on file and start a guided check-in with one
                  tap.
                </p>

                <div className="dashboard-hero-actions">
                  <button
                    className="dashboard-primary-cta"
                    type="button"
                    onClick={() => setShowCheckin(true)}
                  >
                    Start medication check-in
                  </button>
                </div>
              </div>

              <div className="dashboard-hero-metrics">
                <div className="metric-card">
                  <div className="metric-label">Prescriptions on file</div>
                  <div className="metric-value">{prescriptions.length}</div>
                </div>
                <div className="metric-card">
                  <div className="metric-label">History items linked</div>
                  <div className="metric-value">{history.length}</div>
                </div>
              </div>
            </section>

            {/* GRID: PRESCRIPTIONS + HISTORY */}
            <section className="dashboard-grid">
              {/* PRESCRIPTIONS */}
              <div className="dashboard-card">
                <div className="dashboard-card-header">
                  <h2>My medications</h2>
                  <span className="pill pill-green">
                    {prescriptions.length} on file
                  </span>
                </div>

                {loading && <p className="muted">Loading prescriptions…</p>}

                {!loading && prescriptions.length === 0 && !error && (
                  <p className="muted">
                    No prescriptions found for this profile yet.
                  </p>
                )}

                {!loading && prescriptions.length > 0 && (
                  <ul className="list">
                    {prescriptions.map((rx) => (
                      <li key={rx.id} className="list-item">
                        <div className="list-title">
                          {rx.drug}{" "}
                          {rx.strength && (
                            <span className="list-strength">
                              {rx.strength}
                            </span>
                          )}
                        </div>
                        {rx.directions && (
                          <div className="list-sub">
                            Sig: {rx.directions}
                          </div>
                        )}
                        <div className="list-meta">
                          {rx.prescriber && (
                            <span>Prescriber: {rx.prescriber}</span>
                          )}
                          {rx.pharmacy?.name && (
                            <span className="list-meta-pill">
                              {rx.pharmacy.name}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* HISTORY */}
              <div className="dashboard-card">
                <div className="dashboard-card-header">
                  <h2>Medical history</h2>
                  <span className="pill pill-blue">
                    {history.length} items linked
                  </span>
                </div>

                {loading && <p className="muted">Loading history…</p>}

                {!loading && history.length === 0 && !error && (
                  <p className="muted">
                    No medical history is linked to this profile yet.
                  </p>
                )}

                {!loading && history.length > 0 && (
                  <ul className="list">
                    {history.map((item) => (
                      <li key={item.id} className="list-item">
                        <div className="list-title">
                          {item.type && (
                            <span className="list-tag">
                              {item.type.charAt(0).toUpperCase() +
                                item.type.slice(1)}
                            </span>
                          )}
                          {item.description}
                        </div>
                        <div className="list-meta">
                          {item.source && (
                            <span>Source: {item.source}</span>
                          )}
                          {item.recordedAt && (
                            <span>
                              Recorded:{" "}
                              {new Date(
                                item.recordedAt
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* ERRORS */}
            {error && (
              <section className="dashboard-error">
                <p>{error}</p>
                {!localStorage.getItem("medyou_token") && (
                  <p>
                    <Link to="/login">Log in</Link> to view your MedYou
                    records.
                  </p>
                )}
              </section>
            )}
          </>
        )}

        {/* ====== BROWSE TAB: FULL OTC CATALOG + CART ====== */}
        {activeTab === "browse" && (
          <section className="browse-layout">
            {/* LEFT: CONDITIONS / FILTERS */}
            <div className="dashboard-card browse-filters">
              <div className="dashboard-card-header">
                <h2>Browse medications</h2>
                <span className="pill pill-blue">Over-the-counter</span>
              </div>
              <p className="browse-subtitle">
                Explore common OTC options. You can{" "}
                <span className="highlight-pill">add to cart</span> to draft a
                request to <strong>{closestPharmacy}</strong> or{" "}
                <span className="highlight-pill">save to discuss</span> with
                your pharmacist.
              </p>

              <div className="browse-filter-title">Filter by concern</div>
              <div className="browse-filter-pills">
                {OTC_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`filter-pill ${
                      selectedCondition === cat.id ? "filter-pill-active" : ""
                    }`}
                    onClick={() => setSelectedCondition(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="browse-disclaimer">
                <div className="disclaimer-dot" />
                <div>
                  This catalog is for information only and does not replace
                  medical advice. Always confirm with your pharmacist or
                  prescriber.
                </div>
              </div>
            </div>

            {/* MIDDLE: MEDICATION GRID */}
            <div className="dashboard-card browse-results">
              <div className="browse-search-row">
                <div className="browse-search-wrapper">
                  <span className="browse-search-icon" aria-hidden="true">
                    🔍
                  </span>
                  <input
                    type="text"
                    className="browse-search-input"
                    placeholder="Search by name, brand, or symptom..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <span className="browse-count">
                  {filteredMedications.length} match
                  {filteredMedications.length === 1 ? "" : "es"}
                </span>
              </div>

              {filteredMedications.length === 0 && (
                <p className="muted">
                  No matches yet. Try a different condition or keyword.
                </p>
              )}

              {filteredMedications.length > 0 && (
                <div className="med-grid">
                  {filteredMedications.map((med) => (
                    <article key={med.id} className="med-card">
                      <header className="med-card-header">
                        <div>
                          <div className="med-name-row">
                            <h3 className="med-name">{med.name}</h3>
                            <span className="badge-soft">OTC</span>
                          </div>
                          {med.brandHint && (
                            <p className="med-brand-hint">
                              Similar to: {med.brandHint}
                            </p>
                          )}
                        </div>
                        <div className="med-strength-block">
                          <div className="med-strength">{med.strength}</div>
                          <div className="med-form">{med.form}</div>
                        </div>
                      </header>

                      <div className="med-chip-row">
                        {med.badges?.map((b) => (
                          <span key={b} className="med-chip">
                            {b}
                          </span>
                        ))}
                        {med.caution && (
                          <span className="med-chip med-chip-warning">
                            Use as directed
                          </span>
                        )}
                      </div>

                      <div className="med-card-body">
                        <p className="med-common-use">{med.commonUse}</p>
                        {med.caution && (
                          <p className="med-caution">
                            <strong>Caution:</strong> {med.caution}
                          </p>
                        )}
                        {med.tags?.length > 0 && (
                          <p className="med-tags">
                            Common uses:{" "}
                            {med.tags.map((tag, idx) => (
                              <span key={tag} className="med-tag-pill">
                                {tag}
                              </span>
                            ))}
                          </p>
                        )}
                      </div>

                      <div className="med-actions">
                        <button
                          type="button"
                          className="btn-primary med-action-btn"
                          onClick={() => addToCart(med)}
                        >
                          Add to request cart
                        </button>
                        <button
                          type="button"
                          className="btn-ghost med-action-btn"
                          onClick={() => handleSaveForDiscussion(med)}
                        >
                          Save to discuss with pharmacist
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: REQUEST CART */}
            <aside className="dashboard-card cart-panel">
              <div className="cart-header">
                <div>
                  <h2>Request cart</h2>
                  <p className="cart-subtitle">
                    Review OTC items before you send a request to{" "}
                    <strong>{closestPharmacy}</strong>.
                  </p>
                </div>
                <span className="badge-soft">
                  {otcCart.length} item{otcCart.length === 1 ? "" : "s"}
                </span>
              </div>

              {otcCart.length === 0 && (
                <div className="cart-empty">
                  <div className="cart-empty-icon" aria-hidden="true">
                    🧺
                  </div>
                  <p className="cart-empty-title">Your cart is empty.</p>
                  <p className="cart-empty-text">
                    Browse the catalog and add medications you’d like to ask
                    your pharmacist about.
                  </p>
                </div>
              )}

              {otcCart.length > 0 && (
                <>
                  <ul className="cart-list">
                    {otcCart.map((item) => (
                      <li key={item.id} className="cart-item">
                        <div className="cart-item-main">
                          <div className="cart-item-name">{item.name}</div>
                          <div className="cart-item-sub">
                            {item.strength} • {item.form}
                          </div>
                          {item.commonUse && (
                            <div className="cart-item-use">
                              {item.commonUse}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="cart-footer">
                    <div className="cart-summary-note">
                      <div className="cart-summary-label">
                        Draft request only
                      </div>
                      <p>
                        This won’t automatically place an order. Your
                        pharmacist will review and confirm what’s appropriate
                        for you.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn-primary cart-send-btn"
                      onClick={handleSendRequest}
                    >
                      Send request preview to pharmacy
                    </button>
                  </div>
                </>
              )}
            </aside>
          </section>
        )}
      </main>

      {/* ====== MEDICATION CHECK-IN OVERLAY ====== */}
      {showCheckin && (
        <div className="checkin-overlay">
          <div className="checkin-modal">
            <TreatmentFlow onClose={() => setShowCheckin(false)} />
          </div>
        </div>
      )}

      {/* ====== TOAST ====== */}
      <div
        className={`toast ${toastVisible ? "show" : ""}`}
        role="alert"
        aria-live="polite"
      >
        {toastMessage}
      </div>
    </div>
  );
};
