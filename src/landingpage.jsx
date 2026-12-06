import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  Menu,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import InteractiveGrid from "./components/InteractiveGrid";
import LandingHero from "./components/LandingHero";
import SellingChannelsStrip from "./components/SellingChannelsStrip";
import {
  LandingButton,
  NoiseOverlay,
  Reveal,
  Section,
} from "./components/LandingUI";
import "./styles/Navbar.css";
import "./styles/LandingPage.css";

const megaMenuContent = {
  product: {
    columns: [
      {
        heading: "INVENTORY",
        items: [
          {
            title: "Product catalog",
            description: "Organize your products and keep important details in one place.",
            section: "product",
          },
          {
            title: "Stock tracking",
            description: "Keep stock levels visible as your business grows.",
            section: "product",
          },
        ],
      },
      {
        heading: "ORDERS & CUSTOMERS",
        items: [
          {
            title: "Order management",
            description: "Track order status and keep each sale moving.",
            section: "product",
          },
          {
            title: "Customer activity",
            description: "Review customer history and repeat purchases.",
            section: "product",
          },
        ],
      },
      {
        heading: "BUSINESS INSIGHTS",
        items: [
          {
            title: "Sales overview",
            description: "See activity and business health from one workspace.",
            section: "pages",
          },
          {
            title: "Transactions",
            description: "Follow revenue movement and payment status.",
            section: "pages",
          },
        ],
      },
    ],
    quickLinks: [
      {
        heading: "EXPLORE",
        items: [
          { title: "Product overview", section: "product" },
          { title: "App pages", section: "pages" },
        ],
      },
      {
        heading: "YOUR WORKSPACE",
        items: [
          { title: "Sign in", route: "/login" },
          { title: "Get started", route: "/signup" },
        ],
      },
    ],
  },
  workflow: {
    columns: [
      {
        heading: "SET UP",
        items: [
          {
            title: "Add your products",
            description: "Build a catalog with the details you need to track stock.",
            section: "workflow",
          },
        ],
      },
      {
        heading: "KEEP THINGS MOVING",
        items: [
          {
            title: "Log your orders",
            description: "Record what sold, who bought it, and order progress.",
            section: "workflow",
          },
        ],
      },
      {
        heading: "REVIEW & GROW",
        items: [
          {
            title: "Understand your business",
            description: "Spot changes in stock, sales, and customer activity.",
            section: "workflow",
          },
        ],
      },
    ],
    quickLinks: [
      {
        heading: "EXPLORE",
        items: [
          { title: "See the workflow", section: "workflow" },
          { title: "Product overview", section: "product" },
        ],
      },
      {
        heading: "YOUR WORKSPACE",
        items: [
          { title: "Sign in", route: "/login" },
          { title: "Get started", route: "/signup" },
        ],
      },
    ],
  },
};

function Navbar({ onScrollTo }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const navRef = useRef(null);
  const triggerRefs = useRef({});
  const mobileTriggerRefs = useRef({});
  const closeTimer = useRef(null);

  const clearCloseTimer = () => {
    window.clearTimeout(closeTimer.current);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setActiveMenu(null), 150);
  };

  const closeActiveMenu = () => {
    clearCloseTimer();
    setActiveMenu(null);
  };

  useEffect(() => {
    if (!activeMenu) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        (mobileTriggerRefs.current[activeMenu] ?? triggerRefs.current[activeMenu])?.focus();
        window.clearTimeout(closeTimer.current);
        setActiveMenu(null);
      }
    };
    const handleOutsideClick = (event) => {
      if (!navRef.current?.contains(event.target)) {
        window.clearTimeout(closeTimer.current);
        setActiveMenu(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [activeMenu]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const openOnHover = (menuId) => {
    clearCloseTimer();
    setActiveMenu(menuId);
  };

  const handleMenuItemClick = (event, item) => {
    closeActiveMenu();
    setMobileMenuOpen(false);
    if (item.section) {
      event.preventDefault();
      onScrollTo?.(item.section);
    } else if (item.route) {
      event.preventDefault();
      navigate(item.route);
    }
  };

  const renderMobileLinks = () => (
    <>
      {["product", "workflow"].map((menuId) => (
        <button
          aria-controls="seller-navbar-mega-menu"
          aria-expanded={activeMenu === menuId}
          aria-haspopup="true"
          className={`seller-navbar__link seller-navbar__mobile-menu-trigger${activeMenu === menuId ? " is-open" : ""}`}
          id={`seller-navbar-mobile-${menuId}-trigger`}
          key={menuId}
          onClick={() =>
            setActiveMenu((current) => (current === menuId ? null : menuId))
          }
          onMouseEnter={() => openOnHover(menuId)}
          ref={(element) => {
            mobileTriggerRefs.current[menuId] = element;
          }}
          type="button"
        >
          {menuId[0].toUpperCase() + menuId.slice(1)}
          <ChevronDown
            className="seller-navbar__chevron"
            aria-hidden="true"
          />
        </button>
      ))}
      <a
        className="seller-navbar__link seller-navbar__pages-link"
        href="#pages"
        onMouseEnter={closeActiveMenu}
        onClick={(event) => {
          event.preventDefault();
          closeActiveMenu();
          onScrollTo?.("pages");
          setMobileMenuOpen(false);
        }}
      >
        Pages
      </a>
    </>
  );

  const renderMenuSection = (section, className = "") => (
    <section className={className} key={section.heading}>
      <h2 className="seller-navbar__menu-heading">{section.heading}</h2>
      <div>
        {section.items.map((item) => (
          <a
            className="seller-navbar__menu-item"
            href={item.section ? `#${item.section}` : item.route}
            key={item.title}
            onClick={(event) => handleMenuItemClick(event, item)}
          >
            <span className="seller-navbar__menu-title">{item.title}</span>
            {item.description && (
              <span className="seller-navbar__menu-description">{item.description}</span>
            )}
          </a>
        ))}
      </div>
    </section>
  );

  return (
    <div
      className="seller-navbar-shell"
      ref={navRef}
      onMouseEnter={clearCloseTimer}
      onMouseLeave={scheduleClose}
    >
      <nav className="seller-navbar" aria-label="Main navigation">
      <div className="seller-navbar__inner">
        <div className="seller-navbar__left">
          <button
            className="seller-navbar__brand"
            type="button"
            onMouseEnter={closeActiveMenu}
            onClick={() => {
              closeActiveMenu();
              navigate("/");
            }}
          >
            SellerSync
          </button>
          <div className="seller-navbar__links">
            {["product", "workflow"].map((menuId) => (
              <button
                aria-controls="seller-navbar-mega-menu"
                aria-expanded={activeMenu === menuId}
                aria-haspopup="true"
                className={`seller-navbar__menu-trigger${activeMenu === menuId ? " is-open" : ""}`}
                id={`seller-navbar-${menuId}-trigger`}
                key={menuId}
                onClick={() =>
                  setActiveMenu((current) => (current === menuId ? null : menuId))
                }
                onMouseEnter={() => openOnHover(menuId)}
                ref={(element) => {
                  triggerRefs.current[menuId] = element;
                }}
                type="button"
              >
                {menuId[0].toUpperCase() + menuId.slice(1)}
                <ChevronDown
                  className="seller-navbar__chevron"
                  aria-hidden="true"
                />
              </button>
            ))}
            <a
              className="seller-navbar__link seller-navbar__pages-link"
              href="#pages"
              onMouseEnter={closeActiveMenu}
              onClick={(event) => {
                event.preventDefault();
                closeActiveMenu();
                onScrollTo?.("pages");
              }}
            >
              Pages
            </a>
          </div>
        </div>

        <div className="seller-navbar__actions">
          <button
            className="seller-navbar__signin"
            type="button"
            onMouseEnter={closeActiveMenu}
            onClick={() => {
              closeActiveMenu();
              navigate("/login");
            }}
          >
            Sign in
          </button>
          <button
            className="seller-navbar__cta"
            type="button"
            onMouseEnter={closeActiveMenu}
            onClick={() => {
              closeActiveMenu();
              navigate("/signup");
            }}
          >
            Get started
          </button>
          <button
            className="seller-navbar__menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div
        className={`seller-navbar__mega-menu${activeMenu ? " is-open" : ""}`}
        id="seller-navbar-mega-menu"
        onMouseEnter={clearCloseTimer}
        role="region"
        aria-hidden={!activeMenu}
        aria-labelledby={
          activeMenu
            ? `seller-navbar-${mobileMenuOpen ? "mobile-" : ""}${activeMenu}-trigger`
            : undefined
        }
      >
        {activeMenu && (
          <div className="seller-navbar__mega-menu-inner">
            <div className="seller-navbar__mega-grid">
              {megaMenuContent[activeMenu].columns.map((column) =>
                renderMenuSection(column, "seller-navbar__mega-column")
              )}
              <aside className="seller-navbar__quick-links">
                {megaMenuContent[activeMenu].quickLinks.map((section) =>
                  renderMenuSection(section, "seller-navbar__quick-section")
                )}
              </aside>
            </div>
          </div>
        )}
      </div>
      {mobileMenuOpen && (
        <div className="seller-navbar__mobile-menu">
          {renderMobileLinks()}
          <button
            className="seller-navbar__link seller-navbar__mobile-signin"
            type="button"
            onMouseEnter={closeActiveMenu}
            onClick={() => {
              closeActiveMenu();
              setMobileMenuOpen(false);
              navigate("/login");
            }}
          >
            Sign in
          </button>
        </div>
      )}
      </nav>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY - 72;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const featureCards = [
    {
      title: "Manage products",
      desc: "Create and organize your product catalog, keep stock visible, and update inventory as your business grows.",
      Icon: Package,
    },
    {
      title: "Track orders",
      desc: "Capture orders, monitor status, and keep customer context attached to every sale.",
      Icon: ShoppingBag,
    },
    {
      title: "Know your customers",
      desc: "See customer history, repeat buyers, and purchase activity without leaving the dashboard.",
      Icon: Users,
    },
    {
      title: "Review transactions",
      desc: "Follow revenue movement, payment status, and account activity from a single place.",
      Icon: ArrowLeftRight,
    },
  ];

  const workflowSteps = [
    {
      step: "01",
      title: "Add your products",
      desc: "Build a catalog with the basics you need to keep track of stock and activity.",
    },
    {
      step: "02",
      title: "Log your orders",
      desc: "Record what sold, who bought it, and how the order is progressing.",
    },
    {
      step: "03",
      title: "Review the health of the business",
      desc: "Use the dashboard to spot low stock, sales changes, and customer patterns.",
    },
  ];

  const appPages = [
    ["Dashboard", "Overview", "See orders, activity, and the current state of your store at a glance."],
    ["Products", "Inventory", "Add, update, and manage your catalog and stock levels."],
    ["Orders", "Fulfillment", "Track order progress and keep customer information connected to each sale."],
    ["Customers", "Retention", "Review order history and customer activity over time."],
    ["Transactions", "Revenue", "Monitor payments, revenue movement, and business activity."],
    ["Settings", "Workspace", "Adjust your store profile and app preferences."],
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-page">
        <NoiseOverlay page />
        <Navbar onScrollTo={scrollToSection} />

        <main>
          <LandingHero
            onStart={() => navigate("/signup")}
            onSignIn={() => navigate("/login")}
          />

          <Section
            id="product"
            dataNav="product"
            eyebrow="WHAT SELLERSYNC COVERS"
            title="Built for the core day-to-day of running a small store"
            description="This is a focused operations dashboard for managing products, orders, customers, and revenue, with AI-assisted guidance where it adds value."
            bordered
          >
            <div className="landing-grid landing-grid--2">
              {featureCards.map((card, index) => {
                const CardIcon = card.Icon;
                return (
                  <Reveal key={card.title} delay={index * 0.05}>
                    <article className="landing-card">
                      <div className="landing-card__icon">
                        <CardIcon size={20} strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <h3 className="landing-h3">{card.title}</h3>
                      <p className="landing-muted landing-muted--sm">{card.desc}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </Section>

          <SellingChannelsStrip onGetStarted={() => navigate("/signup")} />

          <Section
            id="workflow"
            dataNav="workflow"
            eyebrow="HOW IT WORKS"
            title="A simple flow for everyday operations"
            bordered
            surface
            glow
          >
            <div className="landing-grid landing-grid--3">
              {workflowSteps.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.06}>
                  <article className="landing-card">
                    <span className="landing-step__num">{item.step}</span>
                    <h3 className="landing-h3">{item.title}</h3>
                    <p className="landing-muted landing-muted--sm">{item.desc}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>

          <Section
            id="pages"
            dataNav="pages"
            eyebrow="INSIDE THE APP"
            title="A clear workspace for the pages you actually use"
            bordered
          >
            <div className="landing-grid landing-grid--3">
              {appPages.map(([title, tag, description], index) => (
                <Reveal key={title} delay={index * 0.04}>
                  <article className="landing-card">
                    <div className="landing-page-card__meta">
                      <h3 className="landing-h3" style={{ marginBottom: 0 }}>
                        {title}
                      </h3>
                      <span className="landing-page-card__tag">{tag}</span>
                    </div>
                    <p className="landing-muted landing-muted--sm">{description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>

          <InteractiveGrid id="get-started" dataNav="get-started">
            <Reveal>
              <div className="landing-grid-cutout">
                <div className="landing-eyebrow">
                  <span className="landing-eyebrow__dot" aria-hidden="true" />
                  <span>READY TO TRY IT?</span>
                </div>
                <h2 className="landing-h2">
                  Start with the pages that matter most: products, orders, and customers.
                </h2>
                <p className="landing-muted" style={{ maxWidth: 580, margin: "0 auto" }}>
                  SellerSync keeps the experience focused on the work of running a store, not on
                  flashy extras that don’t help you ship the next order.
                </p>
                <div className="landing-grid-cutout__actions">
                  <LandingButton variant="accent" onClick={() => navigate("/signup")}>
                    Create your workspace
                    <ArrowRight size={16} aria-hidden="true" />
                  </LandingButton>
                  <LandingButton variant="secondary" onClick={() => navigate("/login")}>
                    Sign in
                  </LandingButton>
                </div>
              </div>
            </Reveal>
          </InteractiveGrid>
        </main>

        <footer className="landing-footer">
          <div className="landing-footer__inner">
            <span className="landing-footer__brand">SellerSync</span>
            <p className="landing-footer__note">
              Built for small sellers who want clarity over complexity.
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
