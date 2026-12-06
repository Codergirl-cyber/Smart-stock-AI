import {
  ArrowRight,
  Barcode,
  Bell,
  Camera,
  CreditCard,
  FileSpreadsheet,
  MessageCircle,
  PackageCheck,
  QrCode,
  Receipt,
  ScanBarcode,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { LandingButton, NoiseOverlay, Reveal } from "./LandingUI";

const ROW_ONE_TILES = [
  { label: "WhatsApp", Icon: MessageCircle },
  { label: "Instagram", Icon: Camera },
  { label: "UPI", Icon: QrCode },
  { label: "Shipping", Icon: Truck },
  { label: "Sheets", Icon: FileSpreadsheet },
  { label: "Invoices", Icon: Receipt },
  { label: "Barcodes", Icon: Barcode },
  { label: "Cards", Icon: CreditCard },
];

const ROW_TWO_TILES = [
  { label: "Storefront", Icon: Store },
  { label: "Fulfillment", Icon: PackageCheck },
  { label: "Payouts", Icon: Wallet },
  { label: "Pricing", Icon: Tag },
  { label: "SKUs", Icon: ScanBarcode },
  { label: "Alerts", Icon: Bell },
  { label: "Orders", Icon: ShoppingBag },
  { label: "Buyers", Icon: Users },
];

function MarqueeRow({ tiles, direction = "ltr" }) {
  const renderGroup = (isDuplicate = false) => (
    <div className="landing-marquee-group" aria-hidden={isDuplicate || undefined}>
      {tiles.map((tile) => {
        const TileIcon = tile.Icon;
        return (
          <div
            key={`${isDuplicate ? "dup" : "main"}-${tile.label}`}
            className="landing-marquee-tile"
          >
            <TileIcon
              size={22}
              strokeWidth={1.75}
              className="landing-marquee-tile__icon"
              aria-hidden="true"
            />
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
          <div className="landing-eyebrow">
            <span className="landing-eyebrow__dot" aria-hidden="true" />
            <span>CONNECTED WORKFLOWS</span>
          </div>
          <h2 id="landing-channels-heading" className="landing-h2">
            Works with the way you already sell
          </h2>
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
