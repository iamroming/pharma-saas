-- ============================================================
-- MedFlow Pharmacy SaaS - MySQL Database Export
-- Database: pharmacy (MySQL 8.0)
-- Host: 187.127.178.236
-- Exported: 2026-07-01
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------
-- TABLE: ds_branches
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `code` varchar(50) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text,
  `is_active` tinyint(1) DEFAULT '1',
  `pharmacy_id` bigint DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `manager_name` varchar(255) DEFAULT NULL,
  `opening_hours` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: users
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `firebase_uid` varchar(128) DEFAULT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `role` varchar(50) DEFAULT 'staff',
  `date_of_joining` datetime DEFAULT CURRENT_TIMESTAMP,
  `branch_id` int DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `invited_by` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `firebase_uid` (`firebase_uid`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_users
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `user_role` int DEFAULT NULL,
  `user_name` varchar(255) DEFAULT NULL,
  `firstname` varchar(255) NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` varchar(255) NOT NULL,
  `picture` varchar(255) NOT NULL,
  `address` text,
  `country` varchar(255) DEFAULT NULL,
  `bloodgroup` varchar(5) DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `dob` varchar(10) DEFAULT NULL,
  `salarytemplate_id` int DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `temp_hash` varchar(225) NOT NULL,
  `emailconfirmed` bit(1) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `date_of_joining` datetime NOT NULL,
  `firebase_uid` varchar(255) DEFAULT NULL,
  `auth_provider` varchar(50) DEFAULT NULL,
  `pharmacy_id` bigint DEFAULT NULL,
  `is_active` tinyint DEFAULT '1',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `user_name` (`user_name`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_user_role
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_user_role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `permission` text NOT NULL,
  `date_of_joining` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_customers
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `firstname` varchar(255) NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` varchar(255) NOT NULL,
  `address` text,
  `bloodgroup` varchar(5) DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `dob` varchar(10) DEFAULT NULL,
  `history` text,
  `other` text,
  `password` varchar(255) NOT NULL,
  `temp_hash` varchar(225) NOT NULL,
  `emailconfirmed` bit(1) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `branch_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `ds_customers_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_suppliers
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_suppliers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(100) NOT NULL,
  `address` text NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `branch_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `ds_suppliers_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_doctors
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_doctors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `specialization` varchar(255) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text,
  `is_active` tinyint(1) DEFAULT '1',
  `pharmacy_id` bigint DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `qualification` varchar(255) DEFAULT NULL,
  `experience_years` int DEFAULT NULL,
  `consultation_fee` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_doctor_pharmacy
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_doctor_pharmacy` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doctor_id` int NOT NULL,
  `branch_id` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `commission_rate` decimal(5,2) DEFAULT NULL,
  `notes` text,
  `assigned_date` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_doctor_branch` (`doctor_id`, `branch_id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `ds_doctor_pharmacy_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `ds_doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ds_doctor_pharmacy_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_medicine_category
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_medicine_category` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_medicines
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_medicines` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `company` varchar(255) NOT NULL,
  `generic` text NOT NULL,
  `medicine_group` varchar(255) NOT NULL,
  `category` int NOT NULL,
  `storebox` varchar(255) NOT NULL,
  `minlevel` varchar(100) NOT NULL,
  `reorderlevel` varchar(100) NOT NULL,
  `unit` varchar(255) NOT NULL,
  `unitpacking` varchar(255) NOT NULL,
  `tax` text NOT NULL,
  `note` text NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `catalog_id` bigint DEFAULT NULL,
  `branch_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `ds_medicines_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_medicine_batch
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_medicine_batch` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `batch` varchar(255) NOT NULL,
  `expiry` varchar(10) NOT NULL,
  `pqty` varchar(10) NOT NULL,
  `qty` decimal(10,2) NOT NULL,
  `saleprice` decimal(10,2) NOT NULL,
  `purchaseprice` decimal(10,2) NOT NULL,
  `discounttype` int NOT NULL,
  `discount` decimal(10,2) NOT NULL,
  `discountvalue` decimal(10,2) NOT NULL,
  `tax` text NOT NULL,
  `taxprice` decimal(10,2) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `sold` decimal(10,2) NOT NULL DEFAULT '0.00',
  `medicine_id` int NOT NULL,
  `purchase_id` int NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_medicine_bill
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_medicine_bill` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` int NOT NULL,
  `doctor` varchar(255) NOT NULL,
  `method` int NOT NULL,
  `bill_date` date NOT NULL,
  `items` text NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `tax` decimal(10,2) NOT NULL,
  `discounttype` int NOT NULL,
  `discount` varchar(10) NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `note` text NOT NULL,
  `doctor_id` int NOT NULL,
  `customer_id` int NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_medicine_purchase
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_medicine_purchase` (
  `id` int NOT NULL AUTO_INCREMENT,
  `supplier` int NOT NULL,
  `date` date NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `tax` decimal(10,2) NOT NULL,
  `discounttype` int NOT NULL,
  `discount` varchar(20) NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `note` text NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_prescriptions
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_prescriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doctor_id` int NOT NULL,
  `branch_id` int NOT NULL,
  `patient_name` varchar(255) DEFAULT NULL,
  `patient_phone` varchar(20) DEFAULT NULL,
  `notes` text,
  `status` enum('pending','dispensed','cancelled') DEFAULT 'pending',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `doctor_id` (`doctor_id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `ds_prescriptions_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `ds_doctors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ds_prescriptions_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_prescription_items
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_prescription_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prescription_id` int NOT NULL,
  `medicine_name` varchar(255) NOT NULL,
  `dosage` varchar(100) DEFAULT NULL,
  `duration` varchar(100) DEFAULT NULL,
  `quantity` int DEFAULT '1',
  `dispensed` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `prescription_id` (`prescription_id`),
  CONSTRAINT `ds_prescription_items_ibfk_1` FOREIGN KEY (`prescription_id`) REFERENCES `ds_prescriptions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_invoice
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_invoice` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `customer_id` int DEFAULT NULL,
  `total` decimal(12,2) DEFAULT '0.00',
  `discount` decimal(12,2) DEFAULT '0.00',
  `tax` decimal(12,2) DEFAULT '0.00',
  `grand_total` decimal(12,2) DEFAULT '0.00',
  `date_of_joining` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(50) DEFAULT NULL,
  `payment_status` varchar(50) DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `branch_id` int DEFAULT NULL,
  `doctor_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `doctor_id` (`doctor_id`),
  CONSTRAINT `ds_invoice_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ds_invoice_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `ds_doctors` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_invoice_items
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_invoice_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `invoice_id` int NOT NULL,
  `medicine_id` int DEFAULT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `price` decimal(12,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  KEY `invoice_id` (`invoice_id`),
  CONSTRAINT `ds_invoice_items_ibfk_1` FOREIGN KEY (`invoice_id`) REFERENCES `ds_invoice` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_accounts
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `description` text,
  `balance` decimal(12,2) DEFAULT '0.00',
  `status` tinyint(1) DEFAULT '1',
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `account_number` varchar(100) DEFAULT NULL,
  `bank_name` varchar(255) DEFAULT NULL,
  `branch` varchar(255) DEFAULT NULL,
  `ifsc_code` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_account_transaction
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_account_transaction` (
  `id` int NOT NULL AUTO_INCREMENT,
  `account_id` int NOT NULL,
  `type` varchar(50) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `balance_after` decimal(12,2) NOT NULL,
  `description` text,
  `reference_type` varchar(50) DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `payment_method` varchar(100) DEFAULT NULL,
  `check_number` varchar(100) DEFAULT NULL,
  `transaction_date` datetime DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_expenses
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_expenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `expense_type_id` int NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `date` date NOT NULL,
  `description` text,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  `payment_method` int DEFAULT NULL,
  `account_id` int DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `reference` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_expense_type
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_expense_type` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `status` tinyint(1) DEFAULT '1',
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_payments
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `payer_id` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `txn_id` varchar(100) DEFAULT NULL,
  `currency` varchar(3) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  `payment_method` varchar(100) DEFAULT NULL,
  `is_online` int DEFAULT NULL,
  `gateway` varchar(255) DEFAULT NULL,
  `invoice` int DEFAULT NULL,
  `patient_id` int DEFAULT NULL,
  `date_of_joining` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_payment_method
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_payment_method` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL,
  `other` text NOT NULL,
  `status` tinyint(1) NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_taxes
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_taxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `rate` float NOT NULL,
  `description` varchar(255) NOT NULL,
  `other` text NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_items
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `currency` int NOT NULL,
  `price` int NOT NULL,
  `description` varchar(255) NOT NULL,
  `other` varchar(255) NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_settings
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pharmacy_name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `address` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `business_name` varchar(255) DEFAULT NULL,
  `currency` varchar(20) DEFAULT NULL,
  `tax_rate` decimal(5,2) DEFAULT NULL,
  `logo` text,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: ds_plans
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_plans` (
  `id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `price_monthly` decimal(10,2) NOT NULL DEFAULT '0.00',
  `price_yearly` decimal(10,2) NOT NULL DEFAULT '0.00',
  `max_users` int NOT NULL DEFAULT '1',
  `max_medicines` int NOT NULL DEFAULT '100',
  `max_invoices_per_month` int NOT NULL DEFAULT '50',
  `features` text NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_subscriptions
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_subscriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pharmacy_id` int NOT NULL DEFAULT '1',
  `plan_id` varchar(20) NOT NULL DEFAULT 'free',
  `status` enum('active','trialing','past_due','cancelled','expired') NOT NULL DEFAULT 'trialing',
  `billing_cycle` enum('monthly','yearly') NOT NULL DEFAULT 'monthly',
  `current_period_start` datetime NOT NULL,
  `current_period_end` datetime NOT NULL,
  `trial_end` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `pharmacy_id` (`pharmacy_id`),
  KEY `plan_id` (`plan_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_subscription_invoices
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_subscription_invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subscription_id` int NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'INR',
  `status` enum('paid','unpaid','void') NOT NULL DEFAULT 'unpaid',
  `billing_cycle` enum('monthly','yearly') NOT NULL DEFAULT 'monthly',
  `period_start` datetime NOT NULL,
  `period_end` datetime NOT NULL,
  `paid_at` datetime DEFAULT NULL,
  `payment_method` varchar(100) DEFAULT NULL,
  `transaction_id` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `subscription_id` (`subscription_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_menu
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_menu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `link` varchar(255) NOT NULL,
  `icon` varchar(255) NOT NULL,
  `parent` int NOT NULL DEFAULT '0',
  `active` varchar(100) NOT NULL,
  `status` tinyint(1) NOT NULL,
  `priority` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_media
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_media` (
  `id` int NOT NULL AUTO_INCREMENT,
  `media` varchar(255) NOT NULL,
  `ext` varchar(5) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `user_id` int NOT NULL,
  `date_of_joining` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_attached_files
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_attached_files` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `file` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `size` int NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_noticeboard
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_noticeboard` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` tinyint(1) NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_email_template
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_email_template` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `status` tinyint(1) NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_email_logs
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_email_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` int DEFAULT NULL,
  `to_email` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `status` varchar(50) DEFAULT NULL,
  `error` text,
  `user_id` int NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_subscribe
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_subscribe` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `status` tinyint(1) NOT NULL,
  `date_of_joining` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_setting
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_setting` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `data` text,
  `status` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_salarytemplate
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_salarytemplate` (
  `id` int NOT NULL AUTO_INCREMENT,
  `grade` varchar(128) NOT NULL,
  `basic_salary` varchar(20) NOT NULL,
  `allowance` text NOT NULL,
  `deduction` text NOT NULL,
  `gross_salary` varchar(20) NOT NULL,
  `total_allowance` varchar(20) NOT NULL,
  `total_deduction` varchar(20) NOT NULL,
  `net_salary` varchar(20) NOT NULL,
  `date_of_joining` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_staff_attendance
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_staff_attendance` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `staff_id` int NOT NULL,
  `user_id` int NOT NULL,
  `monthyear` varchar(10) NOT NULL,
  `a1` varchar(3) DEFAULT NULL,
  `a2` varchar(3) DEFAULT NULL,
  `a3` varchar(3) DEFAULT NULL,
  `a4` varchar(3) DEFAULT NULL,
  `a5` varchar(3) DEFAULT NULL,
  `a6` varchar(3) DEFAULT NULL,
  `a7` varchar(3) DEFAULT NULL,
  `a8` varchar(3) DEFAULT NULL,
  `a9` varchar(3) DEFAULT NULL,
  `a10` varchar(3) DEFAULT NULL,
  `a11` varchar(3) DEFAULT NULL,
  `a12` varchar(3) DEFAULT NULL,
  `a13` varchar(3) DEFAULT NULL,
  `a14` varchar(3) DEFAULT NULL,
  `a15` varchar(3) DEFAULT NULL,
  `a16` varchar(3) DEFAULT NULL,
  `a17` varchar(3) DEFAULT NULL,
  `a18` varchar(3) DEFAULT NULL,
  `a19` varchar(3) DEFAULT NULL,
  `a20` varchar(3) DEFAULT NULL,
  `a21` varchar(3) DEFAULT NULL,
  `a22` varchar(3) DEFAULT NULL,
  `a23` varchar(3) DEFAULT NULL,
  `a24` varchar(3) DEFAULT NULL,
  `a25` varchar(3) DEFAULT NULL,
  `a26` varchar(3) DEFAULT NULL,
  `a27` varchar(3) DEFAULT NULL,
  `a28` varchar(3) DEFAULT NULL,
  `a29` varchar(3) DEFAULT NULL,
  `a30` varchar(3) DEFAULT NULL,
  `a31` varchar(3) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_staff_payment
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_staff_payment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `month_year` varchar(20) NOT NULL,
  `month` int NOT NULL,
  `gross_salary` varchar(20) NOT NULL,
  `total_deduction` varchar(20) NOT NULL,
  `net_salary` varchar(20) NOT NULL,
  `method` int NOT NULL,
  `advance` varchar(20) NOT NULL,
  `deduction` varchar(20) NOT NULL,
  `amount` varchar(20) NOT NULL,
  `comments` text,
  `salarytemplate` text NOT NULL,
  `salarytemplate_id` int NOT NULL,
  `staff_id` int NOT NULL,
  `user_id` int NOT NULL,
  `date_of_joining` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: ds_login_attempts
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ds_login_attempts` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(96) NOT NULL,
  `ip` varchar(40) NOT NULL,
  `count` int NOT NULL,
  `date_added` datetime NOT NULL,
  `date_modified` datetime NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- -----------------------------------------------------------
-- TABLE: inventory
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `catalog_id` int DEFAULT NULL,
  `medicine_name` varchar(255) NOT NULL,
  `manufacturer_name` varchar(255) DEFAULT NULL,
  `hsn_code` varchar(50) DEFAULT NULL,
  `barcode` varchar(100) DEFAULT NULL,
  `batch_no` varchar(100) DEFAULT NULL,
  `purchase_price` decimal(10,2) DEFAULT '0.00',
  `selling_price` decimal(10,2) DEFAULT '0.00',
  `mrp` decimal(10,2) DEFAULT '0.00',
  `quantity` int DEFAULT '0',
  `expiry_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `branch_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `catalog_id` (`catalog_id`),
  KEY `medicine_name` (`medicine_name`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `inventory_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `ds_branches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: medicine_catalog
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `medicine_catalog` (
  `id` bigint NOT NULL,
  `medicine_name` varchar(255) NOT NULL,
  `manufacturer_name` varchar(255) DEFAULT NULL,
  `medicine_type` varchar(50) DEFAULT NULL,
  `pack_size` varchar(150) DEFAULT NULL,
  `composition_1` varchar(255) DEFAULT NULL,
  `composition_2` varchar(255) DEFAULT NULL,
  `mrp` decimal(10,2) DEFAULT NULL,
  `is_discontinued` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_name` (`medicine_name`),
  KEY `idx_company` (`manufacturer_name`),
  KEY `idx_comp1` (`composition_1`),
  KEY `idx_comp2` (`composition_2`),
  KEY `idx_medicine_name` (`medicine_name`),
  KEY `idx_composition1` (`composition_1`),
  KEY `idx_composition2` (`composition_2`),
  KEY `idx_manufacturer` (`manufacturer_name`),
  FULLTEXT KEY `medicine_name` (`medicine_name`,`composition_1`,`composition_2`),
  FULLTEXT KEY `medicine_name_2` (`medicine_name`,`composition_1`,`composition_2`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: medicine_manufacturers
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `medicine_manufacturers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: medicine_salts
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `medicine_salts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `medicine_id` bigint DEFAULT NULL,
  `salt_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `medicine_id` (`medicine_id`),
  CONSTRAINT `medicine_salts_ibfk_1` FOREIGN KEY (`medicine_id`) REFERENCES `medicine_catalog` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- -----------------------------------------------------------
-- TABLE: pharmacies
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pharmacies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `pharmacy_name` varchar(255) DEFAULT NULL,
  `owner_name` varchar(255) DEFAULT NULL,
  `gst_number` varchar(50) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS = 1;
