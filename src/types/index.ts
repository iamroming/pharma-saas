export type UserRole = 'superadmin' | 'admin' | 'owner' | 'employee' | 'pharmacist' | 'accountant' | 'staff'

export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  role: UserRole
  branch_id: number | null
  branch_name: string | null
  invited_by: number | null
  created_at: string
}

export interface Category {
  id: string
  name: string
}

export interface Supplier {
  id: string
  company_name: string
  contact_person: string | null
  phone: string | null
  email: string | null
  address: string | null
  created_at: string
}

export interface Medicine {
  id: string
  name: string
  generic_name: string | null
  category_id: string | null
  supplier_id: string | null
  batch_number: string | null
  barcode: string | null
  purchase_price: number | null
  selling_price: number | null
  tax: number
  quantity: number
  expiry_date: string | null
  description: string | null
  created_at: string
  categories?: Category
  suppliers?: Supplier
  category_name?: string
  supplier_name?: string
}

export interface Customer {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  created_at: string
}

export interface Sale {
  id: string
  customer_id: string | null
  total: number
  discount: number
  tax: number
  grand_total: number
  created_at: string
  customers?: Customer
  sale_items?: SaleItem[]
}

export interface SaleItem {
  id: string
  sale_id: string
  medicine_id: string
  quantity: number
  price: number
  medicines?: Medicine
}

export interface Purchase {
  id: string
  supplier_id: string | null
  total: number
  created_at: string
  suppliers?: Supplier
  purchase_items?: PurchaseItem[]
}

export interface PurchaseItem {
  id: string
  purchase_id: string
  medicine_id: string
  quantity: number
  price: number
  medicines?: Medicine
}

export interface InventoryLog {
  id: string
  medicine_id: string
  change: number
  reason: string
  created_at: string
  medicines?: Medicine
}

export interface InventoryItem {
  id: number
  catalog_id: number | null
  medicine_name: string
  manufacturer_name: string | null
  hsn_code: string | null
  barcode: string | null
  batch_no: string | null
  purchase_price: number
  selling_price: number
  mrp: number
  quantity: number
  expiry_date: string | null
  created_at: string
  branch_id: number | null
}

export interface Expense {
  id: string
  title: string
  amount: number
  created_at: string
}

export interface Income {
  id: string
  title: string
  amount: number
  created_at: string
}

export interface Employee {
  id: string
  name: string
  role: string
  salary: number
  created_at: string
}

export interface SalaryPayment {
  id: string
  employee_id: string
  amount: number
  month: string
  created_at: string
}

export type ReceiptTemplate = 'thermal-classic' | 'thermal-modern' | 'a4-classic' | 'a4-modern'

export interface ReceiptElementToggles {
  showLogo: boolean
  showBusinessName: boolean
  showAddress: boolean
  showInvoiceDate: boolean
  showInvoiceNumber: boolean
  showCustomerInfo: boolean
  showItemTable: boolean
  showDiscount: boolean
  showTax: boolean
  showThankYou: boolean
}

export interface ReceiptSettings {
  template: ReceiptTemplate
  elements: ReceiptElementToggles
  thankYouMessage: string
}

export const DEFAULT_RECEIPT_SETTINGS: ReceiptSettings = {
  template: 'a4-classic',
  elements: {
    showLogo: true,
    showBusinessName: true,
    showAddress: true,
    showInvoiceDate: true,
    showInvoiceNumber: true,
    showCustomerInfo: true,
    showItemTable: true,
    showDiscount: true,
    showTax: true,
    showThankYou: true,
  },
  thankYouMessage: 'Thank you for your business!',
}

export interface Settings {
  id: string
  business_name: string
  logo: string | null
  currency: string
  tax_rate: number
  phone: string | null
  address: string | null
  receipt_settings: ReceiptSettings
}

export interface CartItem {
  medicine: Medicine
  quantity: number
  subtotal: number
}

export interface ActivityLog {
  id: string
  user_id: string | null
  action: string
  created_at: string
}

export interface Branch {
  id: number
  name: string
  code: string
  address: string | null
  city: string | null
  state: string | null
  phone: string | null
  email: string | null
  manager_name: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Doctor {
  id: number
  branch_id: number
  first_name: string
  last_name: string | null
  specialization: string | null
  qualification: string | null
  phone: string | null
  email: string | null
  address: string | null
  registration_number: string | null
  consultation_fee: number
  is_active: boolean
  created_at: string
  updated_at: string
  branch_name?: string
}

export interface DoctorPharmacy {
  id: number
  doctor_id: number
  branch_id: number
  is_primary: boolean
  commission_rate: number
  notes: string | null
  created_at: string
  branch_name?: string
  branch_code?: string
}

export interface Prescription {
  id: number
  doctor_id: number
  branch_id: number
  patient_name: string | null
  patient_phone: string | null
  notes: string | null
  status: 'pending' | 'dispensed' | 'cancelled'
  created_at: string
  doctor_name?: string
  doctor_last_name?: string
  branch_name?: string
  items?: PrescriptionItem[]
}

export interface PrescriptionItem {
  id: number
  prescription_id: number
  medicine_name: string
  dosage: string | null
  duration: string | null
  quantity: number
  dispensed: boolean
}

export type PlanId = 'trial' | 'basic' | 'pro'

export interface Plan {
  id: PlanId
  name: string
  price_monthly: number
  price_yearly: number
  max_users: number
  max_medicines: number
  max_invoices_per_month: number
  features: string[]
  trial_days?: number
  trial_price?: number
}

export interface Subscription {
  id: string
  pharmacy_id: string
  plan_id: PlanId
  status: 'active' | 'trialing' | 'past_due' | 'cancelled' | 'expired'
  billing_cycle: 'monthly' | 'yearly'
  current_period_start: string
  current_period_end: string
  trial_end: string | null
  cancelled_at: string | null
  created_at: string
}

export interface UsageStats {
  users_count: number
  medicines_count: number
  invoices_this_month: number
}
