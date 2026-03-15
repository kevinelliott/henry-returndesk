export type Store = {
  id: string
  name: string
  slug: string
  logo_url: string | null
  return_window_days: number
  restocking_fee_percent: number
  require_photos: boolean
  require_receipt: boolean
  refund_methods: string[]
  return_reasons: string[]
  created_at: string
}

export type Product = {
  id: string
  store_id: string
  name: string
  sku: string
  price: number
  returnable: boolean
  return_window_override: number | null
  created_at: string
}

export type ReturnRequest = {
  id: string
  store_id: string
  product_id: string | null
  order_number: string
  customer_name: string
  customer_email: string
  reason: string
  condition: 'new' | 'like_new' | 'used' | 'damaged'
  refund_method: 'original_payment' | 'store_credit' | 'exchange'
  status: 'pending_photos' | 'pending_review' | 'approved' | 'denied' | 'refund_issued' | 'closed'
  merchant_notes: string | null
  denial_reason: string | null
  amount: number
  restocking_fee: number
  refund_amount: number
  tracking_number: string | null
  token: string
  created_at: string
  updated_at: string
  products?: Product
}

export type ReturnPhoto = {
  id: string
  return_id: string
  photo_url: string
  photo_type: 'product_condition' | 'defect' | 'packaging' | 'receipt'
  uploaded_at: string
}

export type ReturnTimeline = {
  id: string
  return_id: string
  event_type: 'created' | 'photos_uploaded' | 'review_started' | 'approved' | 'denied' | 'refund_issued' | 'closed' | 'note_added'
  description: string
  actor: 'customer' | 'merchant' | 'system'
  created_at: string
}
