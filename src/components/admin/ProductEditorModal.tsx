import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Eye,
  Film,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Watch,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { STUDIO_MEDIA_PRESETS } from '../../data/catalog';
import {
  ExternalImagePreviewResult,
  getMediaStorageArchitecture,
  uploadDeviceImageFile,
  validateAndPreviewExternalImageUrl,
} from '../../services/mediaUpload';
import {
  Product,
  ProductCategory,
  ProductMedia,
  ProductSizeStock,
  ProductStatus,
} from '../../types/store';
import { formatNaira, formatVariantSize } from '../../utils/format';

interface ProductEditorModalProps {
  isOpen: boolean;
  initialProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product) => { ok: boolean; error?: string } | void;
}

const EU_SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46];
const WATCH_FIT_OPTIONS = [0, 40, 42, 44, 46];
const ANGLE_SUGGESTIONS = [
  'Main Front',
  'Side Profile',
  'Rear View',
  'Sole Detail',
  'Box & Packaging',
];

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  isOpen,
  initialProduct,
  onClose,
  onSave,
}) => {
  const { categories, manifestRecords } = useStore();
  const storageArch = useMemo(() => getMediaStorageArchitecture(), []);

  // View toggle: edit vs live customer preview before saving
  const [modalView, setModalView] = useState<'edit' | 'preview'>('edit');
  const [previewImgIdx, setPreviewImgIdx] = useState(0);

  // Core product fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Corporate Shoes');
  const [priceInput, setPriceInput] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState<string>('');
  const [material, setMaterial] = useState('');
  const [soleType, setSoleType] = useState('');
  const [colorway, setColorway] = useState('');
  const [description, setDescription] = useState('');
  const [notesText, setNotesText] = useState('');

  // Watch & Smartwatch optional attributes
  const [watchModel, setWatchModel] = useState('');
  const [watchCaseMaterial, setWatchCaseMaterial] = useState('');
  const [watchStrapMaterial, setWatchStrapMaterial] = useState('');
  const [watchDisplayType, setWatchDisplayType] = useState('');
  const [watchBatteryInfo, setWatchBatteryInfo] = useState('');

  // Media gallery & video
  const [images, setImages] = useState<ProductMedia[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoLabel, setVideoLabel] = useState('Studio 360° Video');

  // Device upload state
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [mediaError, setMediaError] = useState('');

  // Individual image replacement input ref
  const replaceFileInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);

  // "Upload Image Using Link" state
  const [linkInput, setLinkInput] = useState('');
  const [linkAngleLabel, setLinkAngleLabel] = useState('Main Front');
  const [linkChecking, setLinkChecking] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [pendingLinkPreview, setPendingLinkPreview] =
    useState<ExternalImagePreviewResult | null>(null);

  // Size & Stock state
  const [sizes, setSizes] = useState<ProductSizeStock[]>([]);
  const [stockInput, setStockInput] = useState<string>('');

  // Status flags
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [productStatus, setProductStatus] = useState<ProductStatus>('published');

  // Archive browser
  const [manifestOpen, setManifestOpen] = useState(false);
  const [manifestQuery, setManifestQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setModalView('edit');
    setPreviewImgIdx(0);
    setMediaError('');
    setUploadProgress(null);
    setUploadingCount(0);
    setLinkInput('');
    setLinkAngleLabel('Main Front');
    setLinkError('');
    setPendingLinkPreview(null);
    setReplacingIndex(null);

    if (initialProduct) {
      const isHorologyInitial =
        initialProduct.category === 'Watches' || initialProduct.category === 'Smartwatches';
      setName(initialProduct.name);
      setSku(initialProduct.sku);
      setBrand(initialProduct.brand);
      setCategory(initialProduct.category);
      setPriceInput(initialProduct.price > 0 ? String(initialProduct.price) : '');
      setCompareAtPrice(
        initialProduct.compareAtPrice ? String(initialProduct.compareAtPrice) : ''
      );
      setMaterial(initialProduct.material);
      setSoleType(initialProduct.soleType);
      setColorway(initialProduct.colorway);
      setWatchModel(initialProduct.watchSpecs?.model ?? '');
      setWatchCaseMaterial(
        initialProduct.watchSpecs?.caseMaterial ??
          (isHorologyInitial ? initialProduct.material : '')
      );
      setWatchStrapMaterial(
        initialProduct.watchSpecs?.strapMaterial ??
          (isHorologyInitial ? initialProduct.soleType : '')
      );
      setWatchDisplayType(initialProduct.watchSpecs?.displayType ?? '');
      setWatchBatteryInfo(initialProduct.watchSpecs?.batteryInfo ?? '');
      setDescription(initialProduct.description);
      setNotesText(initialProduct.craftsmanshipNotes.join('\n'));
      setImages(
        initialProduct.images.map((img, i) => ({
          ...img,
          isMain: img.isMain ?? i === 0,
          displayOrder: img.displayOrder ?? i + 1,
        }))
      );
      setVideoUrl(initialProduct.videoUrl ?? '');
      setVideoLabel(initialProduct.videoLabel ?? 'Studio 360° Video');
      setSizes(initialProduct.sizes);
      setStockInput(
        typeof initialProduct.stock === 'number' ? String(initialProduct.stock) : ''
      );
      setIsFeatured(Boolean(initialProduct.isFeatured));
      setIsNewArrival(initialProduct.isNewArrival);
      setIsBestSeller(initialProduct.isBestSeller);
      setProductStatus(
        initialProduct.status ?? (initialProduct.isActive ? 'published' : 'draft')
      );
    } else {
      setName('');
      setSku('');
      setBrand('');
      setCategory(categories[0]?.name ?? 'Corporate Shoes');
      setPriceInput('');
      setCompareAtPrice('');
      setMaterial('');
      setSoleType('');
      setColorway('');
      setWatchModel('');
      setWatchCaseMaterial('');
      setWatchStrapMaterial('');
      setWatchDisplayType('');
      setWatchBatteryInfo('');
      setDescription('');
      setNotesText('');
      setImages([]);
      setVideoUrl('');
      setVideoLabel('Studio 360° Video');
      setSizes([]);
      setStockInput('');
      setIsFeatured(false);
      setIsNewArrival(true);
      setIsBestSeller(false);
      setProductStatus('published');
    }
    setManifestOpen(false);
    setManifestQuery('');
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialProduct]);

  const filteredManifest = useMemo(() => {
    const q = manifestQuery.trim().toLowerCase();
    if (!q) return manifestRecords.slice(0, 24);
    return manifestRecords
      .filter(
        (m) =>
          m.originalFilename.toLowerCase().includes(q) ||
          m.productGrouping.toLowerCase().includes(q) ||
          m.assignedCategory.toLowerCase().includes(q) ||
          m.imageId.toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [manifestRecords, manifestQuery]);

  if (!isOpen) return null;

  const isWatch = category === 'Watches';
  const isSmartwatch = category === 'Smartwatches';
  const isHorology = isWatch || isSmartwatch;
  const isAccessory = category === 'Other Accessories';
  const isFootwear = !isHorology && !isAccessory;
  const isActive = productStatus === 'published';

  const normalizeMediaList = (list: ProductMedia[]): ProductMedia[] =>
    list.map((img, i) => ({
      ...img,
      isMain: i === 0,
      displayOrder: i + 1,
    }));

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    if (nextCategory === 'Watches' || nextCategory === 'Smartwatches') {
      // Do not keep EU shoe sizes when switching to Watches or Smartwatches
      if (sizes.some((s) => EU_SIZES.includes(s.size))) {
        const totalExisting = sizes.reduce((sum, s) => sum + s.stock, 0);
        setSizes([]);
        if (!stockInput.trim() && totalExisting > 0) {
          setStockInput(String(Math.min(20, totalExisting)));
        }
      }
    } else if (nextCategory !== 'Other Accessories') {
      // Clear watch-only size 0 variant if moving back to footwear
      if (sizes.some((s) => s.size === 0)) {
        setSizes([]);
      }
    }
  };

  // Device upload handler (Computer, Android gallery, iOS photo library)
  const handleDeviceFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setMediaError('');

    const fileList = Array.from(files);
    setUploadingCount(fileList.length);
    setUploadProgress(5);

    const addedMedia: ProductMedia[] = [];
    const errors: string[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      try {
        const uploaded = await uploadDeviceImageFile(file, (pct) => {
          const overall = Math.round(((i + pct / 100) / fileList.length) * 100);
          setUploadProgress(overall);
        });
        addedMedia.push({
          id: `img-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          url: uploaded.url,
          angleLabel:
            images.length === 0 && addedMedia.length === 0
              ? 'Main Front'
              : file.name.replace(/\.[^/.]+$/, '') || `Angle ${images.length + addedMedia.length + 1}`,
          mediaSource: uploaded.mediaSource,
          storageBacked: uploaded.storageBacked,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to upload ${file.name}.`);
      }
    }

    if (addedMedia.length > 0) {
      setImages((prev) => normalizeMediaList([...prev, ...addedMedia]));
    }
    if (errors.length > 0) {
      setMediaError(errors.join(' '));
    }

    setUploadProgress(null);
    setUploadingCount(0);
    e.target.value = '';
  };

  // Replace an existing gallery image in-place from device
  const handleTriggerReplaceImage = (idx: number) => {
    setReplacingIndex(idx);
    replaceFileInputRef.current?.click();
  };

  const handleReplaceFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetIdx = replacingIndex;
    e.target.value = '';
    setReplacingIndex(null);

    if (!file || targetIdx === null) return;
    setMediaError('');
    setUploadingCount(1);
    setUploadProgress(10);

    try {
      const uploaded = await uploadDeviceImageFile(file, (pct) => setUploadProgress(pct));
      setImages((prev) =>
        normalizeMediaList(
          prev.map((img, i) =>
            i === targetIdx
              ? {
                  ...img,
                  url: uploaded.url,
                  mediaSource: uploaded.mediaSource,
                  storageBacked: uploaded.storageBacked,
                }
              : img
          )
        )
      );
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Unable to replace image.');
    } finally {
      setUploadProgress(null);
      setUploadingCount(0);
    }
  };

  // "Upload Image Using Link" verification & preview flow
  const handleCheckImageLink = async () => {
    setLinkError('');
    setPendingLinkPreview(null);
    setLinkChecking(true);

    const result = await validateAndPreviewExternalImageUrl(linkInput);
    setLinkChecking(false);

    if (!result.valid || !result.normalizedUrl) {
      setLinkError(result.error || 'Invalid or inaccessible image link.');
      return;
    }

    setPendingLinkPreview(result);
  };

  const handleConfirmPendingLink = () => {
    if (!pendingLinkPreview?.valid || !pendingLinkPreview.normalizedUrl) return;
    setImages((prev) =>
      normalizeMediaList([
        ...prev,
        {
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: pendingLinkPreview.normalizedUrl!,
          angleLabel: linkAngleLabel.trim() || 'Alternate Angle',
          mediaSource: 'external-url',
          storageBacked: false,
        },
      ])
    );
    setLinkInput('');
    setPendingLinkPreview(null);
    setLinkError('');
  };

  const handleCancelPendingLink = () => {
    setPendingLinkPreview(null);
    setLinkError('');
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setVideoLabel(file.name.replace(/\.[^/.]+$/, ''));
    e.target.value = '';
  };

  const setMainImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(idx, 1);
      return normalizeMediaList([chosen, ...next]);
    });
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return normalizeMediaList(next);
    });
  };

  const toggleSize = (sz: number) => {
    setSizes((prev) => {
      const exists = prev.some((s) => s.size === sz);
      if (exists) {
        return prev.filter((s) => s.size !== sz);
      }
      return [...prev, { size: sz, stock: 4 }].sort((a, b) => a.size - b.size);
    });
  };

  const applyShoeSizePreset = (presetSizes: number[]) => {
    setSizes((prev) =>
      presetSizes.map((sz) => {
        const existing = prev.find((p) => p.size === sz);
        return existing ?? { size: sz, stock: 4 };
      })
    );
  };

  const updateSizeField = (
    sz: number,
    field: 'stock' | 'priceOverride',
    raw: string
  ) => {
    setSizes((prev) =>
      prev.map((s) => {
        if (s.size !== sz) return s;
        if (field === 'stock') {
          return { ...s, stock: Math.max(0, Number(raw) || 0) };
        }
        const num = Number(raw);
        return { ...s, priceOverride: raw.trim() === '' || num <= 0 ? undefined : num };
      })
    );
  };

  const price = Number(priceInput) || 0;
  const parsedComparePrice = Number(compareAtPrice);
  const hasValidDiscount = compareAtPrice.trim() !== '' && parsedComparePrice > price;
  const discountPercentage = hasValidDiscount
    ? Math.round(((parsedComparePrice - price) / parsedComparePrice) * 100)
    : 0;

  const parsedStandaloneStock =
    sizes.length === 0 && stockInput.trim() !== ''
      ? Math.max(0, Math.round(Number(stockInput) || 0))
      : undefined;

  const totalUnitsConfigured =
    sizes.length > 0
      ? sizes.reduce((sum, s) => sum + s.stock, 0)
      : parsedStandaloneStock ?? 0;

  const validateBeforeSaveOrPreview = (): boolean => {
    if (!name.trim() || !category.trim() || price <= 0) {
      setError('Product name, category, and a valid selling price (₦) are required.');
      return false;
    }
    if (images.length === 0) {
      setError('Please upload or link at least one product photograph.');
      return false;
    }
    setError('');
    return true;
  };

  const buildSavedProduct = (): Product => {
    const resolvedMaterial = isHorology
      ? watchCaseMaterial.trim() || material.trim()
      : material.trim();
    const resolvedSoleOrStrap = isHorology
      ? watchStrapMaterial.trim() || soleType.trim()
      : soleType.trim();

    const hasWatchSpecs =
      isHorology &&
      Boolean(
        watchModel.trim() ||
          watchCaseMaterial.trim() ||
          watchStrapMaterial.trim() ||
          watchDisplayType.trim() ||
          watchBatteryInfo.trim()
      );

    return {
      id: initialProduct?.id ?? `sl-${Date.now()}`,
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      brand: brand.trim(),
      category: category.trim(),
      price: Math.round(price),
      compareAtPrice: hasValidDiscount ? Math.round(parsedComparePrice) : undefined,
      description: description.trim(),
      craftsmanshipNotes: notesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      material: resolvedMaterial,
      soleType: resolvedSoleOrStrap,
      colorway: colorway.trim(),
      watchSpecs: hasWatchSpecs
        ? {
            model: watchModel.trim() || undefined,
            caseMaterial: watchCaseMaterial.trim() || undefined,
            strapMaterial: watchStrapMaterial.trim() || undefined,
            displayType: watchDisplayType.trim() || undefined,
            batteryInfo: watchBatteryInfo.trim() || undefined,
          }
        : undefined,
      images: normalizeMediaList(images),
      videoUrl: videoUrl.trim() || undefined,
      videoLabel: videoLabel.trim() || undefined,
      sizes: [...sizes].sort((a, b) => a.size - b.size),
      stock: parsedStandaloneStock,
      status: productStatus,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isActive,
      reviewStatus: isActive ? 'approved' : initialProduct?.reviewStatus ?? 'review_required',
      reviewIssues: isActive ? undefined : initialProduct?.reviewIssues,
      createdAt: initialProduct?.createdAt ?? new Date().toISOString(),
    };
  };

  const handleSaveProduct = () => {
    if (!validateBeforeSaveOrPreview()) {
      setModalView('edit');
      return;
    }
    const result = onSave(buildSavedProduct());
    if (result && !result.ok) {
      setError(result.error || 'Unable to save product.');
      setModalView('edit');
      return;
    }
    onClose();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveProduct();
  };

  const handleOpenPreview = () => {
    if (!validateBeforeSaveOrPreview()) return;
    setPreviewImgIdx(0);
    setModalView('preview');
  };

  const normalizedGallery = normalizeMediaList(images);
  const previewPrimaryImage = normalizedGallery[previewImgIdx] ?? normalizedGallery[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={initialProduct ? `Edit ${initialProduct.name}` : 'Add New Product'}
    >
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-5xl bg-[#111216] border border-white/15 text-[#F5F2EC] max-h-[94vh] overflow-y-auto shadow-2xl">
        {/* Hidden single-file replacement input */}
        <input
          ref={replaceFileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={handleReplaceFileSelected}
          className="hidden"
        />

        {/* Modal Top Header */}
        <div className="sticky top-0 z-20 px-4 sm:px-6 py-4 bg-[#111216]/95 backdrop-blur-md border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#C9A86A]">
              Catalog Management
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              {initialProduct ? `Edit: ${initialProduct.name}` : 'Add New Collection Piece'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-white/15 bg-[#0A0A0B] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setModalView('edit')}
                className={`h-8 px-3 inline-flex items-center gap-1.5 transition-colors ${
                  modalView === 'edit'
                    ? 'bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                    : 'text-[#BDB7AB] hover:text-white'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>
              <button
                type="button"
                onClick={handleOpenPreview}
                className={`h-8 px-3 inline-flex items-center gap-1.5 transition-colors ${
                  modalView === 'preview'
                    ? 'bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                    : 'text-[#BDB7AB] hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Product</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 border border-white/10 hover:border-[#C9A86A] flex items-center justify-center text-[#D7D2C8]"
              aria-label="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PREVIEW STEP */}
        {modalView === 'preview' ? (
          <div className="p-5 sm:p-8 space-y-8">
            <div className="p-3.5 bg-[#17181E] border border-[#C9A86A]/35 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#E2C994]">
                Customer Preview — Review imagery, pricing, category, and stock before saving.
              </span>
              <button
                type="button"
                onClick={() => setModalView('edit')}
                className="underline text-[#D7D2C8] hover:text-[#C9A86A]"
              >
                Return to Editor
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Preview Left: Main Image + Additional Gallery */}
              <div className="lg:col-span-6 space-y-3">
                <div className="aspect-[4/3] bg-[#0A0A0B] border border-white/10 overflow-hidden relative">
                  {previewPrimaryImage ? (
                    <img
                      src={previewPrimaryImage.url}
                      alt={name || 'Product preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#8E897F]">
                      No image selected
                    </div>
                  )}
                  {previewPrimaryImage && (
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#0A0A0B]/85 border border-white/15 text-[11px] uppercase tracking-wider text-[#E7E3DA]">
                      {previewImgIdx === 0 ? 'Main Image' : `#${previewImgIdx + 1}`} ·{' '}
                      {previewPrimaryImage.angleLabel}
                    </span>
                  )}
                </div>

                {normalizedGallery.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {normalizedGallery.map((img, i) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setPreviewImgIdx(i)}
                        className={`w-20 h-16 border overflow-hidden ${
                          previewImgIdx === i
                            ? 'border-[#C9A86A] ring-1 ring-[#C9A86A]'
                            : 'border-white/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.angleLabel}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {videoUrl && (
                  <div className="flex items-center gap-2 text-xs text-[#C9A86A]">
                    <Film className="w-4 h-4" />
                    <span>Video attached: {videoLabel || 'Studio 360° Video'}</span>
                  </div>
                )}
              </div>

              {/* Preview Right: Metadata, Description, Sizes & Stock */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#C9A86A]">
                    {brand.trim() && (
                      <>
                        <span>{brand.trim()}</span>
                        <span>·</span>
                      </>
                    )}
                    <span>{category}</span>
                    {sku.trim() && (
                      <>
                        <span>·</span>
                        <span className="font-mono text-[#9C978E]">{sku.trim().toUpperCase()}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-[#F5F2EC]">
                    {name || 'Untitled Product'}
                  </h3>
                  {colorway.trim() && <p className="text-xs text-[#9C978E]">{colorway.trim()}</p>}
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-mono tabular-nums font-semibold text-[#F5F2EC]">
                    {formatNaira(price)}
                  </span>
                  {hasValidDiscount && (
                    <>
                      <span className="text-sm font-mono tabular-nums text-[#7D786F] line-through">
                        {formatNaira(parsedComparePrice)}
                      </span>
                      <span className="text-xs font-mono text-emerald-400">
                        -{discountPercentage}%
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                  <span
                    className={`px-2 py-0.5 border ${
                      productStatus === 'published'
                        ? 'border-emerald-500/40 text-emerald-400'
                        : productStatus === 'archived'
                        ? 'border-white/20 text-[#9C978E]'
                        : 'border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {productStatus === 'published'
                      ? 'Published'
                      : productStatus === 'archived'
                      ? 'Archived'
                      : 'Draft'}
                  </span>
                  {isFeatured && (
                    <span className="px-2 py-0.5 border border-[#C9A86A]/40 text-[#E2C994]">
                      Featured
                    </span>
                  )}
                  {isNewArrival && (
                    <span className="px-2 py-0.5 border border-white/15 text-[#D7D2C8]">
                      New Arrival
                    </span>
                  )}
                  {isBestSeller && (
                    <span className="px-2 py-0.5 border border-white/15 text-[#D7D2C8]">
                      Best Seller
                    </span>
                  )}
                </div>

                {description.trim() && (
                  <p className="text-sm text-[#C7C1B5] leading-relaxed">{description.trim()}</p>
                )}

                {(() => {
                  const previewSpecs: Array<{ label: string; value: string; full?: boolean }> = [];
                  if (isHorology && watchModel.trim()) {
                    previewSpecs.push({ label: 'Model', value: watchModel.trim(), full: true });
                  }
                  if (isSmartwatch && watchDisplayType.trim()) {
                    previewSpecs.push({ label: 'Display Type', value: watchDisplayType.trim() });
                  }
                  const matVal = isHorology ? watchCaseMaterial.trim() || material.trim() : material.trim();
                  if (matVal) {
                    previewSpecs.push({
                      label: isHorology ? 'Case Material' : 'Upper Material',
                      value: matVal,
                    });
                  }
                  const strapOrSoleVal = isHorology
                    ? watchStrapMaterial.trim() || soleType.trim()
                    : soleType.trim();
                  if (strapOrSoleVal) {
                    previewSpecs.push({
                      label: isHorology ? 'Strap Material' : 'Sole Type',
                      value: strapOrSoleVal,
                    });
                  }
                  if (isSmartwatch && watchBatteryInfo.trim()) {
                    previewSpecs.push({
                      label: 'Battery Information',
                      value: watchBatteryInfo.trim(),
                      full: true,
                    });
                  }
                  if (previewSpecs.length === 0) return null;
                  return (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {previewSpecs.map((spec) => (
                        <div
                          key={spec.label}
                          className={`${spec.full ? 'col-span-2 ' : ''}p-3 bg-[#0A0A0B] border border-white/10`}
                        >
                          <span className="block text-[10px] uppercase tracking-wider text-[#8E897F]">
                            {spec.label}
                          </span>
                          <span className="mt-1 block font-medium text-[#F5F2EC]">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {(sizes.length > 0 || parsedStandaloneStock !== undefined) && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="uppercase tracking-[0.14em] text-[#8E897F]">
                        {sizes.length > 0
                          ? isHorology
                            ? 'Watch Stock Configuration'
                            : 'Configured Sizes & Stock'
                          : 'Available Stock'}
                      </span>
                      <span className="font-mono tabular-nums text-[#E2C994]">
                        {totalUnitsConfigured} total {isHorology ? 'units' : 'items'}
                      </span>
                    </div>
                    {sizes.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {sizes.map((s) => (
                          <div
                            key={s.size}
                            className="p-2 bg-[#0A0A0B] border border-white/10 text-xs flex items-center justify-between font-mono tabular-nums"
                          >
                            <span className="text-[#F5F2EC]">
                              {formatVariantSize(s.size, category)}
                            </span>
                            <span className={s.stock > 0 ? 'text-emerald-400' : 'text-red-400'}>
                              ×{s.stock}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="h-11 px-6 border border-white/15 hover:border-white/30 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setModalView('edit')}
                className="h-11 px-6 border border-[#C9A86A]/45 text-[#E2C994] hover:border-[#C9A86A] text-xs font-medium"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleSaveProduct}
                className="h-11 px-7 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Save Product
              </button>
            </div>
          </div>
        ) : (
          /* EDIT FORM VIEW */
          <form onSubmit={handleFormSubmit} className="p-4 sm:p-6 space-y-7">
            {initialProduct?.reviewStatus === 'review_required' && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold uppercase tracking-wider text-amber-300">
                    Held for Administrator Review
                  </p>
                  {initialProduct.reviewIssues?.map((issue, idx) => (
                    <p key={idx}>• {issue}</p>
                  ))}
                  <p className="text-[#D7D2C8]/80 pt-1">
                    Verify name, category, and media below, then check &ldquo;Published in
                    Storefront&rdquo; to publish.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {error}
              </div>
            )}

            {/* 1. Core Identity, Category & Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Product Name <span className="text-[#C9A86A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    isSmartwatch
                      ? 'e.g. Series 10 AMOLED Smartwatch Collector Edition'
                      : isWatch
                      ? 'e.g. Tissot PRX Integrated Steel Chronograph'
                      : 'e.g. Executive Oxford Calfskin'
                  }
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">SKU (Optional)</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. SL-CRP-101"
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono uppercase focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Collection / Category <span className="text-[#C9A86A]">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">Brand (Optional)</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder={
                    isSmartwatch
                      ? 'e.g. Apple / Samsung / Sage Curated'
                      : isWatch
                      ? 'e.g. Tissot / Citizen / Reward'
                      : 'Optional brand name'
                  }
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">Colour / Finish (Optional)</label>
                <input
                  type="text"
                  value={colorway}
                  onChange={(e) => setColorway(e.target.value)}
                  placeholder="Optional colour or finish"
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Selling Price (NGN ₦) <span className="text-[#C9A86A]">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder="e.g. 165000"
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono tabular-nums focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Original Price / Before Discount (Optional ₦)
                </label>
                <input
                  type="number"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="Optional strikethrough price"
                  className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono tabular-nums focus:outline-none focus:border-[#C9A86A]"
                />
                {hasValidDiscount && (
                  <p className="text-[11px] text-emerald-400 font-mono">
                    Discount active: {discountPercentage}% off original{' '}
                    {formatNaira(parsedComparePrice)}
                  </p>
                )}
              </div>

              {isHorology ? (
                <div className="space-y-1.5">
                  <label className="block text-xs text-[#A6A197]">Model (Optional)</label>
                  <input
                    type="text"
                    value={watchModel}
                    onChange={(e) => setWatchModel(e.target.value)}
                    placeholder={
                      isSmartwatch ? 'e.g. Series 10 Ultra / 46mm' : 'e.g. PRX Chronograph 40mm'
                    }
                    className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs text-[#A6A197]">
                    Upper / Primary Material (Optional)
                  </label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="Optional material"
                    className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              )}
            </div>

            {/* Category-Specific Optional Attributes */}
            {isSmartwatch ? (
              <div className="p-4 bg-[#0B0C10] border border-[#C9A86A]/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E2C994]">
                  <Watch className="w-4 h-4" />
                  <span>Smartwatch Attributes (All Optional)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Display Type</label>
                    <input
                      type="text"
                      value={watchDisplayType}
                      onChange={(e) => setWatchDisplayType(e.target.value)}
                      placeholder="e.g. AMOLED Always-On"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Strap Material</label>
                    <input
                      type="text"
                      value={watchStrapMaterial}
                      onChange={(e) => setWatchStrapMaterial(e.target.value)}
                      placeholder="e.g. Fluoroelastomer / Milanese"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Case Material</label>
                    <input
                      type="text"
                      value={watchCaseMaterial}
                      onChange={(e) => setWatchCaseMaterial(e.target.value)}
                      placeholder="e.g. Brushed Alloy / Titanium"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Battery Information</label>
                    <input
                      type="text"
                      value={watchBatteryInfo}
                      onChange={(e) => setWatchBatteryInfo(e.target.value)}
                      placeholder="e.g. 5–7 days · Wireless puck"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>
              </div>
            ) : isWatch ? (
              <div className="p-4 bg-[#0B0C10] border border-[#C9A86A]/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E2C994]">
                  <Watch className="w-4 h-4" />
                  <span>Watch Collection Attributes (Optional)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Case Material</label>
                    <input
                      type="text"
                      value={watchCaseMaterial}
                      onChange={(e) => setWatchCaseMaterial(e.target.value)}
                      placeholder="e.g. 316L Stainless Steel"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Strap Material</label>
                    <input
                      type="text"
                      value={watchStrapMaterial}
                      onChange={(e) => setWatchStrapMaterial(e.target.value)}
                      placeholder="e.g. Integrated Steel Bracelet / Leather"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs text-[#A6A197]">
                    Sole / Construction Type (Optional)
                  </label>
                  <input
                    type="text"
                    value={soleType}
                    onChange={(e) => setSoleType(e.target.value)}
                    placeholder="Optional sole or construction"
                    className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>
            )}

            {/* Description & Craftsmanship Notes (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Product Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional product description..."
                  className="w-full p-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs text-[#A6A197]">
                  Craftsmanship Specs / Highlights (Optional, one per line)
                </label>
                <textarea
                  rows={3}
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  placeholder="Optional craftsmanship notes (one per line)..."
                  className="w-full p-3 bg-[#0A0A0B] border border-white/15 text-sm focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>

            {/* Visibility Status & Merchandising Flags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-3 px-4 bg-[#0B0B0D] border border-white/10 text-xs items-center">
              <div className="space-y-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#A6A197]">
                  Publication Status
                </label>
                <select
                  value={productStatus}
                  onChange={(e) => setProductStatus(e.target.value as ProductStatus)}
                  aria-label="Publication Status"
                  className="w-full h-9 px-2.5 bg-[#141519] border border-white/15 text-xs text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                >
                  <option value="published">Published (Live in Storefront)</option>
                  <option value="draft">Draft (Hidden from Storefront)</option>
                  <option value="archived">Archived (Hidden from Storefront)</option>
                </select>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer pt-3 sm:pt-0">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-[#C9A86A]"
                />
                <span>Featured Product</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="accent-[#C9A86A]"
                />
                <span>New Arrival</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="accent-[#C9A86A]"
                />
                <span>Best Seller</span>
              </label>
            </div>

            {/* IMAGE MANAGEMENT SECTION */}
            <div className="space-y-5 pt-3 border-t border-white/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F2EC]">
                    Product Image Gallery (Device Upload, HTTPS Link &amp; Archive)
                  </h3>
                  <p className="text-xs text-[#8E897F]">
                    Upload multiple photos from computer, Android gallery, or iPhone photo library
                    (JPG, JPEG, PNG, WEBP up to 8 MB each). Position #1 is the primary image.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManifestOpen((o) => !o)}
                    className="h-9 px-3.5 border border-white/20 hover:border-[#C9A86A] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Images className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span>Owner Archive (111)</span>
                    {manifestOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <label className="h-9 px-4 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>Upload from Device</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      multiple
                      onChange={handleDeviceFilesUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Storage Architecture Transparency Notice */}
              <div className="p-3 bg-[#0B0C10] border border-white/10 flex items-start gap-2.5 text-xs text-[#BDB7AB]">
                <Database className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#E2C994]">
                    Storage Mode:{' '}
                    {storageArch.mode === 'supabase-storage'
                      ? 'Supabase Storage Ready'
                      : 'Browser Preview Staging'}
                  </span>
                  <span className="mx-1.5 text-white/30">·</span>
                  <span>{storageArch.summary}</span>
                </div>
              </div>

              {/* Upload Progress & Validation Errors */}
              {uploadProgress !== null && (
                <div className="p-3 bg-[#15161B] border border-[#C9A86A]/40 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#E2C994]">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Processing {uploadingCount} image{uploadingCount === 1 ? '' : 's'}...
                    </span>
                    <span className="font-mono tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#0A0A0B] overflow-hidden">
                    <div
                      className="h-full bg-[#C9A86A] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {mediaError && (
                <div className="p-3 bg-red-500/10 border border-red-500/35 text-xs text-red-300 flex items-start justify-between gap-3">
                  <span>{mediaError}</span>
                  <button
                    type="button"
                    onClick={() => setMediaError('')}
                    className="text-red-200 underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Owner Archive Drawer */}
              {manifestOpen && (
                <div className="p-4 bg-[#0B0B0E] border border-[#C9A86A]/35 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      placeholder="Filter 111 owner assets by filename, shoe, or category..."
                      value={manifestQuery}
                      onChange={(e) => setManifestQuery(e.target.value)}
                      className="flex-1 h-9 px-3 bg-[#141418] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                    />
                    <span className="text-[11px] font-mono text-[#9C978E]">
                      Showing {filteredManifest.length} of {manifestRecords.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
                    {filteredManifest.map((rec) => (
                      <button
                        key={rec.imageId}
                        type="button"
                        onClick={() =>
                          setImages((prev) =>
                            normalizeMediaList([
                              ...prev,
                              {
                                id: `img-${Date.now()}-${rec.imageId}`,
                                imageId: rec.imageId,
                                url: rec.assetPath,
                                angleLabel: rec.productGrouping,
                                mediaSource: 'owner-asset',
                                storageBacked: true,
                              },
                            ])
                          )
                        }
                        className="group text-left bg-[#141418] border border-white/10 hover:border-[#C9A86A] p-1.5 space-y-1"
                      >
                        <div className="aspect-[4/3] bg-black overflow-hidden">
                          <img
                            src={rec.assetPath}
                            alt={rec.originalFilename}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-[10px] text-[#E2C994] font-mono truncate">
                          {rec.imageId}
                        </p>
                        <p className="text-[10px] text-[#A6A197] truncate">
                          {rec.productGrouping}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Studio Quick Presets */}
              <div className="flex flex-wrap items-center gap-2">
                {STUDIO_MEDIA_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setImages((prev) =>
                        normalizeMediaList([
                          ...prev,
                          {
                            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                            url: preset.url,
                            angleLabel: preset.label,
                            mediaSource: 'owner-asset',
                            storageBacked: true,
                          },
                        ])
                      )
                    }
                    className="px-2.5 py-1 text-[11px] bg-[#18181D] border border-white/10 hover:border-[#C9A86A] text-[#D7D2C8]"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>

              {/* Upload Image Using Link Workflow */}
              <div className="p-4 bg-[#0B0C10] border border-white/12 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F2EC]">
                    <Link2 className="w-4 h-4 text-[#C9A86A]" />
                    <span>Upload Image Using Link</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#8E897F]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span>HTTPS verified · Private networks blocked</span>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    placeholder="https://cdn.example.com/product-angle.jpg"
                    value={linkInput}
                    onChange={(e) => {
                      setLinkInput(e.target.value);
                      if (linkError) setLinkError('');
                      if (pendingLinkPreview) setPendingLinkPreview(null);
                    }}
                    className="flex-1 h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                  />
                  <select
                    value={linkAngleLabel}
                    onChange={(e) => setLinkAngleLabel(e.target.value)}
                    aria-label="Angle label for image link"
                    className="sm:w-44 h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                  >
                    {ANGLE_SUGGESTIONS.map((angle) => (
                      <option key={angle} value={angle}>
                        {angle}
                      </option>
                    ))}
                    <option value="Detail View">Detail View</option>
                  </select>
                  <button
                    type="button"
                    disabled={linkChecking || !linkInput.trim()}
                    onClick={handleCheckImageLink}
                    className="h-9 px-4 bg-white/10 hover:bg-[#C9A86A] hover:text-[#0A0A0B] disabled:opacity-45 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {linkChecking ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying Link...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Preview Image Link</span>
                      </>
                    )}
                  </button>
                </div>

                {linkError && (
                  <p className="p-2.5 bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                    {linkError}
                  </p>
                )}

                {pendingLinkPreview?.valid && pendingLinkPreview.normalizedUrl && (
                  <div className="p-3 bg-[#14151B] border border-[#C9A86A]/45 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-28 aspect-[4/3] bg-black border border-white/10 overflow-hidden shrink-0">
                      <img
                        src={pendingLinkPreview.normalizedUrl}
                        alt="Verified external image preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Image Verified ({pendingLinkPreview.width} × {pendingLinkPreview.height}px
                          {pendingLinkPreview.contentType
                            ? ` · ${pendingLinkPreview.contentType}`
                            : ''}
                          )
                        </span>
                      </p>
                      <p className="text-[11px] text-[#A6A197] truncate">
                        {pendingLinkPreview.normalizedUrl}
                      </p>
                      <p className="text-[11px] text-[#8E897F]">
                        Angle: <strong className="text-[#E2C994]">{linkAngleLabel}</strong> · Saved
                        as verified external URL reference until server-side import.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCancelPendingLink}
                        className="h-9 px-3 border border-white/15 hover:border-white/30 text-xs text-[#D7D2C8]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmPendingLink}
                        className="h-9 px-4 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm Image</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Gallery Cards Grid */}
              {images.length === 0 ? (
                <div className="p-8 bg-[#0A0A0B] border border-dashed border-white/20 text-center space-y-2">
                  <Upload className="w-6 h-6 text-[#C9A86A] mx-auto" />
                  <p className="text-sm font-medium text-[#F5F2EC]">
                    No product photographs attached yet
                  </p>
                  <p className="text-xs text-[#8E897F]">
                    Upload photographs from your device, paste a verified HTTPS image link, or pick
                    from the Owner Archive above.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className={`bg-[#0A0A0B] border p-2.5 space-y-2 ${
                        idx === 0 ? 'border-[#C9A86A]' : 'border-white/12'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-[#16161A] overflow-hidden">
                        <img
                          src={img.url}
                          alt={img.angleLabel}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-mono uppercase ${
                            idx === 0
                              ? 'bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                              : 'bg-black/75 text-[#D7D2C8]'
                          }`}
                        >
                          {idx === 0 ? 'Main #1' : `#${idx + 1}`}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <input
                          type="text"
                          value={img.angleLabel}
                          onChange={(e) =>
                            setImages((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, angleLabel: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Angle label"
                          className="w-full bg-transparent border-b border-white/10 text-[11px] text-[#D7D2C8] pb-0.5 focus:outline-none focus:border-[#C9A86A]"
                        />
                        <p className="text-[10px] text-[#7D786F] truncate">
                          {img.mediaSource === 'device-upload'
                            ? 'Browser preview upload'
                            : img.mediaSource === 'external-url'
                            ? 'Verified HTTPS link'
                            : 'Project archive asset'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1 pt-1.5 border-t border-white/8">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            className="p-1 border border-white/10 text-[#A6A197] hover:text-white disabled:opacity-30"
                            aria-label="Move image left"
                            title="Move left"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            className="p-1 border border-white/10 text-[#A6A197] hover:text-white disabled:opacity-30"
                            aria-label="Move image right"
                            title="Move right"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTriggerReplaceImage(idx)}
                            className="p-1 border border-white/10 text-[#A6A197] hover:text-[#E2C994] hover:border-[#C9A86A]/50"
                            aria-label={`Replace image ${idx + 1}`}
                            title="Replace photo from device"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => setMainImage(idx)}
                              className="px-1.5 py-0.5 text-[10px] border border-[#C9A86A]/40 text-[#E2C994] hover:bg-[#C9A86A] hover:text-[#0A0A0B] inline-flex items-center gap-1"
                              title="Set as Main Display Image"
                            >
                              <Star className="w-2.5 h-2.5" />
                              <span>Main</span>
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) =>
                              normalizeMediaList(prev.filter((_, i) => i !== idx))
                            )
                          }
                          className="p-1 text-[#8E897F] hover:text-red-400"
                          aria-label="Remove image"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Video Upload / URL */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5F2EC]">
                    Product Video (Optional)
                  </h3>
                  <p className="text-xs text-[#8E897F]">
                    Upload an MP4/WebM clip or attach a hosted video URL for the product modal.
                  </p>
                </div>
                <label className="h-9 px-4 border border-[#C9A86A]/50 hover:bg-[#C9A86A]/15 text-[#E2C994] text-xs font-medium inline-flex items-center gap-2 cursor-pointer">
                  <Film className="w-4 h-4" />
                  <span>Upload Video</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Video URL (e.g. https://...mp4)"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                />
                <input
                  type="text"
                  placeholder="Video tab label"
                  value={videoLabel}
                  onChange={(e) => setVideoLabel(e.target.value)}
                  className="h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              {videoUrl && (
                <div className="flex items-center gap-4 p-3 bg-[#0A0A0B] border border-white/10">
                  <video src={videoUrl} controls className="w-40 h-24 bg-black object-cover" />
                  <button
                    type="button"
                    onClick={() => setVideoUrl('')}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove Video
                  </button>
                </div>
              )}
            </div>

            {/* Shoe Sizes OR Horology / Optional Stock Management */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              {isHorology ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#F5F2EC]">
                        {isSmartwatch
                          ? 'Smartwatch Stock & Optional Case Sizing'
                          : 'Watch Stock Quantity & Optional Case Sizing'}
                      </h3>
                      <p className="text-xs text-[#8E897F]">
                        EU shoe sizes are never required here. Set overall stock below or enable
                        case diameter variants.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WATCH_FIT_OPTIONS.map((sz) => {
                      const active = sizes.some((s) => s.size === sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`h-9 px-3.5 text-xs font-mono border transition-colors ${
                            active
                              ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                              : 'border-white/15 bg-[#0A0A0B] text-[#9C978E]'
                          }`}
                        >
                          {formatVariantSize(sz, category)}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#F5F2EC]">
                        {isFootwear
                          ? 'Available Shoe Sizes (EU 38–46 & Optional)'
                          : 'Sizes & Stock Quantity (Optional)'}
                      </h3>
                      <p className="text-xs text-[#8E897F]">
                        Select available sizes if applicable, or leave unselected for unsized items.
                      </p>
                    </div>
                    {isFootwear && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => applyShoeSizePreset([38, 39, 40, 41, 42, 43, 44, 45, 46])}
                          className="px-2.5 py-1 bg-[#18181D] border border-white/12 hover:border-[#C9A86A]"
                        >
                          38–46
                        </button>
                        <button
                          type="button"
                          onClick={() => applyShoeSizePreset([40, 41, 42, 43, 44, 45, 46])}
                          className="px-2.5 py-1 bg-[#18181D] border border-white/12 hover:border-[#C9A86A]"
                        >
                          40–46
                        </button>
                        <button
                          type="button"
                          onClick={() => applyShoeSizePreset([38, 39, 40, 41])}
                          className="px-2.5 py-1 bg-[#18181D] border border-white/12 hover:border-[#C9A86A]"
                        >
                          38–41
                        </button>
                        <button
                          type="button"
                          onClick={() => setSizes([])}
                          className="px-2.5 py-1 bg-[#18181D] border border-white/12 hover:border-red-400 text-[#9C978E]"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(isAccessory ? [0, ...EU_SIZES] : EU_SIZES).map((sz) => {
                      const active = sizes.some((s) => s.size === sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          className={`h-9 px-3.5 text-xs font-mono border transition-colors ${
                            active
                              ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                              : 'border-white/15 bg-[#0A0A0B] text-[#9C978E]'
                          }`}
                        >
                          {formatVariantSize(sz, category)}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {sizes.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">
                      Stock Quantity (Optional — when no size variants are selected)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={stockInput}
                      onChange={(e) => setStockInput(e.target.value)}
                      placeholder="Leave blank if not tracked"
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono tabular-nums focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {sizes.map((s) => (
                    <div
                      key={s.size}
                      className="p-3 bg-[#0A0A0B] border border-white/10 flex items-center gap-3"
                    >
                      <span className="font-mono text-xs font-semibold text-[#E2C994] min-w-[72px]">
                        {formatVariantSize(s.size, category)}
                      </span>
                      <div className="flex-1">
                        <label className="block text-[10px] text-[#8E897F]">Stock Qty</label>
                        <input
                          type="number"
                          min={0}
                          value={s.stock}
                          onChange={(e) => updateSizeField(s.size, 'stock', e.target.value)}
                          className="w-full h-8 px-2 bg-[#16161A] border border-white/10 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[10px] text-[#8E897F]">Price Override</label>
                        <input
                          type="number"
                          placeholder={String(price || '')}
                          value={s.priceOverride ?? ''}
                          onChange={(e) =>
                            updateSizeField(s.size, 'priceOverride', e.target.value)
                          }
                          className="w-full h-8 px-2 bg-[#16161A] border border-white/10 text-xs font-mono tabular-nums"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleOpenPreview}
                className="h-11 px-5 border border-[#C9A86A]/50 text-[#E2C994] hover:border-[#C9A86A] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>Preview Product</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 px-6 border border-white/15 hover:border-white/30 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 px-7 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  {initialProduct ? 'Save Product' : 'Save Product'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
