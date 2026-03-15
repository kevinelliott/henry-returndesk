'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Store = {
  id: string;
  name: string;
  slug: string;
  return_window_days: number;
  restocking_fee_percent: number;
  require_photos: boolean;
  refund_methods: string[];
  return_reasons: string[];
};

type Product = {
  id: string;
  name: string;
  sku: string;
  price: number;
  returnable: boolean;
};

export default function CustomerPortal() {
  const params = useParams();
  const slug = params.slug as string;

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [returnToken, setReturnToken] = useState('');

  // Form state
  const [orderNumber, setOrderNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reason, setReason] = useState('');
  const [condition, setCondition] = useState('');
  const [refundMethod, setRefundMethod] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadStore();
  }, [slug]);

  async function loadStore() {
    const { data: storeData } = await supabase
      .from('stores')
      .select('*')
      .eq('slug', slug)
      .single();
    
    if (storeData) {
      setStore(storeData);
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', storeData.id)
        .eq('returnable', true);
      setProducts(productData || []);
    }
    setLoading(false);
  }

  function canProceedTo(targetStep: number) {
    if (targetStep === 2) return orderNumber.trim() && customerName.trim() && customerEmail.trim() && customerEmail.includes('@');
    if (targetStep === 3) return selectedProduct !== null && reason && condition;
    if (targetStep === 4) return !store?.require_photos || photos.length > 0;
    if (targetStep === 5) return refundMethod !== '';
    return true;
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !store) return;
    setUploading(true);
    
    const newPhotos: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split('.').pop();
      const path = `${store.id}/${Date.now()}-${i}.${ext}`;
      
      const { error } = await supabase.storage
        .from('return-photos')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      
      if (!error) {
        const { data: { publicUrl } } = supabase.storage
          .from('return-photos')
          .getPublicUrl(path);
        newPhotos.push(publicUrl);
      }
    }
    setPhotos(prev => [...prev, ...newPhotos]);
    setUploading(false);
  }

  async function submitReturn() {
    if (!store || !selectedProduct) return;

    const restockingFee = condition === 'new' || reason === 'Defective/broken' || reason === 'Wrong item received' || reason === 'Arrived damaged' 
      ? 0 
      : Number(selectedProduct.price) * (store.restocking_fee_percent / 100);
    const refundAmount = Number(selectedProduct.price) - restockingFee;

    const { data: returnData, error } = await supabase
      .from('return_requests')
      .insert({
        store_id: store.id,
        product_id: selectedProduct.id,
        order_number: orderNumber,
        customer_name: customerName,
        customer_email: customerEmail,
        reason,
        condition,
        refund_method: refundMethod,
        status: 'pending_review',
        amount: selectedProduct.price,
        restocking_fee: restockingFee,
        refund_amount: refundAmount,
      })
      .select()
      .single();

    if (error || !returnData) return;

    // Save photos
    for (const photoUrl of photos) {
      await supabase.from('return_photos').insert({
        return_id: returnData.id,
        photo_url: photoUrl,
        photo_type: 'product_condition',
      });
    }

    // Create timeline
    await supabase.from('return_timeline').insert({
      return_id: returnData.id,
      event_type: 'created',
      description: `Return request submitted for ${selectedProduct.name}`,
      actor: 'customer',
    });

    if (photos.length > 0) {
      await supabase.from('return_timeline').insert({
        return_id: returnData.id,
        event_type: 'photos_uploaded',
        description: `Customer uploaded ${photos.length} photo(s)`,
        actor: 'customer',
      });
    }

    setReturnToken(returnData.token);
    setSubmitted(true);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" /></div>;
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Store Not Found</h1>
          <p className="text-gray-500">This return portal doesn&apos;t exist.</p>
          <Link href="/" className="text-orange-600 hover:text-orange-700 mt-4 inline-block">← Back to ReturnDesk</Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Return Submitted!</h2>
          <p className="text-gray-600 mb-6">Your return request has been received. {store.name} will review it and get back to you.</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Your Tracking Token</p>
            <p className="font-mono text-lg font-bold text-orange-600">{returnToken}</p>
          </div>
          <Link href={`/return/${slug}/status/${returnToken}`} className="text-orange-600 hover:text-orange-700 font-medium text-sm">
            Check Return Status →
          </Link>
        </div>
      </div>
    );
  }

  const refundMethodLabels: Record<string, string> = {
    original_payment: 'Original Payment Method',
    store_credit: 'Store Credit',
    exchange: 'Exchange for Different Item',
  };

  const conditionOptions = [
    { value: 'new', label: 'New / Unopened', desc: 'Still sealed, never used' },
    { value: 'like_new', label: 'Like New', desc: 'Opened but unused, all tags attached' },
    { value: 'used', label: 'Used', desc: 'Shows signs of normal use' },
    { value: 'damaged', label: 'Damaged', desc: 'Visibly damaged or defective' },
  ];

  const restockingFeePreview = selectedProduct && condition
    ? (condition === 'new' || reason === 'Defective/broken' || reason === 'Wrong item received' || reason === 'Arrived damaged'
      ? 0 
      : Number(selectedProduct.price) * (store.restocking_fee_percent / 100))
    : 0;
  const refundPreview = selectedProduct ? Number(selectedProduct.price) - restockingFeePreview : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Store Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">O</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-900">{store.name}</h1>
              <p className="text-sm text-gray-500">Returns Portal</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-10">
          {['Your Info', 'Product', 'Photos', 'Refund', 'Review'].map((label, i) => {
            const stepNum = i + 1;
            const active = step === stepNum;
            const complete = step > stepNum;
            return (
              <div key={label} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  complete ? 'bg-green-500 text-white' : active ? 'bg-orange-500 text-white ring-4 ring-orange-100' : 'bg-gray-200 text-gray-500'
                }`}>
                  {complete ? '✓' : stepNum}
                </div>
                <span className={`ml-2 text-sm hidden sm:block ${active ? 'text-orange-600 font-semibold' : 'text-gray-400'}`}>{label}</span>
                {i < 4 && <div className={`w-8 sm:w-16 h-0.5 mx-2 ${complete ? 'bg-green-500' : 'bg-gray-200'}`} />}
              </div>
            );
          })}
        </div>

        {/* Step 1: Customer Info */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Your Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Number *</label>
                <input type="text" value={orderNumber} onChange={e => setOrderNumber(e.target.value)} placeholder="e.g., ORD-2024-1847" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Your full name" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="your@email.com" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setStep(2)} disabled={!canProceedTo(2)} className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                Next: Select Product →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Product Selection */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">What are you returning?</h2>
            
            <div className="space-y-3 mb-6">
              {products.map(p => (
                <button key={p.id} onClick={() => setSelectedProduct(p)} className={`w-full text-left p-4 rounded-xl border-2 transition ${selectedProduct?.id === p.id ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-gray-200'}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.sku}</p>
                    </div>
                    <p className="font-bold text-gray-900">${Number(p.price).toFixed(2)}</p>
                  </div>
                </button>
              ))}
            </div>

            {selectedProduct && (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Why are you returning this? *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {store.return_reasons.map(r => (
                      <button key={r} onClick={() => setReason(r)} className={`text-left px-4 py-3 rounded-lg border text-sm transition ${reason === r ? 'border-orange-500 bg-orange-50 text-orange-700 font-medium' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Item Condition *</label>
                  <div className="space-y-2">
                    {conditionOptions.map(c => (
                      <button key={c.value} onClick={() => setCondition(c.value)} className={`w-full text-left px-4 py-3 rounded-lg border transition ${condition === c.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <p className={`font-medium text-sm ${condition === c.value ? 'text-orange-700' : 'text-gray-900'}`}>{c.label}</p>
                        <p className="text-xs text-gray-400">{c.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(1)} className="text-gray-500 hover:text-gray-700 text-sm font-medium">← Back</button>
              <button onClick={() => setStep(3)} disabled={!canProceedTo(3)} className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                Next: Upload Photos →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Photos (ENFORCED) */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Upload Photos</h2>
            {store.require_photos ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-amber-800 font-medium">📸 Photos are required to submit your return. Please upload at least one clear photo showing the item&apos;s condition.</p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm mb-6">Photos are optional but help speed up your return.</p>
            )}

            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center mb-6 hover:border-orange-300 transition">
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" id="photo-upload" />
              <label htmlFor="photo-upload" className="cursor-pointer">
                <div className="text-4xl mb-3">📷</div>
                <p className="font-medium text-gray-700">Click to upload photos</p>
                <p className="text-sm text-gray-400 mt-1">JPG, PNG, HEIC • Max 10MB each</p>
              </label>
            </div>

            {uploading && (
              <div className="flex items-center gap-2 text-sm text-orange-600 mb-4">
                <div className="animate-spin w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full" />
                Uploading...
              </div>
            )}

            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {photos.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt={`Photo ${i + 1}`} className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                    <button onClick={() => setPhotos(prev => prev.filter((_, j) => j !== i))} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition">×</button>
                  </div>
                ))}
              </div>
            )}

            {store.require_photos && photos.length === 0 && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-3 mb-4">
                <p className="text-sm text-red-700">⚠️ You must upload at least one photo to proceed.</p>
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(2)} className="text-gray-500 hover:text-gray-700 text-sm font-medium">← Back</button>
              <button onClick={() => setStep(4)} disabled={!canProceedTo(4)} className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                {canProceedTo(4) ? 'Next: Choose Refund →' : '📸 Upload Photos to Continue'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Refund Method */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Choose Refund Method</h2>

            {selectedProduct && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">Item price</span>
                  <span className="font-medium">${Number(selectedProduct.price).toFixed(2)}</span>
                </div>
                {restockingFeePreview > 0 && (
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-500">Restocking fee ({store.restocking_fee_percent}%)</span>
                    <span className="font-medium text-red-600">-${restockingFeePreview.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Your refund</span>
                  <span className="font-bold text-xl text-orange-600">${refundPreview.toFixed(2)}</span>
                </div>
                {restockingFeePreview > 0 && (
                  <p className="text-xs text-gray-400 mt-2">Note: No restocking fee is charged for defective, wrong, or damaged items.</p>
                )}
              </div>
            )}

            <div className="space-y-3">
              {store.refund_methods.map(m => (
                <button key={m} onClick={() => setRefundMethod(m)} className={`w-full text-left p-4 rounded-xl border-2 transition ${refundMethod === m ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-gray-200'}`}>
                  <p className={`font-semibold text-sm ${refundMethod === m ? 'text-orange-700' : 'text-gray-900'}`}>{refundMethodLabels[m] || m}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(3)} className="text-gray-500 hover:text-gray-700 text-sm font-medium">← Back</button>
              <button onClick={() => setStep(5)} disabled={!canProceedTo(5)} className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                Next: Review & Submit →
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Review & Submit */}
        {step === 5 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Review Your Return</h2>

            <div className="space-y-4 mb-8">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Order</p>
                  <p className="font-medium text-gray-900">{orderNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Name</p>
                  <p className="font-medium text-gray-900">{customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Email</p>
                  <p className="font-medium text-gray-900">{customerEmail}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Product</p>
                  <p className="font-medium text-gray-900">{selectedProduct?.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Reason</p>
                  <p className="font-medium text-gray-900">{reason}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Condition</p>
                  <p className="font-medium text-gray-900">{conditionOptions.find(c => c.value === condition)?.label}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Refund Method</p>
                  <p className="font-medium text-gray-900">{refundMethodLabels[refundMethod]}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Photos</p>
                  <p className="font-medium text-gray-900">{photos.length} uploaded</p>
                </div>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-orange-900">Estimated Refund</span>
                  <span className="font-bold text-2xl text-orange-600">${refundPreview.toFixed(2)}</span>
                </div>
                {restockingFeePreview > 0 && (
                  <p className="text-xs text-orange-700 mt-1">Includes {store.restocking_fee_percent}% restocking fee (${restockingFeePreview.toFixed(2)})</p>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-xs text-gray-500">By submitting, you agree that the information provided is accurate. {store.name} will review your return request and respond within 2-3 business days. Return window: {store.return_window_days} days from purchase.</p>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(4)} className="text-gray-500 hover:text-gray-700 text-sm font-medium">← Back</button>
              <button onClick={submitReturn} className="bg-orange-500 text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-orange-600 transition shadow-lg shadow-orange-500/25">
                Submit Return Request
              </button>
            </div>
          </div>
        )}

        {/* Return Policy Info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            {store.name} accepts returns within {store.return_window_days} days of purchase.
            {store.restocking_fee_percent > 0 && ` A ${store.restocking_fee_percent}% restocking fee may apply.`}
            {' '}Powered by <Link href="/" className="text-orange-500 hover:text-orange-600">ReturnDesk</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
