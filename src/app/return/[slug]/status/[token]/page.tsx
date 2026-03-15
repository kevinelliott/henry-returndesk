'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type ReturnData = {
  id: string;
  order_number: string;
  customer_name: string;
  reason: string;
  condition: string;
  refund_method: string;
  status: string;
  amount: number;
  restocking_fee: number;
  refund_amount: number;
  denial_reason: string | null;
  created_at: string;
  products: { name: string } | null;
  stores: { name: string; slug: string } | null;
};

type TimelineEvent = {
  id: string;
  event_type: string;
  description: string;
  actor: string;
  created_at: string;
};

const statusConfig: Record<string, { label: string; color: string; icon: string; desc: string }> = {
  pending_photos: { label: 'Awaiting Photos', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: '📸', desc: 'Please upload photos to proceed with your return.' },
  pending_review: { label: 'Under Review', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: '🔍', desc: 'Your return is being reviewed. We\'ll get back to you within 2-3 business days.' },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-800 border-green-200', icon: '✅', desc: 'Your return has been approved! Refund is being processed.' },
  denied: { label: 'Denied', color: 'bg-red-100 text-red-800 border-red-200', icon: '❌', desc: 'Your return request was not approved.' },
  refund_issued: { label: 'Refund Issued', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: '💰', desc: 'Your refund has been processed. Please allow 5-10 business days for it to appear.' },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: '📁', desc: 'This return case has been completed and closed.' },
};

export default function ReturnStatus() {
  const params = useParams();
  const token = params.token as string;
  const slug = params.slug as string;

  const [returnData, setReturnData] = useState<ReturnData | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReturn();
  }, [token]);

  async function loadReturn() {
    const { data } = await supabase
      .from('return_requests')
      .select('*, products(name), stores(name, slug)')
      .eq('token', token)
      .single();
    
    if (data) {
      setReturnData(data);
      const { data: timelineData } = await supabase
        .from('return_timeline')
        .select('*')
        .eq('return_id', data.id)
        .order('created_at', { ascending: false });
      setTimeline(timelineData || []);
    }
    setLoading(false);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" /></div>;
  }

  if (!returnData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Return Not Found</h1>
          <p className="text-gray-500 mb-4">We couldn&apos;t find a return with this tracking token.</p>
          <Link href={`/return/${slug}`} className="text-orange-600 hover:text-orange-700">Submit a new return →</Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[returnData.status] || statusConfig.closed;
  const refundMethodLabels: Record<string, string> = {
    original_payment: 'Original Payment Method',
    store_credit: 'Store Credit',
    exchange: 'Exchange',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">O</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-900">{returnData.stores?.name || 'Store'}</h1>
              <p className="text-sm text-gray-500">Return Status</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Status Card */}
        <div className={`rounded-2xl p-6 border-2 mb-8 ${status.color}`}>
          <div className="flex items-center gap-4 mb-3">
            <span className="text-4xl">{status.icon}</span>
            <div>
              <h2 className="text-2xl font-bold">{status.label}</h2>
              <p className="text-sm opacity-80">{status.desc}</p>
            </div>
          </div>
          {returnData.denial_reason && (
            <div className="mt-4 bg-white/50 rounded-lg p-3">
              <p className="text-sm font-medium">Reason: {returnData.denial_reason}</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h3 className="font-bold text-gray-900 mb-4">Return Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Order</p>
              <p className="font-medium text-gray-900">{returnData.order_number}</p>
            </div>
            <div>
              <p className="text-gray-500">Product</p>
              <p className="font-medium text-gray-900">{returnData.products?.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Reason</p>
              <p className="font-medium text-gray-900">{returnData.reason}</p>
            </div>
            <div>
              <p className="text-gray-500">Refund Method</p>
              <p className="font-medium text-gray-900">{refundMethodLabels[returnData.refund_method] || returnData.refund_method}</p>
            </div>
            <div>
              <p className="text-gray-500">Submitted</p>
              <p className="font-medium text-gray-900">{new Date(returnData.created_at).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Refund Amount</p>
              <p className="font-bold text-orange-600 text-lg">${Number(returnData.refund_amount).toFixed(2)}</p>
              {Number(returnData.restocking_fee) > 0 && (
                <p className="text-xs text-gray-400">After ${Number(returnData.restocking_fee).toFixed(2)} restocking fee</p>
              )}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Activity Timeline</h3>
          <div className="space-y-4">
            {timeline.map((t, i) => (
              <div key={t.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${i === 0 ? 'bg-orange-500' : 'bg-gray-300'}`} />
                  {i < timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium text-gray-900">{t.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(t.created_at).toLocaleString()} • {t.actor === 'customer' ? 'You' : t.actor === 'merchant' ? returnData.stores?.name : 'System'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            Powered by <Link href="/" className="text-orange-500 hover:text-orange-600">ReturnDesk</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
