import { useState } from 'react';
import verdeCeramicsImg from '../../assets/showcase/verde-ceramics.webp';
import verdeLampImg from '../../assets/showcase/verde-lamp.webp';

interface VerdeStoreShowcaseProps {
  readonly mode: 'card' | 'modal';
}

type CollectionFilter = 'All' | 'Ceramics' | 'Lighting' | 'Tableware';

interface StoreProduct {
  readonly id: string;
  readonly name: string;
  readonly category: Exclude<CollectionFilter, 'All'>;
  readonly price: number;
  readonly material: string;
  readonly detail: string;
  readonly image: string;
  readonly alt: string;
}

const VERDE_PRODUCTS: readonly StoreProduct[] = [
  {
    id: 'travertine-trio',
    name: 'Travertine Vessel Trio',
    category: 'Ceramics',
    price: 2400,
    material: 'Hand-thrown stoneware · Matte bone glaze',
    detail: 'Set of three wheel-thrown matte ivory vessels fired at 1,240°C for everyday botanicals.',
    image: verdeCeramicsImg,
    alt: 'Matte ivory stoneware vessels and linen cloth on travertine stone',
  },
  {
    id: 'ash-pleat-lamp',
    name: 'Ash & Pleated Paper Lamp',
    category: 'Lighting',
    price: 3200,
    material: 'Smoked ash base · Folded rice-paper shade',
    detail: 'Warm ambient table lamp pairing turned dark ash wood with a hand-pleated paper diffuser.',
    image: verdeLampImg,
    alt: 'Pleated paper and dark ash wood table lamp beside stoneware mug',
  },
  {
    id: 'linen-table-set',
    name: 'Raw Linen Napkin Set (4)',
    category: 'Tableware',
    price: 1150,
    material: '100% stonewashed Belgian flax',
    detail: 'Unbleached heavyweight table linens softened through small-batch enzyme washing.',
    image: verdeCeramicsImg,
    alt: 'Folded raw linen napkins on travertine limestone table',
  },
  {
    id: 'studio-mug',
    name: 'Kiln-Speckled Pour Mug',
    category: 'Tableware',
    price: 890,
    material: 'Iron-flecked clay · Satin oat glaze',
    detail: '310ml sculptural mug balanced for slow morning pour-overs and matcha.',
    image: verdeLampImg,
    alt: 'Handcrafted stoneware mug on limestone plinth',
  },
];

export function VerdeStoreShowcase({ mode }: VerdeStoreShowcaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [interactiveOpen, setInteractiveOpen] = useState<boolean>(false);
  const [category, setCategory] = useState<CollectionFilter>('All');
  const [selectedProductId, setSelectedProductId] = useState<string>('travertine-trio');
  const [bagCounts, setBagCounts] = useState<Record<string, number>>({
    'travertine-trio': 1,
  });
  const [showStory, setShowStory] = useState<boolean>(false);

  const visibleProducts =
    category === 'All'
      ? VERDE_PRODUCTS
      : VERDE_PRODUCTS.filter((p) => p.category === category);

  const selectedProduct =
    VERDE_PRODUCTS.find((p) => p.id === selectedProductId) ?? VERDE_PRODUCTS[0];

  const totalItems = Object.values(bagCounts).reduce((sum, n) => sum + n, 0);
  const subtotal = VERDE_PRODUCTS.reduce(
    (sum, prod) => sum + prod.price * (bagCounts[prod.id] ?? 0),
    0,
  );

  const addToBag = (id: string) => {
    setInteractiveOpen(true);
    setBagCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const removeFromBag = (id: string) => {
    setBagCounts((prev) => {
      const next = { ...prev };
      const count = next[id] ?? 0;
      if (count <= 1) {
        delete next[id];
      } else {
        next[id] = count - 1;
      }
      return next;
    });
  };

  if (mode === 'card') {
    return (
      <div className="visual v4">
        <div className="inner">
          <div className="verde-card-frame">
            <div className="verde-card-nav">
              <b>verde.</b>
              <span className="mono">SHOP &nbsp; COLLECTIONS &nbsp; BAG (1)</span>
            </div>

            <div className="verde-card-hero">
              <div className="verde-card-copy">
                <span className="mono">SEASON 02 / OBJECTS</span>
                <h4>
                  Crafted for
                  <br />
                  slower mornings.
                </h4>
                <p>Matte stoneware, smoked ash &amp; raw flax textiles.</p>
                <span className="verde-mini-btn">Explore Collection ↗</span>
              </div>
              <div className="verde-card-photo">
                <img
                  src={verdeCeramicsImg}
                  alt="Verde Objects matte stoneware ceramic vessels on travertine"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="verde-card-products">
              {VERDE_PRODUCTS.slice(0, 2).map((prod) => (
                <div key={prod.id} className="verde-mini-prod">
                  <img src={prod.image} alt={prod.alt} loading="lazy" decoding="async" />
                  <div>
                    <strong>{prod.name}</strong>
                    <span className="mono">₹{prod.price.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="showcase-modal-stage">
      <div className="showcase-toolbar" role="toolbar" aria-label="Verde storefront preview controls">
        <div className="showcase-tabs" role="tablist" aria-label="Storefront viewport">
          <button
            type="button"
            role="tab"
            aria-selected={viewport === 'desktop'}
            className={viewport === 'desktop' ? 'is-active' : ''}
            onClick={() => setViewport('desktop')}
          >
            Desktop
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewport === 'mobile'}
            className={viewport === 'mobile' ? 'is-active' : ''}
            onClick={() => setViewport('mobile')}
          >
            Mobile
          </button>
        </div>

        <button
          type="button"
          className="showcase-action-btn"
          aria-pressed={interactiveOpen}
          onClick={() => setInteractiveOpen((prev) => !prev)}
        >
          {interactiveOpen ? 'Interactive Demo Active' : 'Open Interactive Demo ▸'}
        </button>
      </div>

      <div className={`showcase-frame-shell is-${viewport}`}>
        <div className="verde-demo">
          <div className="verde-demo-notice mono">
            INTERACTIVE STUDIO DEMO — NO REAL PAYMENTS OR LIVE CHECKOUT
          </div>

          <header className="verde-demo-nav">
            <b>verde.</b>
            <div className="verde-demo-navlinks">
              <button
                type="button"
                className={!showStory ? 'is-active' : ''}
                onClick={() => setShowStory(false)}
              >
                Shop
              </button>
              <button
                type="button"
                className={showStory ? 'is-active' : ''}
                onClick={() => {
                  setInteractiveOpen(true);
                  setShowStory(true);
                }}
              >
                Brand Story
              </button>
            </div>
            <span className="mono verde-bag-pill" data-testid="verde-bag-count">
              BAG ({totalItems}) · ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </header>

          {showStory ? (
            <div className="verde-story-panel">
              <img src={verdeLampImg} alt="Pleated lamp and mug still life" loading="lazy" />
              <div>
                <span className="mono">ABOUT VERDE OBJECTS · FICTIONAL BRAND</span>
                <h4>Objects for unhurried rooms.</h4>
                <p>
                  Verde Objects pairs regional ceramicists and woodworkers to produce small-batch
                  homewares with tactile raw surfaces and quiet architectural proportions.
                </p>
                <button
                  type="button"
                  className="verde-demo-btn"
                  onClick={() => setShowStory(false)}
                >
                  Back to Collection
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="verde-demo-hero">
                <div>
                  <span className="mono">COLLECTION 02 / LIVING</span>
                  <h4>Grow something good.</h4>
                  <p>Stoneware, ash lighting, and unbleached flax for quieter spaces.</p>
                </div>
                <img
                  src={verdeCeramicsImg}
                  alt="Verde Objects matte ceramic collection"
                  loading="lazy"
                />
              </div>

              <div className="verde-filter-bar" role="group" aria-label="Filter collection">
                {(['All', 'Ceramics', 'Lighting', 'Tableware'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={category === cat}
                    className={category === cat ? 'is-active' : ''}
                    onClick={() => {
                      setInteractiveOpen(true);
                      setCategory(cat);
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="verde-demo-grid">
                <div className="verde-product-list">
                  {visibleProducts.map((prod) => {
                    const count = bagCounts[prod.id] ?? 0;
                    return (
                      <div
                        key={prod.id}
                        className={`verde-product-card ${
                          selectedProduct.id === prod.id ? 'is-selected' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="verde-product-select"
                          onClick={() => {
                            setInteractiveOpen(true);
                            setSelectedProductId(prod.id);
                          }}
                        >
                          <img src={prod.image} alt={prod.alt} loading="lazy" />
                          <div>
                            <span className="mono">{prod.category}</span>
                            <strong>{prod.name}</strong>
                            <small>₹{prod.price.toLocaleString('en-IN')}</small>
                          </div>
                        </button>
                        <div className="verde-product-actions">
                          <button
                            type="button"
                            className="verde-demo-btn"
                            onClick={() => addToBag(prod.id)}
                          >
                            + Add{count > 0 ? ` (${count})` : ''}
                          </button>
                          {count > 0 ? (
                            <button
                              type="button"
                              className="verde-remove-btn"
                              aria-label={`Remove one ${prod.name}`}
                              onClick={() => removeFromBag(prod.id)}
                            >
                              −
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="verde-detail-box">
                  <span className="mono">SELECTED OBJECT</span>
                  <h5>{selectedProduct.name}</h5>
                  <p className="mono">{selectedProduct.material}</p>
                  <p>{selectedProduct.detail}</p>
                  <strong>₹{selectedProduct.price.toLocaleString('en-IN')}</strong>
                  <p className="fine" style={{ marginTop: '6px' }}>
                    Illustrative catalog item for demonstration only.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
