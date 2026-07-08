-- Migration: Add Branch Support and Doctors Table (PostgreSQL / Supabase)
-- Date: 2026-06-26
-- NOTE: All tables below are already created by supabase_schema_v2.sql
-- This file is kept for reference only.

-- Tables already exist in Supabase schema:
--   ds_branches, ds_doctors, ds_doctor_pharmacy, ds_prescriptions, ds_prescription_items
-- All branch_id FKs already added to: ds_inventory, ds_medicines, ds_customers, ds_invoice, ds_suppliers, ds_user_auth
-- Default 'Main Branch' seed data already inserted
