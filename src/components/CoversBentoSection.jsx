import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Package, ShoppingBag, Users, ArrowLeftRight, LayoutDashboard } from "lucide-react";
import { Section } from "./LandingUI";

const WEEKLY_BARS = [
  { day: "Mon", height: 38 },
  { day: "Tue", height: 52 },
  { day: "Wed", height: 31 },
  { day: "Thu", height: 44 },
  { day: "Fri", height: 61 },
  { day: "Sat", height: 47 },
  { day: "Sun", height: 88, peak: true },
];
const SALES_CHART_HEIGHT = 140;
const SALES_CHART_MAX = 88;

const STOCK_ITEMS = [
  { name: "Terracotta Tote", count: "24 in stock", pct: 82, low: false },
  { name: "Clay Vase", count: "14 in stock", pct: 54, low: false },
  { name: "Linen Dress", count: "3 left", pct: 18, low: true },
  { name: "Woven Basket", count: "31 in stock", pct: 72, low: false },
];

const ORDERS = [
  { id: "#SS-1048", amount: "$54.00", label: "Pending" },
  { id: "#SS-1047", amount: "$88.00", label: "Shipped" },
  { id: "#SS-1046", amount: "$42.00", label: "Delivered" },
];

const BUYER_AVATARS = ["AK", "MR", "RP", "SN"];

const TRANSACTION_NOTES = [
  { amount: "+$88.00", method: "UPI", note: "Gift wrap note" },
  { amount: "+$54.00", method: "Card", note: "Express courier" },
];

function BentoCard({ title, description, Icon, spanClass, variant, index, children }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.article
      className={`landing-bento-card ${spanClass} landing-bento-card--${variant}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }
      }
    >
      <div className="landing-bento-card__inner">
        <div className="landing-bento-card__head">
          <Icon className="landing-bento-card__icon" size={18} strokeWidth={1.7} aria-hidden="true" />
          <h3 className="landing-bento-card__title">{title}</h3>
        </div>
        <p className="landing-bento-card__desc">{description}</p>
        <div className="landing-bento-card__visual">{children}</div>
      </div>
    </motion.article>
  );
}

function DashboardPreview() {
  const chartRef = useRef(null);
  const [animateBars, setAnimateBars] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const chart = chartRef.current;
    if (!chart) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setAnimateBars(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });

    observer.observe(chart);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div className="bento-viz bento-viz--dashboard">
      <div className="bento-viz__metric-row">
        <div>
          <span className="bento-viz__micro-label">7-day sales</span>
          <div className="bento-viz__metric-val">$4,820</div>
        </div>
        <span className="bento-pill bento-pill--growth">+18.4%</span>
      </div>
      <div ref={chartRef} className="bento-bars" role="img" aria-label="7-day sales chart">
        {WEEKLY_BARS.map((bar) => (
          <div key={bar.day} className="bento-bars__col">
            <div className="bento-bars__track">
              <div
                className={`bento-bars__fill${bar.peak ? " is-peak" : ""}${animateBars ? " is-growing" : ""}`}
                style={{ height: `${Math.max(4, (bar.height / SALES_CHART_MAX) * SALES_CHART_HEIGHT)}px` }}
              />
            </div>
            <span className="bento-bars__day">{bar.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Feature bento grid with a large sales chart and compact operational previews.
 */
export default function CoversBentoSection() {
  return (
    <Section
      id="product"
      dataNav="product"
      title="Built for the core day-to-day of running a small store"
      titleAccent="a small store"
      description="Orders, stock and payouts for sellers who run their shop from Instagram DMs."
      bordered
      className="landing-features"
    >
      <div id="pages" className="landing-bento">
        <BentoCard
          title="Dashboard"
          description="See sales momentum, active orders, and store health at a glance."
          Icon={LayoutDashboard}
          spanClass="landing-bento-card--span-7"
          variant="dashboard"
          index={0}
        >
          <DashboardPreview />
        </BentoCard>

        <BentoCard
          title="Products + stock"
          description="Keep catalog items organized and spot low stock before you sell out."
          Icon={Package}
          spanClass="landing-bento-card--span-5"
          variant="stock"
          index={1}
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

        <BentoCard
          title="Orders + status tracking"
          description="Follow every sale from new DM checkout to packed and delivered."
          Icon={ShoppingBag}
          spanClass="landing-bento-card--span-4"
          variant="compact"
          index={2}
        >
          <div className="bento-viz bento-viz--orders">
            {ORDERS.map((order) => (
              <div key={order.id} className="bento-order-chip-row">
                <div className="bento-order-chip-row__details">
                  <span className="bento-order-chip-row__id">{order.id}</span>
                  <span className="bento-order-chip-row__amount">{order.amount}</span>
                </div>
                <span className="bento-pill">{order.label}</span>
              </div>
            ))}
          </div>
        </BentoCard>

        <BentoCard
          title="Customers + repeat buyers"
          description="Spot loyal shoppers and view purchase history without switching tabs."
          Icon={Users}
          spanClass="landing-bento-card--span-4"
          variant="compact"
          index={3}
        >
          <div className="bento-viz bento-viz--customers">
            <div className="bento-avatars">
              <div className="bento-avatars__stack" aria-hidden="true">
                {BUYER_AVATARS.map((initials) => (
                  <span key={initials} className="bento-avatar">
                    {initials}
                  </span>
                ))}
                <span className="bento-pill bento-avatar--more">+18</span>
              </div>
              <span className="bento-pill">64% repeat</span>
            </div>
            <div className="bento-customer-foot">
              <span>Top buyer: Aanya K.</span>
              <span className="bento-customer-foot__count">5 orders</span>
            </div>
          </div>
        </BentoCard>

        <BentoCard
          title="Transactions + notes"
          description="Follow payment status and keep seller context attached to every payout."
          Icon={ArrowLeftRight}
          spanClass="landing-bento-card--span-4"
          variant="compact"
          index={4}
        >
          <div className="bento-viz bento-viz--tx">
            {TRANSACTION_NOTES.map((tx) => (
              <div key={tx.note} className="bento-tx-row">
                <div className="bento-tx-row__top">
                  <span className="bento-tx-row__amount">{tx.amount}</span>
                  <span className="bento-pill">Paid</span>
                </div>
                <div className="bento-tx-row__note">
                  <span>{tx.note}</span>
                  <span className="bento-pill bento-pill--method">{tx.method}</span>
                </div>
              </div>
            ))}
          </div>
        </BentoCard>
      </div>
    </Section>
  );
}
