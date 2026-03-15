'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type ReturnRequest = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  reason: string;
  condition: string;
  refund_method: string;
  status: string;
  amount: number;
  restocking_fee: number;
  refund_amount: number;
  token: string;
  merchant_notes: string | null;
  denial_reason: string | null;
  created_at: string;
  products: { name: string; sku: string } | null;
};

type TimelineEvent = {
  id: string;
  event_type: string;
  description: string;
  actor: string;
  created_at: string;
};

const statusColors: Record<string, string> = {
  pending_photos: 'bg-yellow-100 text-yellow-800',
  pending_review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  denied: 'bg-red-100 text-red-800',
  refund_issued: 'bg-purple-100 text-purple-800',
  closed: 'bg-gray-100 text-gray-800',
};

const statusLabels: Record<string, string> = {
  pending_photos: 'Awaiting Photos',
  pending_review: 'Pending Review',
  approved: 'Approved',
  denied: 'Denied',
  refund_issued: 'Refund Issued',
  closed: 'Closed',
};

const conditionLabels: Record<string, string> = {
  new: 'New / Unopened',
  like_new: 'Like New',
  used: 'Used',
  damaged: 'Damaged',
};

export default function Dashboard() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [selected, setSelected] = useState<ReturnRequest | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionNote, setActionNote] = useState('');
  const [denialReason, setDenialReason] = useState('');
  const [showDenyModal, setShowDenyModal] = useState(false);

  useEffect(() => {
    loadReturns();
  }, []);

  async function loadReturns() {
    const { data } = await supabase
      .from('return_requests')
      .select('*, products(name, sku)')
      .eq('store_id', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890')
      .order('created_at', { ascending: false });
    setReturns(data || []);
    setLoading(false);
  }

  async function loadTimeline(returnId: string) {
    const { data } = await supabase
      .from('return_timeline')
      .select('*')
      .eq('return_id', returnId)
      .order('created_at', { ascending: true });
    setTimeline(data || []);
  }

  async function selectReturn(r: ReturnRequest) {
    setSelected(r);
    await loadTimeline(r.id);
  }

  async function approveReturn() {
    if (!selected) return;
    await supabase.from('return_requests').update({ status: 'approved', updated_at: new Date().toISOString() }).eq('id', selected.id);
    await supabase.from('return_timeline').insert({ return_id: selected.id, event_type: 'approved', description: `Return approved. Refund: $${selected.refund_amount.toFixed(2)}${selected.restocking_fee > 0 ? ` (after $${selected.restocking_fee.toFixed(2)} restocking fee)` : ''}`, actor: 'merchant' });
    if (actionNote) {
      await supabase.from('return_timeline').insert({ return_id: selected.id, event_type: 'note_added', description: actionNote, actor: 'merchant' });
    }
    setActionNote('');
    setSelected(null);
    loadReturns();
  }

  async function denyReturn() {
    if (!selected || !denialReason) return;
    await supabase.from('return_requests').update({ status: 'denied', denial_reason: denialReason, refund_amount: 0, updated_at: new Date().toISOString() }).eq('id', selected.id);
    await supabase.from('return_timeline').insert({ return_id: selected.id, event_type: 'denied', description: `Return denied: ${denialReason}`, actor: 'merchant' });
    setDenialReason('');
    setShowDenyModal(false);
    setSelected(null);
    loadReturns();
  }

  async function issueRefund() {
    if (!selected) return;
    await supabase.from('return_requests').update({ status: 'refund_issued', updated_at: new Date().toISOString() }).eq('id', selected.id);
    await supabase.from('return_timeline').insert({ return_id: selected.id, event_type: 'refund_issued', description: `Refund of $${selected.refund_amount.toFixed(2)} issued via ${selected.refund_method.replace('_', ' ')}`, actor: 'system' });
    setSelected(null);
    loadReturns();
  }

  const stats = {
    total: returns.length,
    pending: returns.filter(r => r.status === 'pending_review').length,
    approved: returns.filter(r => ['approved', 'refund_issued'].includes(r.status)).length,
    totalRefunds: returns.filter(r => r.status === 'refund_issued').reduce((s, r) => s + Number(r.refund_amount), 0),
  };

  const reasonCounts = returns.reduce((acc, r) => { acc[r.reason] = (acc[r.reason] || 0) + 1; return acc; }, {} as Record<string, number>);
  const topReasons = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-xl font-bold text-gray-900">ReturnDesk</span>
            </Link>
            <span className="text-gray-300">|</span>
            <span className="text-gray-600 font-medium">Oakwood Goods</span>
          </div>
          <Link href="/return/oakwood-goods" className="text-sm text-orange-600 hover:text-orange-700 font-medium">
            View Customer Portal →
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Total Returns</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Pending Review</p>
            <p className="text-3xl font-bold text-blue-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Approved / Refunded</p>
            <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Total Refunded</p>
            <p className="text-3xl font-bold text-purple-600">${stats.totalRefunds.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Returns List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Return Requests</h2>
              </div>
              <div className="divide-y divide-gray-50">
                {returns.map(r => (
                  <button key={r.id} onClick={() => selectReturn(r)} className={`w-full px-6 py-4 text-left hover:bg-gray-50 transition ${selected?.id === r.id ? 'bg-orange-50' : ''}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900">{r.customer_name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[r.status]}`}>
                          {statusLabels[r.status]}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">{new Date(r.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">{r.order_number}</span>
                        {r.products && <span className="ml-2 text-gray-400">• {r.products.name}</span>}
                      </div>
                      <span className="text-sm font-semibold text-gray-900">${Number(r.amount).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{r.reason}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            {selected ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 sticky top-20">
                <div className="px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">Return Details</h3>
                    <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
                  </div>
                </div>
                <div className="px-6 py-4 space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Customer</p>
                    <p className="font-semibold text-gray-900">{selected.customer_name}</p>
                    <p className="text-sm text-gray-500">{selected.customer_email}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Order</p>
                      <p className="font-medium text-gray-900">{selected.order_number}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Status</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[selected.status]}`}>
                        {statusLabels[selected.status]}
                      </span>
                    </div>
                  </div>
                  {selected.products && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Product</p>
                      <p className="font-medium text-gray-900">{selected.products.name}</p>
                      <p className="text-xs text-gray-400">{selected.products.sku}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Reason</p>
                      <p className="text-sm text-gray-900">{selected.reason}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Condition</p>
                      <p className="text-sm text-gray-900">{conditionLabels[selected.condition] || selected.condition}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Amount</p>
                      <p className="font-bold text-gray-900">${Number(selected.amount).toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Fee</p>
                      <p className="font-bold text-red-600">-${Number(selected.restocking_fee).toFixed(2)}</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Refund</p>
                      <p className="font-bold text-orange-600">${Number(selected.refund_amount).toFixed(2)}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Refund Method</p>
                    <p className="text-sm text-gray-900 capitalize">{selected.refund_method?.replace('_', ' ')}</p>
                  </div>

                  {selected.denial_reason && (
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-600 font-medium mb-1">Denial Reason</p>
                      <p className="text-sm text-red-800">{selected.denial_reason}</p>
                    </div>
                  )}

                  {/* Actions */}
                  {selected.status === 'pending_review' && (
                    <div className="space-y-3 pt-2">
                      <textarea value={actionNote} onChange={e => setActionNote(e.target.value)} placeholder="Add a note (optional)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent" rows={2} />
                      <div className="flex gap-2">
                        <button onClick={approveReturn} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition">✓ Approve</button>
                        <button onClick={() => setShowDenyModal(true)} className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition">✗ Deny</button>
                      </div>
                    </div>
                  )}
                  {selected.status === 'approved' && (
                    <button onClick={issueRefund} className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition">💰 Issue Refund</button>
                  )}

                  {/* Timeline */}
                  {timeline.length > 0 && (
                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">Timeline</p>
                      <div className="space-y-3">
                        {timeline.map(t => (
                          <div key={t.id} className="flex gap-3">
                            <div className="w-2 h-2 bg-orange-400 rounded-full mt-1.5 flex-shrink-0" />
                            <div>
                              <p className="text-sm text-gray-900">{t.description}</p>
                              <p className="text-xs text-gray-400">{new Date(t.created_at).toLocaleString()} • {t.actor}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Analytics sidebar */
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Returns by Reason</h3>
                  <div className="space-y-3">
                    {topReasons.map(([reason, count]) => (
                      <div key={reason}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{reason}</span>
                          <span className="font-medium text-gray-900">{count}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-orange-500 h-2 rounded-full transition-all" style={{ width: `${(count / returns.length) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h3 className="font-bold text-gray-900 mb-3">Quick Stats</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Avg return value</span><span className="font-medium">${returns.length ? (returns.reduce((s, r) => s + Number(r.amount), 0) / returns.length).toFixed(2) : '0'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Approval rate</span><span className="font-medium">{returns.length ? Math.round(returns.filter(r => ['approved', 'refund_issued', 'closed'].includes(r.status)).length / returns.length * 100) : 0}%</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Awaiting photos</span><span className="font-medium">{returns.filter(r => r.status === 'pending_photos').length}</span></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Deny Modal */}
      {showDenyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Deny Return</h3>
            <p className="text-sm text-gray-500 mb-4">Provide a reason for denying this return. The customer will see this.</p>
            <textarea value={denialReason} onChange={e => setDenialReason(e.target.value)} placeholder="e.g., Item shows signs of use beyond normal wear and tear" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent mb-4" rows={3} />
            <div className="flex gap-3">
              <button onClick={() => { setShowDenyModal(false); setDenialReason(''); }} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200">Cancel</button>
              <button onClick={denyReturn} disabled={!denialReason} className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">Deny Return</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
