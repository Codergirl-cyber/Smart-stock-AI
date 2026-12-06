import { ArrowRight } from "lucide-react";
import { LandingButton, NoiseOverlay, Reveal, RevealHeading } from "./LandingUI";

const ROW_ONE_TILES = [
  { label: "WhatsApp" },
  { label: "Instagram" },
  { label: "UPI" },
  { label: "Shipping" },
  { label: "Sheets" },
  { label: "Invoices" },
  { label: "Barcodes" },
  { label: "Cards" },
];

const ROW_TWO_TILES = [
  { label: "Storefront" },
  { label: "Fulfillment" },
  { label: "Payouts" },
  { label: "Pricing" },
  { label: "SKUs" },
  { label: "Alerts" },
  { label: "Orders" },
  { label: "Buyers" },
];

function MarqueeRow({ tiles, direction = "ltr" }) {
  const renderGroup = (isDuplicate = false) => (
    <div className="landing-marquee-group" aria-hidden={isDuplicate || undefined}>
      {tiles.map((tile) => {
        return (
          <div
            key={`${isDuplicate ? "dup" : "main"}-${tile.label}`}
            className="landing-marquee-tile"
          >
            <span className="landing-marquee-tile__label">{tile.label}</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="landing-marquee-viewport">
      <div className={`landing-marquee-track landing-marquee-track--${direction}`}>
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}

/**
 * Render-inspired ecosystem strip ("Works with the way you already sell")
 * with pure-CSS opposite-direction icon marquees and plum/terracotta gradient wash.
 */
export default function SellingChannelsStrip({ onGetStarted }) {
  return (
    <section className="landing-channels" aria-labelledby="landing-channels-heading">
      <div className="landing-channels__wash" aria-hidden="true" />
      <NoiseOverlay />

      <div className="landing-channels__inner">
        <Reveal className="landing-channels__copy">
          <RevealHeading
            id="landing-channels-heading"
            className="landing-h2"
            text="Works with the way you already sell"
            accent="you already sell"
          />
          <p className="landing-muted">
            Keep taking orders in DMs, accepting instant payments, shipping with your preferred
            couriers, and tracking sheets—SellerSync brings every piece into one dark, focused
            workspace.
          </p>
          <div className="landing-channels__cta">
            <LandingButton variant="primary" onClick={onGetStarted}>
              Start with SellerSync
              <ArrowRight size={16} aria-hidden="true" />
            </LandingButton>
          </div>
        </Reveal>

        <div className="landing-channels__marquees">
          <MarqueeRow tiles={ROW_ONE_TILES} direction="ltr" />
          <MarqueeRow tiles={ROW_TWO_TILES} direction="rtl" />
        </div>
      </div>
    </section>
  );
}
