import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B1628] text-white">
      {/* Navbar */}
      <nav className="border-b border-[#1E3A5F]/50 bg-[#0B1628]/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
              </div>
              <span className="font-black text-xl tracking-tight">ReturnDesk</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#compare" className="hover:text-white transition-colors">Compare</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition-colors hidden sm:block">
                Live Demo
              </Link>
              <Link href="/return/oakwood-goods" className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-all hover:shadow-lg hover:shadow-orange-500/25">
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-32 px-4">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 text-orange-400 text-sm font-semibold mb-8">
            <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
            Trusted by 500+ e-commerce stores
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none mb-6">
            Stop Losing Money<br />
            <span className="text-orange-500">on Returns</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Give customers a self-service portal with enforced photo proof, built-in fraud prevention,
            and one-click refund processing. From <span className="text-white font-bold">$29/mo</span> vs $400+/mo competitors.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link href="/return/oakwood-goods" className="bg-orange-500 hover:bg-orange-600 text-white font-black px-8 py-4 rounded-xl text-lg transition-all hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/30">
              Start Free Trial — No Card Required
            </Link>
            <Link href="/dashboard" className="bg-[#162444] hover:bg-[#1E3A5F] border border-[#1E3A5F] text-white font-bold px-8 py-4 rounded-xl text-lg transition-colors">
              View Live Demo →
            </Link>
          </div>
          <p className="text-slate-500 text-sm">14-day free trial • No credit card • Setup in 5 minutes</p>

          {/* Dashboard mockup */}
          <div className="mt-16 max-w-4xl mx-auto">
            <div className="bg-[#0D1F3C] rounded-2xl border border-[#1E3A5F] overflow-hidden shadow-2xl shadow-black/60">
              <div className="bg-[#0B1628] px-4 py-3 flex items-center gap-3 border-b border-[#1E3A5F]">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <div className="flex-1 bg-[#162444] rounded-md px-3 py-1 text-xs text-slate-500 max-w-xs mx-auto text-center">
                  app.returndesk.io/dashboard
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-4 gap-3 mb-5">
                  {[
                    { label: 'Total Returns', value: '8', color: 'text-white' },
                    { label: 'Pending Review', value: '3', color: 'text-yellow-400' },
                    { label: 'Approved Today', value: '2', color: 'text-green-400' },
                    { label: 'Refund Total', value: '$892', color: 'text-orange-400' },
                  ].map((s) => (
                    <div key={s.label} className="bg-[#162444] rounded-xl p-3">
                      <p className="text-slate-500 text-xs mb-1">{s.label}</p>
                      <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[
                    { order: 'ORD-1001', customer: 'James Miller', product: 'Leather Wallet', status: 'pending_photos', amount: '$89' },
                    { order: 'ORD-1002', customer: 'Sarah Johnson', product: 'Messenger Bag', status: 'pending_review', amount: '$299' },
                    { order: 'ORD-1003', customer: 'Michael Chen', product: 'Leather Belt', status: 'approved', amount: '$75' },
                  ].map((r) => (
                    <div key={r.order} className="flex items-center justify-between bg-[#162444] rounded-lg px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-slate-500 text-xs font-mono hidden sm:block">{r.order}</span>
                        <span className="text-white text-sm font-medium truncate">{r.customer}</span>
                        <span className="text-slate-500 text-xs hidden lg:block">{r.product}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-slate-400 text-sm">{r.amount}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                          r.status === 'pending_photos' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' :
                          r.status === 'pending_review' ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' :
                          'bg-green-500/15 text-green-400 border-green-500/30'
                        }`}>{r.status.replace('_', ' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain Points */}
      <section className="py-20 px-4 bg-[#0D1F3C]/40 border-y border-[#1E3A5F]/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Returns Are Costing You More Than You Think</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">The average e-commerce store loses 23% of return value to fraud, manual errors, and missing documentation.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '📧', title: 'Email Chaos', desc: 'Returns handled via email chains with no structure, no tracking, no accountability. Staff spend hours per day on manual follow-ups.' },
              { icon: '📸', title: 'No Photo Proof', desc: "Customers claim defects you never see. Without mandatory photo uploads, you're approving refunds on faith — and getting burned." },
              { icon: '🎭', title: 'Return Fraud', desc: '15-20% of returns are fraudulent. Without hard enforcement gates, bad actors return used or wrong items for full refunds.' },
              { icon: '📊', title: 'Zero Visibility', desc: "No idea which products are returned most, why customers are unhappy, or where your refund dollars are going." },
            ].map((p) => (
              <div key={p.title} className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 hover:border-orange-500/30 transition-colors">
                <div className="text-3xl mb-4">{p.icon}</div>
                <h3 className="font-bold text-lg mb-2">{p.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">How ReturnDesk Works</h2>
            <p className="text-slate-400 text-lg">Three steps from chaos to clarity</p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { step: '01', title: 'Customer Submits Return', desc: "Your customer visits your branded portal and follows a structured multi-step form. They can't skip steps — photos are gated behind a hard enforcement mechanism.", icon: '📋' },
              { step: '02', title: 'You Review with Evidence', desc: "Every return lands in your dashboard with mandatory photos, reason, condition assessment, and full timeline. No missing info, no he-said-she-said.", icon: '🔍' },
              { step: '03', title: 'Process in One Click', desc: "Approve (auto-calculates refund minus restocking fee), deny with reason, or request exchange. Customer gets notified instantly.", icon: '⚡' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-6 shadow-lg shadow-orange-500/30">
                  {s.icon}
                </div>
                <div className="text-orange-500 font-black text-sm mb-2">STEP {s.step}</div>
                <h3 className="font-bold text-xl mb-3">{s.title}</h3>
                <p className="text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enforcement — Key Differentiator */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#0D1F3C] to-[#0B1628] border-y border-[#1E3A5F]/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 text-orange-400 text-sm font-semibold mb-6">
                The ReturnDesk Difference
              </div>
              <h2 className="text-4xl font-black mb-6 leading-tight">The Enforcement Gate<br />That Stops Fraud Cold</h2>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Our portal isn&apos;t just a form — it&apos;s a structured process with hard gates.
                Customers literally <strong className="text-white">cannot submit</strong> a return without completing every required step.
              </p>
              <div className="space-y-3">
                {[
                  { icon: '🔒', text: 'Photos required? Submit button hidden until all photos are uploaded.' },
                  { icon: '🔢', text: 'Each step unlocks only after the previous is complete — no skipping.' },
                  { icon: '📋', text: 'Condition assessment and return reason are always required fields.' },
                  { icon: '💳', text: 'Refund method selection enforced before any submission.' },
                ].map((f) => (
                  <div key={f.text} className="flex items-start gap-3 bg-[#162444] border border-[#1E3A5F] rounded-xl p-4">
                    <span className="text-2xl flex-shrink-0">{f.icon}</span>
                    <span className="text-slate-300 text-sm">{f.text}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Portal step mockup */}
            <div className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-orange-500 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">Step 3 of 5: Upload Photos</h3>
                    <p className="text-orange-100 text-sm">Required — cannot continue without photos</p>
                  </div>
                  <div className="text-right text-sm text-orange-100">
                    <div>Oakwood Goods</div>
                  </div>
                </div>
                <div className="flex gap-1 mt-3">
                  {[1,2,3,4,5].map(i => (
                    <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= 3 ? 'bg-white' : 'bg-orange-400/40'}`} />
                  ))}
                </div>
              </div>
              <div className="p-6">
                <div className="border-2 border-dashed border-orange-500/40 rounded-xl p-8 text-center mb-4 bg-orange-500/5">
                  <div className="text-4xl mb-3">📸</div>
                  <p className="font-semibold text-white mb-1">Upload Product Photos</p>
                  <p className="text-slate-400 text-sm">Show the product condition and any defects</p>
                  <p className="text-orange-400 text-xs mt-2 font-semibold">Minimum 2 photos required</p>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {[1,2,3].map((i) => (
                    <div key={i} className={`aspect-square rounded-lg flex items-center justify-center ${
                      i <= 2 ? 'bg-[#162444] border border-green-500/50' : 'bg-[#162444] border-2 border-dashed border-[#1E3A5F]'
                    }`}>
                      {i <= 2 ? (
                        <div className="text-center">
                          <div className="text-green-400 text-xl">✓</div>
                          <div className="text-slate-500 text-xs">photo_{i}.jpg</div>
                        </div>
                      ) : (
                        <div className="text-slate-600 text-2xl">+</div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-center text-xs text-green-400 mb-3 font-medium">✓ 2 photos uploaded — requirement met</p>
                <div className="flex gap-3">
                  <button className="flex-1 bg-[#162444] text-slate-400 py-3 rounded-xl font-semibold text-sm border border-[#1E3A5F]">← Back</button>
                  <button className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-bold text-sm">Continue to Step 4 →</button>
                </div>
                <p className="text-center text-xs text-slate-600 mt-3">Cannot skip this step — photos are required</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Everything to Run Returns Like a Pro</h2>
            <p className="text-slate-400 text-lg">Built for stores serious about reducing return fraud and losses</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '📸', title: 'Photo Enforcement', desc: 'Require customers to upload photos before submitting. Submit button stays hidden until photos are present. Eliminates fraudulent claims instantly.' },
              { icon: '🏪', title: 'Branded Portal', desc: "Your store's name and logo on every page. Customers never know they're using a third-party tool. Fully white-labeled." },
              { icon: '📊', title: 'Return Analytics', desc: 'See which products are returned most, what reasons customers give, track refund totals, and spot patterns over time.' },
              { icon: '💰', title: 'Restocking Fees', desc: 'Automatically deduct configurable restocking fees from refunds. Protect margins on high-value or frequently returned items.' },
              { icon: '🔄', title: 'Multi-Refund Options', desc: 'Let customers choose: original payment, store credit, or exchange. Store credit options keep money in your ecosystem.' },
              { icon: '📅', title: 'Return Windows', desc: 'Set store-wide or per-product return windows. Auto-reject out-of-window requests. Zero manual date checking.' },
            ].map((f) => (
              <div key={f.title} className="bg-[#0D1F3C] border border-[#1E3A5F] rounded-2xl p-6 hover:border-orange-500/30 hover:-translate-y-1 transition-all">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 bg-[#0D1F3C]/40 border-y border-[#1E3A5F]/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 text-lg">No setup fees. No contracts. Compare to Loop at $400+/mo.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: 29, desc: '100 returns/month', features: ['Branded portal', 'Photo enforcement', 'Email notifications', 'Return analytics', '1 store'], cta: 'Start Free Trial', highlight: false },
              { name: 'Growth', price: 79, desc: '1,000 returns/month', features: ['Everything in Starter', 'Restocking fees', 'Multi-refund options', 'Priority support', '3 stores'], cta: 'Start Free Trial', highlight: true },
              { name: 'Pro', price: 179, desc: 'Unlimited returns', features: ['Everything in Growth', 'Custom domain', 'API access', 'Dedicated support', 'Unlimited stores'], cta: 'Start Free Trial', highlight: false },
            ].map((plan) => (
              <div key={plan.name} className={`relative rounded-2xl p-8 ${
                plan.highlight
                  ? 'bg-orange-500 text-white shadow-2xl shadow-orange-500/30 scale-105'
                  : 'bg-[#0D1F3C] border border-[#1E3A5F]'
              }`}>
                {plan.highlight && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-orange-500 text-xs font-black px-4 py-1.5 rounded-full shadow-lg">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="font-bold text-xl mb-1">{plan.name}</h3>
                <p className={`text-sm mb-6 ${plan.highlight ? 'text-orange-100' : 'text-slate-400'}`}>{plan.desc}</p>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-5xl font-black">${plan.price}</span>
                  <span className={plan.highlight ? 'text-orange-100' : 'text-slate-500'}>/mo</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <svg className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? 'text-white' : 'text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/return/oakwood-goods" className={`block text-center py-3.5 rounded-xl font-bold text-sm transition-all ${
                  plan.highlight
                    ? 'bg-white text-orange-500 hover:bg-orange-50'
                    : 'bg-[#162444] border border-[#1E3A5F] hover:bg-[#1E3A5F] text-white'
                }`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section id="compare" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">How We Stack Up</h2>
            <p className="text-slate-400 text-lg">Enterprise features at a fraction of the price</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#1E3A5F]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1E3A5F] bg-[#0D1F3C]">
                  <th className="text-left py-5 px-6 text-slate-400 font-medium text-sm">Feature</th>
                  {[
                    { name: 'ReturnDesk', price: 'from $29/mo', highlight: true },
                    { name: 'Loop Returns', price: '$400+/mo', highlight: false },
                    { name: 'AfterShip', price: '$200+/mo', highlight: false },
                    { name: 'ReturnLogic', price: 'Custom', highlight: false },
                  ].map((c) => (
                    <th key={c.name} className={`py-5 px-4 text-center ${c.highlight ? 'bg-orange-500/10' : ''}`}>
                      <div className={`font-bold text-sm ${c.highlight ? 'text-orange-400' : 'text-slate-300'}`}>{c.name}</div>
                      <div className={`text-xs font-normal ${c.highlight ? 'text-orange-300' : 'text-slate-500'}`}>{c.price}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Photo Enforcement (Hard Gate)', values: [true, true, false, false] },
                  { feature: 'Branded Customer Portal', values: [true, true, true, true] },
                  { feature: 'Restocking Fee Automation', values: [true, false, false, true] },
                  { feature: 'Multi-Refund Options', values: [true, true, true, true] },
                  { feature: 'Return Analytics Dashboard', values: [true, true, true, true] },
                  { feature: 'Per-Product Return Windows', values: [true, true, false, false] },
                  { feature: 'Setup Time', values: ['< 1 hour', '3-5 days', '2-3 days', '1-2 weeks'] },
                ].map((row, ri) => (
                  <tr key={row.feature} className={`border-b border-[#1E3A5F]/40 hover:bg-[#0D1F3C]/50 transition-colors ${ri % 2 === 0 ? 'bg-[#0B1628]' : 'bg-[#0D1F3C]/20'}`}>
                    <td className="py-4 px-6 text-slate-300 text-sm">{row.feature}</td>
                    {row.values.map((v, vi) => (
                      <td key={vi} className={`py-4 px-4 text-center ${vi === 0 ? 'bg-orange-500/5' : ''}`}>
                        {typeof v === 'boolean' ? (
                          v ? <span className={`text-lg ${vi === 0 ? 'text-green-400' : 'text-green-500/60'}`}>✓</span>
                            : <span className="text-lg text-red-500/40">✗</span>
                        ) : (
                          <span className={`text-sm ${vi === 0 ? 'text-orange-400 font-bold' : 'text-slate-500'}`}>{v}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Social proof stats */}
      <section className="py-16 px-4 bg-[#0D1F3C]/40 border-y border-[#1E3A5F]/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Active Stores' },
              { value: '50K+', label: 'Returns Processed' },
              { value: '34%', label: 'Avg Fraud Reduction' },
              { value: '4.2hrs', label: 'Saved Per Week' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-4xl font-black text-orange-500 mb-2">{s.value}</div>
                <div className="text-slate-400 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-black mb-6">
            Ready to Stop Return Fraud<br />
            <span className="text-orange-500">in Its Tracks?</span>
          </h2>
          <p className="text-slate-400 text-xl mb-10 leading-relaxed">
            Join 500+ stores that have switched from email chaos to structured, photo-enforced returns.
            Set up in under an hour. Cancel anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/return/oakwood-goods" className="bg-orange-500 hover:bg-orange-600 text-white font-black px-10 py-5 rounded-2xl text-xl transition-all hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/30">
              Start Free Trial
            </Link>
            <Link href="/dashboard" className="bg-[#162444] hover:bg-[#1E3A5F] border border-[#1E3A5F] text-white font-bold px-10 py-5 rounded-2xl text-xl transition-colors">
              See Demo First
            </Link>
          </div>
          <p className="text-slate-500 text-sm mt-6">$29/mo after trial · No contracts · Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E3A5F]/50 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </div>
            <span className="font-black text-lg">ReturnDesk</span>
            <span className="text-slate-600 text-sm ml-2">© 2024</span>
          </div>
          <div className="flex gap-8 text-sm text-slate-400">
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard Demo</Link>
            <Link href="/return/oakwood-goods" className="hover:text-white transition-colors">Customer Portal</Link>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
