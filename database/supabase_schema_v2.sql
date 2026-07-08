-- ============================================================
-- MedFlow Pharmacy SaaS - Complete PostgreSQL Schema for Supabase
-- Converted from MySQL 8.0 → PostgreSQL 15+
-- Database: pharma_saas (Supabase project)
-- Generated: 2026-07-05
-- ============================================================
-- NOTES:
--   - tinyint(1) / TINYINT → boolean (0=false, 1=true)
--   - enum → custom PostgreSQL ENUM types
--   - AUTO_INCREMENT → serial / bigserial
--   - ON UPDATE CURRENT_TIMESTAMP → handled by triggers
--   - FULLTEXT indexes → GIN indexes with pg_trgm
--   - utf8mb4 → default UTF-8 encoding in Supabase
--   - Includes ALL tables from mysql_export.sql + server/index.js
-- ============================================================

-- ============================================================
-- ENUM TYPES (drop + recreate to ensure all values are present)
-- ============================================================

DO $$ BEGIN
  DROP TYPE IF EXISTS prescription_status CASCADE;
  CREATE TYPE prescription_status AS ENUM ('pending', 'dispensed', 'cancelled');
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  DROP TYPE IF EXISTS subscription_status CASCADE;
  CREATE TYPE subscription_status AS ENUM ('active', 'trialing', 'past_due', 'cancelled', 'expired');
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  DROP TYPE IF EXISTS billing_cycle CASCADE;
  CREATE TYPE billing_cycle AS ENUM ('monthly', 'yearly');
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  DROP TYPE IF EXISTS invoice_payment_status CASCADE;
  CREATE TYPE invoice_payment_status AS ENUM ('paid', 'unpaid', 'void');
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  DROP TYPE IF EXISTS invite_status CASCADE;
  CREATE TYPE invite_status AS ENUM ('pending', 'accepted', 'expired');
EXCEPTION WHEN others THEN NULL; END $$;

-- ============================================================
-- EXTENSIONS
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================
-- TABLE: ds_pharmacies
-- (Master pharmacy/business records)
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_pharmacies (
  id              bigserial PRIMARY KEY,
  pharmacy_name   varchar(255),
  owner_name      varchar(255),
  gst_number      varchar(50),
  phone           varchar(20),
  email           varchar(255),
  address         text,
  created_at      timestamptz DEFAULT now()
);

-- ============================================================
-- TABLE: ds_branches
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_branches (
  id            serial PRIMARY KEY,
  name          varchar(255),
  code          varchar(50) UNIQUE,
  phone         varchar(50),
  email         varchar(255),
  address       text,
  is_active     boolean DEFAULT true,
  pharmacy_id   bigint,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now(),
  manager_name  varchar(255),
  opening_hours varchar(255),
  city          varchar(100),
  state         varchar(100)
);

-- ============================================================
-- TABLE: ds_user_auth
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_user_auth (
  id              serial PRIMARY KEY,
  supabase_uid    varchar(128) UNIQUE,
  full_name       varchar(255),
  email           varchar(255),
  role            varchar(50) DEFAULT 'staff',
  date_of_joining timestamp DEFAULT now(),
  branch_id       int REFERENCES ds_branches(id) ON DELETE SET NULL,
  password_hash   varchar(255),
  invited_by      int
);

-- ============================================================
-- TABLE: ds_users
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_users (
  user_id           serial PRIMARY KEY,
  user_role         int,
  user_name         varchar(255) UNIQUE,
  firstname         varchar(255) NOT NULL,
  lastname          varchar(255) NOT NULL,
  email             varchar(255) NOT NULL UNIQUE,
  mobile            varchar(255) NOT NULL,
  picture           varchar(255) NOT NULL,
  address           text,
  country           varchar(255),
  bloodgroup        varchar(5),
  gender            varchar(20),
  dob               varchar(10),
  salarytemplate_id int,
  password          varchar(255) NOT NULL,
  temp_hash         varchar(225) NOT NULL,
  emailconfirmed    boolean DEFAULT false,
  status            boolean DEFAULT true NOT NULL,
  date_of_joining   timestamp NOT NULL,
  supabase_uid      varchar(255),
  auth_provider     varchar(50),
  pharmacy_id       bigint,
  is_active         boolean DEFAULT true
);

-- ============================================================
-- TABLE: ds_user_role
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_user_role (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  description     varchar(255) NOT NULL,
  permission      text NOT NULL,
  date_of_joining timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: ds_branch_invites
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_branch_invites (
  id          serial PRIMARY KEY,
  email       varchar(255) NOT NULL,
  branch_id   int NOT NULL REFERENCES ds_branches(id) ON DELETE CASCADE,
  invited_by  int NOT NULL,
  token       varchar(64) UNIQUE NOT NULL,
  timing      varchar(100),
  status      invite_status DEFAULT 'pending',
  created_at  timestamp DEFAULT now(),
  expires_at  timestamp
);

CREATE INDEX idx_invites_token ON ds_branch_invites(token);
CREATE INDEX idx_invites_email ON ds_branch_invites(email);

-- ============================================================
-- TABLE: ds_customers
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_customers (
  id              serial PRIMARY KEY,
  firstname       varchar(255) NOT NULL,
  lastname        varchar(255) NOT NULL,
  email           varchar(255) NOT NULL UNIQUE,
  mobile          varchar(255) NOT NULL,
  address         text,
  bloodgroup      varchar(5),
  gender          varchar(20),
  dob             varchar(10),
  history         text,
  other           text,
  password        varchar(255) NOT NULL,
  temp_hash       varchar(225) NOT NULL,
  emailconfirmed  boolean DEFAULT false,
  status          boolean DEFAULT true NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL,
  branch_id       int REFERENCES ds_branches(id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE: ds_suppliers
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_suppliers (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  email           varchar(255) NOT NULL,
  phone           varchar(100) NOT NULL,
  address         text NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL,
  branch_id       int REFERENCES ds_branches(id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE: ds_doctors
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_doctors (
  id                  serial PRIMARY KEY,
  name                varchar(255) NOT NULL,
  specialization      varchar(255),
  phone               varchar(50),
  email               varchar(255),
  address             text,
  is_active           boolean DEFAULT true,
  pharmacy_id         bigint,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now(),
  qualification       varchar(255),
  experience_years    int,
  consultation_fee    numeric(10,2),
  branch_id           int,
  first_name          varchar(255) DEFAULT '',
  last_name           varchar(255) DEFAULT '',
  registration_number varchar(100)
);

-- ============================================================
-- TABLE: ds_doctor_pharmacy
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_doctor_pharmacy (
  id              serial PRIMARY KEY,
  doctor_id       int NOT NULL REFERENCES ds_doctors(id) ON DELETE CASCADE,
  branch_id       int NOT NULL REFERENCES ds_branches(id) ON DELETE CASCADE,
  is_active       boolean DEFAULT true,
  created_at      timestamptz DEFAULT now(),
  commission_rate numeric(5,2),
  notes           text,
  assigned_date   date,
  UNIQUE (doctor_id, branch_id)
);

-- ============================================================
-- TABLE: ds_medicine_category
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_category (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_medicines
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicines (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  company         varchar(255) NOT NULL,
  generic         text NOT NULL,
  medicine_group  varchar(255) NOT NULL,
  category        int NOT NULL,
  storebox        varchar(255) NOT NULL,
  minlevel        varchar(100) NOT NULL,
  reorderlevel    varchar(100) NOT NULL,
  unit            varchar(255) NOT NULL,
  unitpacking     varchar(255) NOT NULL,
  tax             text NOT NULL,
  note            text NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL,
  catalog_id      bigint,
  branch_id       int REFERENCES ds_branches(id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE: ds_medicine_batch
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_batch (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  batch           varchar(255) NOT NULL,
  expiry          varchar(10) NOT NULL,
  pqty            varchar(10) NOT NULL,
  qty             numeric(10,2) NOT NULL,
  saleprice       numeric(10,2) NOT NULL,
  purchaseprice   numeric(10,2) NOT NULL,
  discounttype    int NOT NULL,
  discount        numeric(10,2) NOT NULL,
  discountvalue   numeric(10,2) NOT NULL,
  tax             text NOT NULL,
  taxprice        numeric(10,2) NOT NULL,
  price           numeric(10,2) NOT NULL,
  sold            numeric(10,2) NOT NULL DEFAULT 0.00,
  medicine_id     int NOT NULL,
  purchase_id     int NOT NULL,
  status          boolean DEFAULT true NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_medicine_bill
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_bill (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  email           varchar(255) NOT NULL,
  mobile          int NOT NULL,
  doctor          varchar(255) NOT NULL,
  method          int NOT NULL,
  bill_date       date NOT NULL,
  items           text NOT NULL,
  subtotal        numeric(10,2) NOT NULL,
  tax             numeric(10,2) NOT NULL,
  discounttype    int NOT NULL,
  discount        varchar(10) NOT NULL,
  discount_value  numeric(10,2) NOT NULL,
  amount          numeric(10,2) NOT NULL,
  note            text NOT NULL,
  doctor_id       int NOT NULL,
  customer_id     int NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_medicine_purchase
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_purchase (
  id              serial PRIMARY KEY,
  supplier        int NOT NULL,
  date            date NOT NULL,
  total           numeric(10,2) NOT NULL,
  tax             numeric(10,2) NOT NULL,
  discounttype    int NOT NULL,
  discount        varchar(20) NOT NULL,
  discount_value  numeric(10,2) NOT NULL,
  amount          numeric(10,2) NOT NULL,
  note            text NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_purchases
-- (Simplified purchase orders used by server/routes/purchases.js)
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_purchases (
  id              serial PRIMARY KEY,
  supplier_id     int,
  total           numeric(12,2) NOT NULL DEFAULT 0,
  date            date,
  note            text,
  user_id         int,
  date_of_joining timestamp DEFAULT now()
);

-- ============================================================
-- TABLE: ds_purchase_items
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_purchase_items (
  id              serial PRIMARY KEY,
  purchase_id     int NOT NULL,
  medicine_id     int,
  medicine_name   varchar(255),
  quantity        int NOT NULL DEFAULT 1,
  price           numeric(12,2) NOT NULL DEFAULT 0
);

CREATE INDEX idx_purchase_items_purchase ON ds_purchase_items(purchase_id);

-- ============================================================
-- TABLE: ds_prescriptions
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_prescriptions (
  id              serial PRIMARY KEY,
  doctor_id       int NOT NULL REFERENCES ds_doctors(id) ON DELETE CASCADE,
  branch_id       int NOT NULL REFERENCES ds_branches(id) ON DELETE CASCADE,
  patient_name    varchar(255),
  patient_phone   varchar(20),
  notes           text,
  status          prescription_status DEFAULT 'pending',
  created_at      timestamp DEFAULT now()
);

-- ============================================================
-- TABLE: ds_prescription_items
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_prescription_items (
  id              serial PRIMARY KEY,
  prescription_id int NOT NULL REFERENCES ds_prescriptions(id) ON DELETE CASCADE,
  medicine_name   varchar(255) NOT NULL,
  dosage          varchar(100),
  duration        varchar(100),
  quantity        int DEFAULT 1,
  dispensed       boolean DEFAULT false
);

-- ============================================================
-- TABLE: ds_invoice
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_invoice (
  id              serial PRIMARY KEY,
  name            varchar(255),
  customer_id     int,
  total           numeric(12,2) DEFAULT 0.00,
  discount        numeric(12,2) DEFAULT 0.00,
  tax             numeric(12,2) DEFAULT 0.00,
  grand_total     numeric(12,2) DEFAULT 0.00,
  date_of_joining timestamp DEFAULT now(),
  status          varchar(50),
  payment_status  varchar(50),
  payment_method  varchar(50),
  branch_id       int REFERENCES ds_branches(id) ON DELETE SET NULL,
  doctor_id       int REFERENCES ds_doctors(id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE: ds_invoice_items
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_invoice_items (
  id          serial PRIMARY KEY,
  invoice_id  int NOT NULL REFERENCES ds_invoice(id) ON DELETE CASCADE,
  medicine_id int,
  quantity    int NOT NULL DEFAULT 1,
  price       numeric(12,2) NOT NULL DEFAULT 0.00
);

-- ============================================================
-- TABLE: ds_accounts
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_accounts (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  type            varchar(100) NOT NULL,
  description     text,
  balance         numeric(12,2) DEFAULT 0.00,
  status          boolean DEFAULT true,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL,
  account_number  varchar(100),
  bank_name       varchar(255),
  branch          varchar(255),
  ifsc_code       varchar(50)
);

-- ============================================================
-- TABLE: ds_account_transaction
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_account_transaction (
  id                serial PRIMARY KEY,
  account_id        int NOT NULL,
  type              varchar(50) NOT NULL,
  amount            numeric(12,2) NOT NULL,
  balance_after     numeric(12,2) NOT NULL,
  description       text,
  reference_type    varchar(50),
  reference_id      int,
  user_id           int NOT NULL,
  date_of_joining   timestamp NOT NULL,
  payment_method    varchar(100),
  check_number      varchar(100),
  transaction_date  timestamp,
  status            varchar(50)
);

-- ============================================================
-- TABLE: ds_expenses
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_expenses (
  id              serial PRIMARY KEY,
  expense_type_id int NOT NULL,
  amount          numeric(12,2) NOT NULL,
  date            date NOT NULL,
  description     text,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL,
  payment_method  int,
  account_id      int,
  status          varchar(50),
  reference       varchar(255)
);

-- ============================================================
-- TABLE: ds_expense_type
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_expense_type (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  description     text,
  status          boolean DEFAULT true,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_income
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_income (
  id              serial PRIMARY KEY,
  title           varchar(255) NOT NULL,
  amount          numeric(12,2) NOT NULL DEFAULT 0,
  date            date,
  user_id         int,
  date_of_joining timestamp DEFAULT now()
);

-- ============================================================
-- TABLE: ds_payments
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_payments (
  id              serial PRIMARY KEY,
  payer_id        varchar(255),
  email           varchar(255),
  txn_id          varchar(100),
  currency        varchar(3),
  amount          numeric(10,2),
  payment_date    timestamp,
  payment_method  varchar(100),
  is_online       int,
  gateway         varchar(255),
  invoice         int,
  patient_id      int,
  date_of_joining timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: ds_payment_method
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_payment_method (
  id              serial PRIMARY KEY,
  name            varchar(100) NOT NULL,
  description     varchar(255) NOT NULL,
  other           text NOT NULL,
  status          boolean NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_taxes
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_taxes (
  id              serial PRIMARY KEY,
  name            varchar(50) NOT NULL,
  rate            real NOT NULL,
  description     varchar(255) NOT NULL,
  other           text NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_items
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_items (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  currency        int NOT NULL,
  price           int NOT NULL,
  description     varchar(255) NOT NULL,
  other           varchar(255) NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_settings
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_settings (
  id                serial PRIMARY KEY,
  pharmacy_name     varchar(255),
  email             varchar(255),
  phone             varchar(50),
  address           text,
  created_at        timestamptz DEFAULT now(),
  updated_at        timestamptz DEFAULT now(),
  business_name     varchar(255),
  currency          varchar(20),
  tax_rate          numeric(5,2),
  logo              text,
  receipt_settings  text
);

-- ============================================================
-- TABLE: ds_plans
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_plans (
  id                      varchar(20) PRIMARY KEY,
  name                    varchar(100) NOT NULL,
  price_monthly           numeric(10,2) NOT NULL DEFAULT 0.00,
  price_yearly            numeric(10,2) NOT NULL DEFAULT 0.00,
  max_users               int NOT NULL DEFAULT 1,
  max_medicines           int NOT NULL DEFAULT 100,
  max_invoices_per_month  int NOT NULL DEFAULT 50,
  features                text NOT NULL,
  is_active               boolean NOT NULL DEFAULT true
);

-- ============================================================
-- TABLE: ds_subscriptions
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_subscriptions (
  id                    serial PRIMARY KEY,
  pharmacy_id           int NOT NULL DEFAULT 1,
  plan_id               varchar(20) NOT NULL DEFAULT 'free',
  status                subscription_status NOT NULL DEFAULT 'trialing',
  billing_cycle         billing_cycle NOT NULL DEFAULT 'monthly',
  current_period_start  timestamp NOT NULL,
  current_period_end    timestamp NOT NULL,
  trial_end             timestamp,
  cancelled_at          timestamp,
  created_at            timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscriptions_pharmacy ON ds_subscriptions(pharmacy_id);
CREATE INDEX idx_subscriptions_plan ON ds_subscriptions(plan_id);

-- ============================================================
-- TABLE: ds_subscription_invoices
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_subscription_invoices (
  id              serial PRIMARY KEY,
  subscription_id int NOT NULL,
  amount          numeric(10,2) NOT NULL,
  currency        varchar(10) NOT NULL DEFAULT 'INR',
  status          invoice_payment_status NOT NULL DEFAULT 'unpaid',
  billing_cycle   billing_cycle NOT NULL DEFAULT 'monthly',
  period_start    timestamp NOT NULL,
  period_end      timestamp NOT NULL,
  paid_at         timestamp,
  payment_method  varchar(100),
  transaction_id  varchar(255),
  created_at      timestamp NOT NULL DEFAULT now()
);

CREATE INDEX idx_sub_invoices_subscription ON ds_subscription_invoices(subscription_id);

-- ============================================================
-- TABLE: ds_menu
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_menu (
  id        serial PRIMARY KEY,
  name      varchar(255) NOT NULL,
  link      varchar(255) NOT NULL,
  icon      varchar(255) NOT NULL,
  parent    int NOT NULL DEFAULT 0,
  active    varchar(100) NOT NULL,
  status    boolean NOT NULL,
  priority  int NOT NULL
);

-- ============================================================
-- TABLE: ds_media
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_media (
  id              serial PRIMARY KEY,
  media           varchar(255) NOT NULL,
  ext             varchar(5) NOT NULL,
  status          boolean DEFAULT true NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: ds_attached_files
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_attached_files (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  file            varchar(255) NOT NULL,
  type            varchar(100) NOT NULL,
  size            int NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_noticeboard
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_noticeboard (
  id              serial PRIMARY KEY,
  title           varchar(255) NOT NULL,
  description     text NOT NULL,
  start_date      date NOT NULL,
  end_date        date NOT NULL,
  status          boolean NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_email_template
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_email_template (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  subject         varchar(255) NOT NULL,
  body            text NOT NULL,
  status          boolean NOT NULL,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_email_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_email_logs (
  id              serial PRIMARY KEY,
  template_id     int,
  to_email        varchar(255) NOT NULL,
  subject         varchar(255) NOT NULL,
  body            text NOT NULL,
  status          varchar(50),
  error           text,
  user_id         int NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_subscribe
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_subscribe (
  id              serial PRIMARY KEY,
  email           varchar(255) NOT NULL UNIQUE,
  status          boolean NOT NULL,
  date_of_joining timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_setting
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_setting (
  id      serial PRIMARY KEY,
  name    varchar(100) NOT NULL,
  data    text,
  status  boolean
);

-- ============================================================
-- TABLE: ds_salarytemplate
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_salarytemplate (
  id              serial PRIMARY KEY,
  grade           varchar(128) NOT NULL,
  basic_salary    varchar(20) NOT NULL,
  allowance       text NOT NULL,
  deduction       text NOT NULL,
  gross_salary    varchar(20) NOT NULL,
  total_allowance varchar(20) NOT NULL,
  total_deduction varchar(20) NOT NULL,
  net_salary      varchar(20) NOT NULL,
  date_of_joining timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: ds_staff_attendance
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_staff_attendance (
  id          serial PRIMARY KEY,
  staff_id    int NOT NULL,
  user_id     int NOT NULL,
  monthyear   varchar(10) NOT NULL,
  a1  varchar(3), a2  varchar(3), a3  varchar(3), a4  varchar(3),
  a5  varchar(3), a6  varchar(3), a7  varchar(3), a8  varchar(3),
  a9  varchar(3), a10 varchar(3), a11 varchar(3), a12 varchar(3),
  a13 varchar(3), a14 varchar(3), a15 varchar(3), a16 varchar(3),
  a17 varchar(3), a18 varchar(3), a19 varchar(3), a20 varchar(3),
  a21 varchar(3), a22 varchar(3), a23 varchar(3), a24 varchar(3),
  a25 varchar(3), a26 varchar(3), a27 varchar(3), a28 varchar(3),
  a29 varchar(3), a30 varchar(3), a31 varchar(3)
);

-- ============================================================
-- TABLE: ds_staff_payment
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_staff_payment (
  id                serial PRIMARY KEY,
  month_year        varchar(20) NOT NULL,
  month             int NOT NULL,
  gross_salary      varchar(20) NOT NULL,
  total_deduction   varchar(20) NOT NULL,
  net_salary        varchar(20) NOT NULL,
  method            int NOT NULL,
  advance           varchar(20) NOT NULL,
  deduction         varchar(20) NOT NULL,
  amount            varchar(20) NOT NULL,
  comments          text,
  salarytemplate    text NOT NULL,
  salarytemplate_id int NOT NULL,
  staff_id          int NOT NULL,
  user_id           int NOT NULL,
  date_of_joining   timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: ds_login_attempts
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_login_attempts (
  user_id       serial PRIMARY KEY,
  email         varchar(96) NOT NULL UNIQUE,
  ip            varchar(40) NOT NULL,
  count         int NOT NULL,
  date_added    timestamp NOT NULL,
  date_modified timestamp NOT NULL
);

-- ============================================================
-- TABLE: ds_employees
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_employees (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  role            varchar(100),
  salary          numeric(12,2) DEFAULT 0,
  date_of_joining timestamp DEFAULT now()
);

-- ============================================================
-- TABLE: ds_salary_payments
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_salary_payments (
  id              serial PRIMARY KEY,
  employee_id     int NOT NULL,
  amount          numeric(12,2) NOT NULL DEFAULT 0,
  month           varchar(10) NOT NULL,
  date_of_joining timestamp DEFAULT now()
);

CREATE INDEX idx_salary_payments_employee ON ds_salary_payments(employee_id);

-- ============================================================
-- TABLE: ds_inventory
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_inventory (
  id                serial PRIMARY KEY,
  catalog_id        int,
  medicine_name     varchar(255) NOT NULL,
  manufacturer_name varchar(255),
  hsn_code          varchar(50),
  barcode           varchar(100),
  batch_no          varchar(100),
  purchase_price    numeric(10,2) DEFAULT 0.00,
  selling_price     numeric(10,2) DEFAULT 0.00,
  mrp               numeric(10,2) DEFAULT 0.00,
  quantity          int DEFAULT 0,
  expiry_date       date,
  created_at        timestamptz DEFAULT now(),
  branch_id         int REFERENCES ds_branches(id) ON DELETE SET NULL
);

CREATE INDEX idx_inventory_catalog ON ds_inventory(catalog_id);
CREATE INDEX idx_inventory_medicine ON ds_inventory(medicine_name);
CREATE INDEX idx_inventory_branch ON ds_inventory(branch_id);

-- ============================================================
-- TABLE: ds_medicine_catalog
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_catalog (
  id                  bigint PRIMARY KEY,
  medicine_name       varchar(255) NOT NULL,
  manufacturer_name   varchar(255),
  medicine_type       varchar(50),
  pack_size           varchar(150),
  composition_1       varchar(255),
  composition_2       varchar(255),
  mrp                 numeric(10,2),
  is_discontinued     boolean DEFAULT false,
  created_at          timestamptz DEFAULT now()
);

CREATE INDEX idx_mc_name ON ds_medicine_catalog(medicine_name);
CREATE INDEX idx_mc_company ON ds_medicine_catalog(manufacturer_name);
CREATE INDEX idx_mc_comp1 ON ds_medicine_catalog(composition_1);
CREATE INDEX idx_mc_comp2 ON ds_medicine_catalog(composition_2);

-- GIN index for full-text search (replaces MySQL FULLTEXT)
CREATE INDEX idx_mc_fulltext ON ds_medicine_catalog
  USING gin (
    (medicine_name || ' ' || coalesce(composition_1, '') || ' ' || coalesce(composition_2, '')) gin_trgm_ops
  );

-- ============================================================
-- TABLE: ds_medicine_manufacturers
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_manufacturers (
  id          serial PRIMARY KEY,
  name        varchar(255) UNIQUE,
  created_at  timestamptz DEFAULT now()
);

-- ============================================================
-- TABLE: ds_medicine_salts
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_medicine_salts (
  id            bigserial PRIMARY KEY,
  medicine_id   bigint REFERENCES ds_medicine_catalog(id),
  salt_name     varchar(255)
);

-- ============================================================
-- TABLE: ds_homeopathy_medicines
-- ============================================================
CREATE TABLE IF NOT EXISTS ds_homeopathy_medicines (
  id              serial PRIMARY KEY,
  name            varchar(255) NOT NULL,
  symptoms        text NOT NULL,
  potencies       varchar(255),
  dosage_notes    text,
  category        varchar(100),
  is_active       boolean DEFAULT true,
  user_id         int,
  created_at      timestamp DEFAULT now(),
  updated_at      timestamp DEFAULT now()
);

-- ============================================================
-- TRIGGERS: Auto-update updated_at columns
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ds_branches_updated_at ON ds_branches;
CREATE TRIGGER trg_ds_branches_updated_at
  BEFORE UPDATE ON ds_branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_ds_doctors_updated_at ON ds_doctors;
CREATE TRIGGER trg_ds_doctors_updated_at
  BEFORE UPDATE ON ds_doctors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_ds_settings_updated_at ON ds_settings;
CREATE TRIGGER trg_ds_settings_updated_at
  BEFORE UPDATE ON ds_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_ds_homeopathy_updated_at ON ds_homeopathy_medicines;
CREATE TRIGGER trg_ds_homeopathy_updated_at
  BEFORE UPDATE ON ds_homeopathy_medicines
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SEED DATA: Subscription Plans (V2)
-- ============================================================

INSERT INTO ds_plans (id, name, price_monthly, price_yearly, max_users, max_medicines, max_invoices_per_month, features, is_active)
VALUES
  ('trial', 'Trial Pass', 0.00, 0.00, 1, 500, 999999,
   'Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches',
   true),
  ('basic', 'Chhota Chemist', 399.00, 4788.00, 3, 5000, 1000,
   'Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches,Doctors,Accounting,Employees,Reports,Settings',
   true),
  ('pro', 'Vyapaar Pro', 999.00, 11988.00, 999, 999999, 999999,
   'Dashboard,Medicines,Inventory,POS Billing,Customers,Suppliers,Sales,Purchases,Branches,Doctors,Accounting,Employees,Reports,Settings',
   true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price_monthly = EXCLUDED.price_monthly,
  price_yearly = EXCLUDED.price_yearly,
  max_users = EXCLUDED.max_users,
  max_medicines = EXCLUDED.max_medicines,
  max_invoices_per_month = EXCLUDED.max_invoices_per_month,
  features = EXCLUDED.features,
  is_active = EXCLUDED.is_active;

-- ============================================================
-- ROW LEVEL SECURITY (Supabase-specific)
-- ============================================================

ALTER TABLE ds_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_user_auth ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_user_role ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_branch_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_doctor_pharmacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_category ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_batch ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_bill ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_purchase ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_invoice ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_account_transaction ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_expense_type ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_income ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_payment_method ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_taxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_subscription_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_attached_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_noticeboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_email_template ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_subscribe ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_setting ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_salarytemplate ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_staff_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_staff_payment ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_salary_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_medicine_salts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE ds_homeopathy_medicines ENABLE ROW LEVEL SECURITY;

DO $$ DECLARE
  t text;
BEGIN
  FOR t IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    AND tablename IN (
      'ds_branches','ds_user_auth','ds_users','ds_user_role','ds_branch_invites',
      'ds_customers','ds_suppliers','ds_doctors','ds_doctor_pharmacy',
      'ds_medicine_category','ds_medicines','ds_medicine_batch','ds_medicine_bill',
      'ds_medicine_purchase','ds_purchases','ds_purchase_items',
      'ds_prescriptions','ds_prescription_items','ds_invoice','ds_invoice_items',
      'ds_accounts','ds_account_transaction','ds_expenses','ds_expense_type',
      'ds_income','ds_payments','ds_payment_method','ds_taxes','ds_items',
      'ds_settings','ds_plans','ds_subscriptions','ds_subscription_invoices',
      'ds_menu','ds_media','ds_attached_files','ds_noticeboard',
      'ds_email_template','ds_email_logs','ds_subscribe','ds_setting',
      'ds_salarytemplate','ds_staff_attendance','ds_staff_payment',
      'ds_login_attempts','ds_employees','ds_salary_payments',
      'ds_inventory','ds_medicine_catalog','ds_medicine_manufacturers','ds_medicine_salts',
      'ds_pharmacies','ds_homeopathy_medicines'
    )
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS "Allow all for authenticated" ON %I;
       CREATE POLICY "Allow all for authenticated" ON %I
         FOR ALL
         TO authenticated
         USING (true)
         WITH CHECK (true);',
      t, t
    );
  END LOOP;
END $$;

-- Allow anon read access to ds_plans (public pricing page)
DROP POLICY IF EXISTS "Allow anon read plans" ON ds_plans;
CREATE POLICY "Allow anon read plans" ON ds_plans
  FOR SELECT
  TO anon
  USING (true);

-- ============================================================
-- DONE: 53 tables, 4 enum types, 4 triggers, RLS on all tables
-- ============================================================
