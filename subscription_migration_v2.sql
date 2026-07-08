-- Subscription Plans V2 - MedFlow (PostgreSQL)
-- Trial Pass + Chhota Chemist + Vyapaar Pro

-- Clear old plans and insert new ones
DELETE FROM ds_plans;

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

-- Update existing subscription to trial if it was on old plans
UPDATE ds_subscriptions SET plan_id = 'trial' WHERE plan_id IN ('free', 'enterprise');
