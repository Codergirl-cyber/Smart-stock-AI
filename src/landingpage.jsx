import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import CoversBentoSection from "./components/CoversBentoSection";
import InteractiveGrid from "./components/InteractiveGrid";
import LandingHero from "./components/LandingHero";
import SellingChannelsStrip from "./components/SellingChannelsStrip";
import WorkflowSection from "./components/WorkflowSection";
import {
  LandingButton,
  NoiseOverlay,
  Reveal,
  RevealHeading,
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

          <CoversBentoSection />

          <SellingChannelsStrip onGetStarted={() => navigate("/signup")} />

          <WorkflowSection />

          <InteractiveGrid
            id="highlights"
            dataNav="highlights"
            className="landing-interactive-grid--closing"
          >
            <Reveal>
              <div className="landing-grid-cutout">
                <RevealHeading
                  className="landing-h2"
                  text="Every product, order, and customer in sync — without spreadsheets."
                  accent="without spreadsheets."
                />
                <p className="landing-muted" style={{ maxWidth: 580, margin: "0 auto" }}>
                  SellerSync keeps the experience focused on the work of running a store, not on
                  flashy extras that don’t help you ship the next order.
                </p>
                <div className="landing-grid-cutout__actions">
                  <LandingButton variant="accent" onClick={() => navigate("/signup")}>
                    Create your workspace
                    <ArrowRight size={16} aria-hidden="true" />
                  </LandingButton>
                  <LandingButton variant="secondary" onClick={() => scrollToSection("workflow")}>
                    See how it works
                  </LandingButton>
                </div>
              </div>
            </Reveal>
          </InteractiveGrid>

          <section
            id="get-started"
            data-nav="get-started"
            className="landing-closing-cta"
            aria-labelledby="landing-closing-cta-heading"
          >
            <div className="landing-closing-cta__glow" aria-hidden="true" />
            <Reveal>
              <div className="landing-closing-cta__inner">
                <RevealHeading
                  id="landing-closing-cta-heading"
                  className="landing-h2 landing-closing-cta__title"
                  text="Your shop, your orders, your payouts. One place."
                  accent="One place."
                />
                <p className="landing-muted landing-closing-cta__desc">
                  Built for sellers who run their store from Instagram DMs. Set up in minutes.
                </p>
                <div className="landing-closing-cta__actions">
                  <LandingButton variant="primary" onClick={() => navigate("/signup")}>
                    Start with SellerSync
                    <ArrowRight
                      className="landing-closing-cta__arrow"
                      size={16}
                      aria-hidden="true"
                    />
                  </LandingButton>
                  <LandingButton variant="secondary" onClick={() => navigate("/login")}>
                    Sign in
                  </LandingButton>
                </div>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className="landing-footer">
          <div className="landing-footer__inner">
            <div className="landing-footer__grid">
              <div className="landing-footer__brand-col">
                <Link
                  to="/"
                  className="landing-footer__logo-link"
                  aria-label="SellerSync home"
                  onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
                >
                  <span className="landing-footer__wordmark">SellerSync</span>
                </Link>
                <p className="landing-footer__tagline">
                  A calm, practical workspace for small sellers to manage products, orders,
                  customers, and revenue.
                </p>
              </div>

              <div className="landing-footer__col">
                <h3 className="landing-footer__heading">Product</h3>
                <ul className="landing-footer__list">
                  <li>
                    <a
                      href="#product"
                      className="landing-footer__link"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection("product");
                      }}
                    >
                      Overview
                    </a>
                  </li>
                  <li>
                    <Link to="/dashboard" className="landing-footer__link">
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link to="/products" className="landing-footer__link">
                      Products
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="landing-footer__col">
                <h3 className="landing-footer__heading">Workflow</h3>
                <ul className="landing-footer__list">
                  <li>
                    <a
                      href="#workflow"
                      className="landing-footer__link"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection("workflow");
                      }}
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <Link to="/orders" className="landing-footer__link">
                      Orders
                    </Link>
                  </li>
                  <li>
                    <Link to="/customers" className="landing-footer__link">
                      Customers
                    </Link>
                  </li>
                  <li>
                    <Link to="/transactions" className="landing-footer__link">
                      Transactions
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="landing-footer__col">
                <h3 className="landing-footer__heading">Company</h3>
                <ul className="landing-footer__list">
                  <li>
                    <Link to="/" className="landing-footer__link">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="landing-footer__link">
                      Get started
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="landing-footer__link">
                      Sign in
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="landing-footer__bottom">
              <p className="landing-footer__note">
                Built for small sellers who want clarity over complexity.
              </p>
              <p className="landing-footer__note">SellerSync Workspace</p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
