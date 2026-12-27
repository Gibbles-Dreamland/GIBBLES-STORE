import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUILTIN_GALLERY_CHOICES,
  formatMoney,
  PRODUCTS as STARTER_PRODUCTS,
  SWADDLE_LISTINGS,
} from '../data/products';
import {
  deleteProductInDb,
  loadAllProductsForAdminFromDb,
  saveProductInDb,
  saveStoreSettingsInDb,
  seedStarterProductsInDb,
  slugifyProductId,
} from '../services/storefrontDb';
import {
  CurrencyCode,
  CurrencySymbol,
  Product,
  ProductBadge,
  ProductCategory,
  StorePolicies,
  StoreSettings,
} from '../types';
import { PhotoOptimizer } from './PhotoOptimizer';
import { PoliciesEditor } from './PoliciesEditor';
import { normalizeImageUrl, ProductImage } from './ProductImage';

function getProductGalleryChoices(product: Product) {
  const haystack = `${product.name} ${product.id} ${product.image} ${product.gallery
    .map((g) => g.src)
    .join(' ')}`.toLowerCase();

  const isSwaddle =
    product.category === 'Swaddles' ||
    /swaddle/i.test(`${product.name} ${product.subtitle}`);
  const isHooded =
    !isSwaddle &&
    /(hood|wrapper|bath towel)/i.test(`${product.name} ${product.subtitle}`);
  const productGroups = Array.from(
    new Set(
      BUILTIN_GALLERY_CHOICES.map((c) => c.group).filter((g) => g !== 'Starter')
    )
  );
  const stripSuffix = (group: string) =>
    group.toLowerCase().replace(/\s+(hooded|swaddle)$/, '');
  const matchedGroup =
    (isSwaddle &&
      productGroups.find(
        (group) =>
          group.toLowerCase().endsWith(' swaddle') &&
          haystack.includes(stripSuffix(group))
      )) ||
    (isHooded &&
      productGroups.find(
        (group) =>
          group.toLowerCase().endsWith(' hooded') &&
          haystack.includes(stripSuffix(group))
      )) ||
    (!isHooded &&
      !isSwaddle &&
      productGroups.find(
        (group) =>
          !group.toLowerCase().endsWith(' hooded') &&
          !group.toLowerCase().endsWith(' swaddle') &&
          haystack.includes(group.toLowerCase())
      )) ||
    productGroups.find((group) => haystack.includes(stripSuffix(group)));

  if (matchedGroup) {
    return {
      groupLabel: matchedGroup,
      primary: BUILTIN_GALLERY_CHOICES.filter((c) => c.group === matchedGroup),
      others: BUILTIN_GALLERY_CHOICES.filter((c) => c.group !== matchedGroup),
    };
  }

  const starterChoices = BUILTIN_GALLERY_CHOICES.filter((c) => c.group === 'Starter');
  const usedUrls = new Set([
    normalizeImageUrl(product.image),
    ...product.gallery.map((g) => normalizeImageUrl(g.src)),
  ]);
  const exactMatches = BUILTIN_GALLERY_CHOICES.filter((c) => usedUrls.has(c.url));
  const primary = exactMatches.length > 0 ? exactMatches : starterChoices;
  return {
    groupLabel: exactMatches.length > 0 ? 'This Product' : 'Starter',
    primary,
    others: BUILTIN_GALLERY_CHOICES.filter((c) => !primary.includes(c)),
  };
}

interface ProductManagerProps {
  storeSettings: StoreSettings;
  storePolicies: StorePolicies;
  onProductsChanged: (products: Product[]) => void;
  onSettingsChanged: (settings: StoreSettings) => void;
  onPoliciesChanged: (policies: StorePolicies) => void;
  onNotify: (msg: string) => void;
}

const CATEGORY_OPTIONS: ProductCategory[] = [
  'Blankets',
  'Mittens',
  'Bags',
  'Swaddles',
];

const BADGE_OPTIONS: Array<{ value: ProductBadge | ''; label: string }> = [
  { value: '', label: 'None' },
  { value: 'Bestseller', label: 'Bestseller' },
  { value: 'New', label: 'New' },
  { value: 'Sale', label: 'Sale' },
  { value: 'Limited', label: 'Limited' },
];

const CURRENCY_OPTIONS: Array<{
  code: CurrencyCode;
  symbol: CurrencySymbol;
  label: string;
}> = [
  { code: 'INR', symbol: '₹', label: '₹ INR (Indian Rupee)' },
  { code: 'USD', symbol: '$', label: '$ USD (US Dollar)' },
  { code: 'EUR', symbol: '€', label: '€ EUR (Euro)' },
  { code: 'GBP', symbol: '£', label: '£ GBP (British Pound)' },
];

function createEmptyProduct(nextOrder: number): Product {
  return {
    id: `item-${Date.now().toString(36)}`,
    order: nextOrder,
    active: true,
    name: '',
    subtitle: '',
    category: 'Blankets',
    price: 0,
    organic: true,
    badge: 'New',
    isBestseller: false,
    rating: 5.0,
    reviewCount: 0,
    description: '',
    materialsAndSafety: '100% gentle baby-safe cotton.',
    careInstructions: 'Machine wash cold on gentle cycle. Lay flat to dry.',
    image: BUILTIN_GALLERY_CHOICES[1].url,
    imageAlt: '',
    gallery: [{ src: BUILTIN_GALLERY_CHOICES[1].url, alt: 'Product photo' }],
    colors: ['Warm Cream'],
    sizes: [{ id: 'standard', label: 'Standard', price: 0 }],
  };
}

export function ProductManager({
  storeSettings,
  storePolicies,
  onProductsChanged,
  onSettingsChanged,
  onPoliciesChanged,
  onNotify,
}: ProductManagerProps) {
  const [section, setSection] = useState<'products' | 'settings' | 'policies'>('products');
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [filterText, setFilterText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Editor state
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [newColorText, setNewColorText] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Settings form state
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  const onProductsChangedRef = useRef(onProductsChanged);
  onProductsChangedRef.current = onProductsChanged;
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setDraftSettings(storeSettings);
  }, [storeSettings]);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const items = await loadAllProductsForAdminFromDb();
      setDbProducts(items);
      if (items.length > 0) {
        onProductsChangedRef.current(items.filter((p) => p.active !== false));
      }
    } catch (err) {
      console.error('Failed to load catalog products:', err);
      setLoadError('Could not load products right now. Please tap Refresh to try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    void (async () => {
      try {
        const items = await loadAllProductsForAdminFromDb();
        if (!active) return;
        setDbProducts(items);
        if (items.length > 0) {
          onProductsChangedRef.current(items.filter((p) => p.active !== false));
        }
      } catch (err) {
        console.error('Failed to load catalog products:', err);
        if (!active) return;
        setLoadError('Could not load products right now. Please tap Refresh to try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLoadStarters = async () => {
    setSeeding(true);
    setLoadError(null);
    try {
      const saved = await seedStarterProductsInDb(STARTER_PRODUCTS);
      setDbProducts(saved);
      onProductsChangedRef.current(saved.filter((p) => p.active !== false));
      onNotify('All 6 starter products loaded! You can now edit anything.');
    } catch (err) {
      console.error('Failed to load starter products:', err);
      setLoadError('Could not load starter products. Please make sure you are signed in with mygibbles@gmail.com.');
    } finally {
      setSeeding(false);
    }
  };

  const missingSwaddles = SWADDLE_LISTINGS.filter(
    (s) => !dbProducts.some((p) => p.id === s.id)
  );

  const handleAddSwaddleListings = async () => {
    if (missingSwaddles.length === 0) return;
    setSeeding(true);
    setLoadError(null);
    try {
      for (const item of missingSwaddles) {
        await saveProductInDb(item);
      }
      const updated = await loadAllProductsForAdminFromDb();
      setDbProducts(updated);
      onProductsChangedRef.current(updated.filter((p) => p.active !== false));
      onNotify(
        `Added ${missingSwaddles.length} swaddle wrapper listings to your catalog!`
      );
    } catch (err) {
      console.error('Failed to add swaddle listings:', err);
      setLoadError(
        'Could not save swaddle listings. Please make sure you are signed in with mygibbles@gmail.com.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const openNewProduct = () => {
    setFormError(null);
    setNewColorText('');
    setNewGalleryUrl('');
    setShowAllPhotos(false);
    setIsNew(true);
    setEditing(createEmptyProduct(dbProducts.length + 1));
  };

  const openEditProduct = (product: Product) => {
    setFormError(null);
    setNewColorText('');
    setNewGalleryUrl('');
    setShowAllPhotos(false);
    setIsNew(false);
    setEditing({
      ...product,
      colors: [...product.colors],
      sizes: product.sizes.map((s) => ({ ...s })),
      gallery: product.gallery.map((g) => ({ ...g })),
    });
  };

  const handleDuplicate = (product: Product) => {
    setFormError(null);
    setNewColorText('');
    setNewGalleryUrl('');
    setShowAllPhotos(false);
    setIsNew(true);
    setEditing({
      ...product,
      id: `${slugifyProductId(product.name)}-copy-${Date.now().toString(36).slice(-3)}`,
      name: `${product.name} (Copy)`,
      order: dbProducts.length + 1,
      colors: [...product.colors],
      sizes: product.sizes.map((s) => ({ ...s })),
      gallery: product.gallery.map((g) => ({ ...g })),
    });
  };

  const handleToggleVisible = async (product: Product) => {
    setBusyId(product.id);
    try {
      const updated = await saveProductInDb({
        ...product,
        active: product.active === false,
      });
      const nextList = dbProducts
        .map((p) => (p.id === updated.id ? updated : p))
        .sort((a, b) => a.order - b.order);
      setDbProducts(nextList);
      onProductsChanged(nextList.filter((p) => p.active !== false));
      onNotify(
        updated.active !== false
          ? `${updated.name} is now visible in your store`
          : `${updated.name} is now hidden`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    setBusyId(product.id);
    try {
      await deleteProductInDb(product.id);
      const nextList = dbProducts.filter((p) => p.id !== product.id);
      setDbProducts(nextList);
      setConfirmDeleteId(null);
      if (nextList.length > 0) {
        onProductsChanged(nextList.filter((p) => p.active !== false));
      } else {
        onProductsChanged(STARTER_PRODUCTS);
      }
      onNotify(`Deleted ${product.name}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProduct = async () => {
    if (!editing) return;
    setFormError(null);

    const trimmedName = editing.name.trim();
    if (!trimmedName) {
      setFormError('Please enter a product name.');
      return;
    }
    if (!editing.image.trim()) {
      setFormError('Please enter a main product image link or pick one below.');
      return;
    }
    if (editing.sizes.length === 0) {
      setFormError('Please add at least one size and price option.');
      return;
    }
    const invalidSize = editing.sizes.find((s) => !s.label.trim() || Number(s.price) < 0);
    if (invalidSize) {
      setFormError('Every size option needs a name and a price of 0 or more.');
      return;
    }

    setSavingProduct(true);
    try {
      const targetId = isNew
        ? slugifyProductId(editing.name) +
          (dbProducts.some((p) => p.id === slugifyProductId(editing.name))
            ? `-${Date.now().toString(36).slice(-3)}`
            : '')
        : editing.id;

      const cleanProduct: Product = {
        ...editing,
        id: targetId,
        name: trimmedName,
        price: Number(editing.sizes[0].price) || 0,
        image: editing.image.trim(),
        imageAlt: editing.imageAlt.trim() || trimmedName,
        colors:
          editing.colors.map((c) => c.trim()).filter(Boolean).length > 0
            ? editing.colors.map((c) => c.trim()).filter(Boolean)
            : ['Warm Cream'],
        gallery:
          editing.gallery.filter((g) => g.src.trim()).length > 0
            ? editing.gallery
                .filter((g) => g.src.trim())
                .map((g, i) => ({
                  src: g.src.trim(),
                  alt: `${trimmedName} photo ${i + 1}`,
                }))
            : [{ src: editing.image.trim(), alt: trimmedName }],
      };

      const saved = await saveProductInDb(cleanProduct);
      const exists = dbProducts.some((p) => p.id === saved.id);
      const nextList = exists
        ? dbProducts.map((p) => (p.id === saved.id ? saved : p))
        : [...dbProducts, saved];
      nextList.sort((a, b) => a.order - b.order);
      setDbProducts(nextList);
      onProductsChanged(nextList.filter((p) => p.active !== false));
      setEditing(null);
      onNotify(isNew ? `Added "${saved.name}" to your store!` : `Saved "${saved.name}"!`);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'Could not save product. Please check all fields and try again.'
          : 'Could not save product.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const saved = await saveStoreSettingsInDb(draftSettings);
      onSettingsChanged(saved);
      onNotify('Store settings saved and live on Gibbles!');
    } catch (err) {
      console.error('Failed to save store settings:', err);
      onNotify('Could not save store settings. Please try again.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredList = dbProducts.filter((p) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subtitle.toLowerCase().includes(q)
    );
  });

  // --- Full-panel Product Editor ---
  if (editing) {
    const { groupLabel, primary: productChoices, others: otherChoices } =
      getProductGalleryChoices(editing);
    const visibleChoices = showAllPhotos
      ? [...productChoices, ...otherChoices]
      : productChoices;
    const normalizedGallerySet = new Set(
      editing.gallery.map((g) => normalizeImageUrl(g.src))
    );
    const quickAddChoices = productChoices.filter(
      (c) => !normalizedGallerySet.has(c.url)
    );

    return (
      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Back to product list"
              className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {isNew ? 'Add New Product' : `Editing: ${editing.name || 'Product'}`}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Changes go live on gibbles.in as soon as you click Save.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-light-outline-variant px-gutter-lg py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSaveProduct()}
              disabled={savingProduct}
              className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-xs font-label text-label-md hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {savingProduct ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-md bg-light-secondary-container/35 border border-light-secondary-container px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          >
            {formError}
          </div>
        )}

        {/* Section 1: Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Product Name *
            </span>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="e.g. Organic Muslin Blanket"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Short Tagline (shown below title)
            </span>
            <input
              type="text"
              value={editing.subtitle}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              placeholder="e.g. 100% Organic Cotton • 0–6 Months"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Category
            </span>
            <select
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as ProductCategory })
              }
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Corner Badge
              </span>
              <select
                value={editing.badge || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    badge: (e.target.value || undefined) as ProductBadge | undefined,
                  })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {BADGE_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Sort Order
              </span>
              <input
                type="number"
                min={0}
                max={9999}
                value={editing.order}
                onChange={(e) =>
                  setEditing({ ...editing, order: Number(e.target.value) || 0 })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-gutter-lg rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
          <label className="inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md text-light-on-surface">
            <input
              type="checkbox"
              checked={editing.active !== false}
              onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
            />
            Visible on Storefront
          </label>
          <label className="inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md text-light-on-surface">
            <input
              type="checkbox"
              checked={Boolean(editing.isBestseller)}
              onChange={(e) => setEditing({ ...editing, isBestseller: e.target.checked })}
              className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
            />
            Feature on Homepage Bestsellers
          </label>
          <label className="inline-flex items-center gap-gutter-xs cursor-pointer font-label text-label-md text-light-on-surface">
            <input
              type="checkbox"
              checked={Boolean(editing.organic)}
              onChange={(e) => setEditing({ ...editing, organic: e.target.checked })}
              className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
            />
            100% Organic Cotton
          </label>
        </div>

        {/* Section 2: Sizes & Prices */}
        <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Sizes &amp; Prices ({storeSettings.currencySymbol} {storeSettings.currencyCode})
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                The first row&apos;s price is shown on the storefront cards.
              </p>
            </div>
            <button
              type="button"
              disabled={editing.sizes.length >= 10}
              onClick={() =>
                setEditing({
                  ...editing,
                  sizes: [
                    ...editing.sizes,
                    {
                      id: `size-${Date.now().toString(36)}`,
                      label: '',
                      price: editing.sizes[0]?.price || 0,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-primary hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              Add Size
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            {editing.sizes.map((size, idx) => (
              <div key={size.id} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={size.label}
                  onChange={(e) => {
                    const next = editing.sizes.map((s, i) =>
                      i === idx ? { ...s, label: e.target.value } : s
                    );
                    setEditing({ ...editing, sizes: next });
                  }}
                  placeholder='e.g. Crib (30" × 40")'
                  aria-label="Size label"
                  className="flex-1 rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                />
                <div className="flex items-center rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-sm py-gutter-sm w-32 shrink-0">
                  <span className="font-label text-label-md text-light-on-surface-variant mr-1">
                    {storeSettings.currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={size.price}
                    onChange={(e) => {
                      const next = editing.sizes.map((s, i) =>
                        i === idx ? { ...s, price: Number(e.target.value) } : s
                      );
                      setEditing({
                        ...editing,
                        sizes: next,
                        price: Number(next[0]?.price || 0),
                      });
                    }}
                    aria-label="Size price"
                    className="w-full bg-transparent font-body text-body-md text-light-on-surface focus:outline-none tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  disabled={editing.sizes.length <= 1}
                  onClick={() => {
                    const next = editing.sizes.filter((_, i) => i !== idx);
                    setEditing({
                      ...editing,
                      sizes: next,
                      price: Number(next[0]?.price || 0),
                    });
                  }}
                  aria-label="Remove size option"
                  className="p-2 text-light-on-surface-variant hover:text-light-error disabled:opacity-30 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Colors */}
        <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <h3 className="font-title text-title-md text-light-on-surface">
            Available Colors
          </h3>
          <div className="flex flex-wrap gap-gutter-xs">
            {editing.colors.map((color, idx) => (
              <span
                key={`${color}-${idx}`}
                className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface"
              >
                {color}
                {editing.colors.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        colors: editing.colors.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label={`Remove color ${color}`}
                    className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-gutter-sm max-w-md">
            <input
              type="text"
              value={newColorText}
              onChange={(e) => setNewColorText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const val = newColorText.trim();
                  if (val && editing.colors.length < 12) {
                    setEditing({ ...editing, colors: [...editing.colors, val] });
                    setNewColorText('');
                  }
                }
              }}
              placeholder="Add color (e.g. Dusty Rose)"
              className="flex-1 rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
            <button
              type="button"
              onClick={() => {
                const val = newColorText.trim();
                if (val && editing.colors.length < 12) {
                  setEditing({ ...editing, colors: [...editing.colors, val] });
                  setNewColorText('');
                }
              }}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-label text-label-md text-light-primary hover:bg-light-surface-container cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        {/* Section 4: Photos */}
        <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <h3 className="font-title text-title-md text-light-on-surface">
            Product Photos
          </h3>

          <PhotoOptimizer defaultPreset="product" onNotify={onNotify} />

          <div className="flex flex-col sm:flex-row gap-gutter-md items-start">
            <div className="w-24 h-24 rounded-md overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0">
              <ProductImage
                src={editing.image}
                alt={editing.name || 'Preview'}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 w-full flex flex-col gap-gutter-xs">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Main Photo Link (URL) *
                </span>
                <input
                  type="text"
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="/images/cloud-knit-blanket.jpg or https://..."
                  className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface"
                />
              </label>

              {editing.image.trim() && (
                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <a
                    href={normalizeImageUrl(editing.image)}
                    download={
                      normalizeImageUrl(editing.image).split('/').pop() ||
                      `${slugifyProductId(editing.name || 'sku')}-main.webp`
                    }
                    className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container px-gutter-sm py-1 font-label text-label-sm text-light-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">download</span>
                    Download Image
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = normalizeImageUrl(editing.image);
                      const shareUrl = raw.startsWith('http')
                        ? raw
                        : `${window.location.origin}${raw.startsWith('/') ? '' : '/'}${raw}`;
                      void navigator.clipboard?.writeText(shareUrl).then(
                        () => onNotify('Image link copied! Ready to paste or share.'),
                        () => onNotify(shareUrl)
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container px-gutter-sm py-1 font-label text-label-sm text-light-on-surface cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">link</span>
                    Copy Share Link
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-gutter-xs mt-1">
                <p className="font-label text-label-md text-light-on-surface-variant">
                  {groupLabel} photos (click to set as Main Photo):
                </p>
                {otherChoices.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllPhotos((prev) => !prev)}
                    className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    {showAllPhotos
                      ? `Show only ${groupLabel} photos`
                      : `Browse all (${otherChoices.length} more)`}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-gutter-xs">
                {visibleChoices.map((choice) => {
                  const isActive =
                    normalizeImageUrl(editing.image) === choice.url;
                  return (
                    <button
                      key={choice.url}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          image: choice.url,
                          gallery:
                            editing.gallery.length === 0
                              ? [{ src: choice.url, alt: editing.name || choice.label }]
                              : editing.gallery.map((g, i) =>
                                  i === 0 ? { src: choice.url, alt: g.alt } : g
                                ),
                        })
                      }
                      className={`group flex flex-col items-center gap-1 rounded-md p-1 border-2 cursor-pointer transition-colors ${
                        isActive
                          ? 'border-light-primary bg-light-surface-container-low'
                          : 'border-light-outline-variant hover:border-light-primary/60'
                      }`}
                      title={choice.label}
                    >
                      <span className="w-12 h-12 rounded overflow-hidden block">
                        <ProductImage
                          src={choice.url}
                          alt={choice.label}
                          className="w-full h-full object-cover"
                        />
                      </span>
                      <span className="font-label text-[10px] leading-tight text-light-on-surface-variant max-w-14 truncate">
                        {choice.label.replace(`${choice.group} `, '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Extra Gallery URLs */}
          <div className="flex flex-col gap-gutter-xs mt-2">
            <span className="font-label text-label-md text-light-on-surface">
              Gallery Photos (shown on Product Detail page, up to 6)
            </span>
            <div className="flex flex-wrap gap-gutter-sm">
              {editing.gallery.map((g, idx) => (
                <div
                  key={`${g.src}-${idx}`}
                  className="relative w-16 h-16 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low"
                >
                  <ProductImage src={g.src} alt={g.alt} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        gallery: editing.gallery.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove gallery photo"
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-light-on-surface/80 text-light-surface text-xs flex items-center justify-center cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            {quickAddChoices.length > 0 && editing.gallery.length < 6 && (
              <div className="flex flex-wrap items-center gap-gutter-xs mt-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Quick-add {groupLabel}:
                </span>
                {quickAddChoices.map((choice) => (
                  <button
                    key={choice.url}
                    type="button"
                    disabled={editing.gallery.length >= 6}
                    onClick={() =>
                      setEditing({
                        ...editing,
                        gallery: [
                          ...editing.gallery,
                          { src: choice.url, alt: `${editing.name || choice.label}` },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
                  >
                    + {choice.label.replace(`${choice.group} `, '')}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-gutter-sm max-w-lg mt-1">
              <input
                type="text"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Paste extra photo URL (https://...)"
                className="flex-1 rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface"
              />
              <button
                type="button"
                disabled={editing.gallery.length >= 6}
                onClick={() => {
                  const val = newGalleryUrl.trim();
                  if (val && editing.gallery.length < 6) {
                    setEditing({
                      ...editing,
                      gallery: [
                        ...editing.gallery,
                        { src: val, alt: `${editing.name || 'Product'} photo` },
                      ],
                    });
                    setNewGalleryUrl('');
                  }
                }}
                className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-label text-label-md text-light-primary hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
              >
                Add Photo
              </button>
            </div>

            <details className="mt-1 rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm">
              <summary className="cursor-pointer font-label text-label-md text-light-primary">
                Tip: How do I get a link for my own product photos?
              </summary>
              <p className="mt-gutter-xs font-body text-body-md text-light-on-surface-variant leading-relaxed">
                Upload your photo to a free image host like <strong>postimages.org</strong>,{' '}
                <strong>imgur.com</strong>, or <strong>cloudinary.com</strong>, copy the{' '}
                <strong>Direct Link</strong> (ending in <code>.jpg</code> or <code>.png</code>), and
                paste it above. Or upload your photos in our AI Studio chat anytime and I&apos;ll add them directly into your website files!
              </p>
            </details>
          </div>
        </div>

        {/* Section 5: Descriptions & Ratings */}
        <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Full Product Description
            </span>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Tell parents why this item is soft, safe, and wonderful..."
              className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md font-body text-body-md text-light-on-surface"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Materials &amp; Safety
              </span>
              <textarea
                rows={2}
                value={editing.materialsAndSafety}
                onChange={(e) =>
                  setEditing({ ...editing, materialsAndSafety: e.target.value })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md font-body text-body-md text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Care Instructions
              </span>
              <textarea
                rows={2}
                value={editing.careInstructions}
                onChange={(e) =>
                  setEditing({ ...editing, careInstructions: e.target.value })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 max-w-sm gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Star Rating (0–5)
              </span>
              <input
                type="number"
                min={0}
                max={5}
                step="0.1"
                value={editing.rating}
                onChange={(e) =>
                  setEditing({ ...editing, rating: Number(e.target.value) || 0 })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Review Count
              </span>
              <input
                type="number"
                min={0}
                max={100000}
                value={editing.reviewCount}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    reviewCount: Math.round(Number(e.target.value) || 0),
                  })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="rounded-full border border-light-outline-variant px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSaveProduct()}
            disabled={savingProduct}
            className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
          >
            {savingProduct ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Sub-navigation: Products vs Store Settings */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant p-1">
          <button
            type="button"
            onClick={() => setSection('products')}
            className={`rounded-full px-gutter-lg py-gutter-xs font-label text-label-md cursor-pointer transition-colors ${
              section === 'products'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Catalog Products ({dbProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('settings')}
            className={`rounded-full px-gutter-lg py-gutter-xs font-label text-label-md cursor-pointer transition-colors ${
              section === 'settings'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Currency, Banner &amp; Hero
          </button>
          <button
            type="button"
            onClick={() => setSection('policies')}
            className={`rounded-full px-gutter-lg py-gutter-xs font-label text-label-md cursor-pointer transition-colors ${
              section === 'policies'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            About &amp; Policies
          </button>
        </div>

        {section === 'products' && (
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md hover:bg-light-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            Add New Product
          </button>
        )}
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container text-light-on-error-container border border-light-error/30 px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
        >
          <p className="font-body text-body-md">{loadError}</p>
          <button
            type="button"
            onClick={() => void refreshProducts()}
            className="rounded-full bg-light-surface-container-lowest border border-light-error/40 px-gutter-md py-gutter-xs font-label text-label-md text-light-on-error-container cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {section === 'policies' ? (
        <PoliciesEditor
          storePolicies={storePolicies}
          onPoliciesChanged={onPoliciesChanged}
          onNotify={onNotify}
        />
      ) : section === 'settings' ? (
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Storefront Settings
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Switch currency (e.g. ₹ INR), change the top announcement banner, shipping rules, or homepage hero text &amp; photo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Currency
              </span>
              <select
                value={draftSettings.currencyCode}
                onChange={(e) => {
                  const chosen =
                    CURRENCY_OPTIONS.find((c) => c.code === e.target.value) ||
                    CURRENCY_OPTIONS[0];
                  setDraftSettings({
                    ...draftSettings,
                    currencyCode: chosen.code,
                    currencySymbol: chosen.symbol,
                  });
                }}
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Free Shipping Above ({draftSettings.currencySymbol})
              </span>
              <input
                type="number"
                min={0}
                value={draftSettings.freeShippingThreshold}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    freeShippingThreshold: Number(e.target.value) || 0,
                  })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Flat Shipping Fee ({draftSettings.currencySymbol})
              </span>
              <input
                type="number"
                min={0}
                value={draftSettings.flatShippingFee}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    flatShippingFee: Number(e.target.value) || 0,
                  })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Top Announcement Bar
              </span>
              <input
                type="text"
                value={draftSettings.announcementText}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, announcementText: e.target.value })
                }
                placeholder="e.g. Free shipping across India on orders over ₹999"
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Contact Email
              </span>
              <input
                type="email"
                value={draftSettings.contactEmail}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, contactEmail: e.target.value })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-md text-light-on-surface">
              Homepage Hero Banner
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Eyebrow Badge
                </span>
                <input
                  type="text"
                  value={draftSettings.heroBadge}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroBadge: e.target.value })
                  }
                  className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Hero Headline
                </span>
                <input
                  type="text"
                  value={draftSettings.heroTitle}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroTitle: e.target.value })
                  }
                  className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Hero Subtitle
              </span>
              <textarea
                rows={2}
                value={draftSettings.heroSubtitle}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroSubtitle: e.target.value })
                }
                className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md font-body text-body-md text-light-on-surface"
              />
            </label>

            <div className="flex flex-col sm:flex-row gap-gutter-md items-start">
              <div className="w-36 h-20 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0">
                <ProductImage
                  src={draftSettings.heroImageUrl}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="flex-1 w-full flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Hero Photo Link (URL)
                </span>
                <input
                  type="text"
                  value={draftSettings.heroImageUrl}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroImageUrl: e.target.value })
                  }
                  className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface"
                />
              </label>
            </div>

            <PhotoOptimizer defaultPreset="hero" onNotify={onNotify} />
          </div>

          <div className="flex justify-end border-t border-light-outline-variant pt-gutter-md">
            <button
              type="button"
              onClick={() => void handleSaveSettings()}
              disabled={savingSettings}
              className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? 'Saving Settings...' : 'Save Store Settings'}
            </button>
          </div>
        </section>
      ) : loading ? (
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Loading your products...
          </p>
        </div>
      ) : dbProducts.length === 0 ? (
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span
            className="material-symbols-outlined text-headline-lg text-light-primary"
            aria-hidden="true"
          >
            inventory_2
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Set up your editable product catalog
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-lg text-pretty">
            Right now your store is displaying the 6 built-in starter products. Click the button below once to copy them into your live database so you can freely edit names, prices, descriptions, sizes, colors, and photos.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleLoadStarters()}
              className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {seeding ? 'Loading...' : 'Load Starter 6 Products'}
            </button>
            <button
              type="button"
              onClick={openNewProduct}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xl py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              Add From Scratch
            </button>
          </div>
        </section>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {missingSwaddles.length > 0 && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <p className="font-title text-title-md text-light-on-surface">
                  {missingSwaddles.length} New Swaddle Wrapper{' '}
                  {missingSwaddles.length === 1 ? 'Listing' : 'Listings'} Ready
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Save Kishy, Bisket, Singhu, Jamblu, Moushi &amp; Bajroo swaddles to your editable catalog so you can update prices, colors, or photos anytime.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleAddSwaddleListings()}
                className="rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md hover:bg-light-primary-container cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {seeding
                  ? 'Saving...'
                  : `Add ${missingSwaddles.length} Swaddle Listings`}
              </button>
            </div>
          )}

          {/* Search filter */}
          <div className="flex items-center gap-gutter-sm max-w-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-lg py-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter your products..."
              className="w-full bg-transparent font-body text-body-md text-light-on-surface focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {filteredList.map((product) => {
              const isHidden = product.active === false;
              const isConfirmingDelete = confirmDeleteId === product.id;
              return (
                <article
                  key={product.id}
                  className={`rounded-lg border p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md ${
                    isHidden
                      ? 'bg-light-surface-container-low/70 border-light-outline-variant/70 opacity-80'
                      : 'bg-light-surface-container-lowest border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="w-16 h-16 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {product.name}
                        </h3>
                        {isHidden && (
                          <span className="rounded-full bg-light-surface-container-highest text-light-on-surface-variant px-gutter-sm py-0.5 font-label text-label-md">
                            Hidden
                          </span>
                        )}
                        {product.badge && (
                          <span className="rounded-full bg-light-secondary-container/60 text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-md">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant truncate">
                        {product.category} •{' '}
                        <span className="font-medium text-light-on-surface tabular-nums">
                          {formatMoney(product.price, storeSettings)}
                        </span>{' '}
                        • {product.sizes.length}{' '}
                        {product.sizes.length === 1 ? 'size' : 'sizes'} •{' '}
                        {product.colors.length}{' '}
                        {product.colors.length === 1 ? 'color' : 'colors'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                    {isConfirmingDelete ? (
                      <>
                        <span className="font-label text-label-md text-light-error mr-1">
                          Delete?
                        </span>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => void handleDelete(product)}
                          className="rounded-full bg-light-error text-white px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer disabled:opacity-50"
                        >
                          Yes, Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-light-primary-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            edit
                          </span>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(product)}
                          className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => void handleToggleVisible(product)}
                          className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
                        >
                          {isHidden ? 'Show' : 'Hide'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="w-8 h-8 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
