import { Package, ShoppingBag, Users, ArrowLeftRight, LayoutDashboard } from "lucide-react";
import { Reveal, Section } from "./LandingUI";

const WEEKLY_BARS = [
  { day: "M", height: 42 },
  { day: "T", height: 58 },
  { day: "W", height: 50 },
  { day: "T", height: 74 },
  { day: "F", height: 68 },
  { day: "S", height: 92, peak: true },
  { day: "S", height: 84, peak: true },
];

const STOCK_ITEMS = [
  { name: "Terracotta Tote", count: "24 in stock", pct: 82, low: false },
  { name: "Clay Vase", count: "14 in stock", pct: 54, low: false },
  { name: "Linen Dress", count: "3 left", pct: 18, low: true },
];

const ORDER_CHIPS = [
  { id: "#1048", label: "Pending", key: "pending" },
  { id: "#1047", label: "Shipped", key: "shipped" },
  { id: "#1046", label: "Delivered", key: "delivered" },
];

const BUYER_AVATARS = ["AK", "MR", "RP", "SN"];

const TRANSACTION_NOTES = [
  { amount: "+$88.00", method: "UPI", note: "Gift wrap note" },
  { amount: "+$54.00", method: "Card", note: "Express courier" },
];

function BentoCard({ title, description, Icon, spanClass, children }) {
  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <article
      className={`landing-bento-card ${spanClass}`}
      onPointerMove={handlePointerMove}
    >
      <div className="landing-bento-card__glow" aria-hidden="true" />
      <div className="landing-bento-card__inner">
        <div className="landing-bento-card__head">
          <div className="landing-card__icon" style={{ marginBottom: 0 }}>
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h3 className="landing-h3" style={{ marginBottom: 0 }}>
            {title}
          </h3>
        </div>
        <p className="landing-muted landing-muted--sm landing-bento-card__desc">
          {description}
        </p>
        <div className="landing-bento-card__visual">{children}</div>
      </div>
    </article>
  );
}

/**
 * "WHAT SELLERSYNC COVERS" bento grid with mixed card sizes, code-built visuals,
 * and cursor-following accent glow via CSS variables.
 */
export default function CoversBentoSection() {
  return (
    <Section
      id="product"
      dataNav="product"
      eyebrow="WHAT SELLERSYNC COVERS"
      title="Built for the core day-to-day of running a small store"
      description="This is a focused operations dashboard for managing products, orders, customers, and revenue, with AI-assisted guidance where it adds value."
      bordered
    >
      <Reveal>
        <div className="landing-bento">
          {/* Card 1: Dashboard (wide bento feature) */}
          <BentoCard
            title="Dashboard"
            description="See sales momentum, active orders, and store health at a glance."
            Icon={LayoutDashboard}
            spanClass="landing-bento-card--span-7"
          >
            <div className="bento-viz bento-viz--dashboard">
              <div className="bento-viz__metric-row">
                <div>
                  <span className="bento-viz__micro-label">7-day sales</span>
                  <div className="bento-viz__metric-val">$4,820</div>
                </div>
                <span className="landing-mockup-revenue__delta">+18.4%</span>
              </div>
              <div className="bento-bars" aria-hidden="true">
                {WEEKLY_BARS.map((bar, idx) => (
                  <div key={`${bar.day}-${idx}`} className="bento-bars__col">
                    <div className="bento-bars__track">
                      <div
                        className={`bento-bars__fill${bar.peak ? " is-peak" : ""}`}
                        style={{ height: `${bar.height}%` }}
                      />
                    </div>
                    <span className="bento-bars__day">{bar.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </BentoCard>

          {/* Card 2: Products + stock */}
          <BentoCard
            title="Products + stock"
            description="Keep catalog items organized and spot low stock before you sell out."
            Icon={Package}
            spanClass="landing-bento-card--span-5"
          >
            <div className="bento-viz bento-viz--stock">
              {STOCK_ITEMS.map((item) => (
                <div key={item.name} className="bento-stock-row">
                  <div className="bento-stock-row__top">
                    <span className="bento-stock-row__name">{item.name}</span>
                    <span className={`bento-stock-row__count${item.low ? " is-low" : ""}`}>
                      {item.count}
                    </span>
                  </div>
                  <div className="bento-stock-bar">
                    <div
                      className={`bento-stock-bar__fill${item.low ? " is-low" : ""}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* Card 3: Orders + status tracking */}
          <BentoCard
            title="Orders + status tracking"
            description="Follow every sale from new DM checkout to packed and delivered."
            Icon={ShoppingBag}
            spanClass="landing-bento-card--span-4"
          >
            <div className="bento-viz bento-viz--orders">
              {ORDER_CHIPS.map((order) => (
                <div key={order.id} className="bento-order-chip-row">
                  <span className="bento-order-chip-row__id">{order.id}</span>
                  <span className={`landing-status-chip landing-status-chip--${order.key}`}>
                    {order.label}
                  </span>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* Card 4: Customers + repeat buyers */}
          <BentoCard
            title="Customers + repeat buyers"
            description="Spot loyal shoppers and view purchase history without switching tabs."
            Icon={Users}
            spanClass="landing-bento-card--span-4"
          >
            <div className="bento-viz bento-viz--customers">
              <div className="bento-avatars">
                <div className="bento-avatars__stack" aria-hidden="true">
                  {BUYER_AVATARS.map((initials) => (
                    <span key={initials} className="bento-avatar">
                      {initials}
                    </span>
                  ))}
                  <span className="bento-avatar bento-avatar--more">+18</span>
                </div>
                <span className="bento-repeat-pill">64% repeat</span>
              </div>
              <div className="bento-customer-foot">
                <span>Top buyer: Aanya K.</span>
                <span>5 orders</span>
              </div>
            </div>
          </BentoCard>

          {/* Card 5: Transactions + notes */}
          <BentoCard
            title="Transactions + notes"
            description="Follow payment status and keep seller context attached to every payout."
            Icon={ArrowLeftRight}
            spanClass="landing-bento-card--span-4"
          >
            <div className="bento-viz bento-viz--tx">
              {TRANSACTION_NOTES.map((tx) => (
                <div key={tx.note} className="bento-tx-row">
                  <div className="bento-tx-row__top">
                    <span className="bento-tx-row__amount">{tx.amount}</span>
                    <span className="bento-tx-row__method">{tx.method}</span>
                  </div>
                  <div className="bento-tx-row__note">{tx.note}</div>
                </div>
              ))}
            </div>
          </BentoCard>
        </div>
      </Reveal>
    </Section>
  );
}
