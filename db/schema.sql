-- SubFlow Database Schema

CREATE TABLE plans (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  billing_cycle VARCHAR(20) DEFAULT 'monthly',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE promos (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
  eligible_plans VARCHAR(50)[],  -- NULL means valid for all plans
  max_uses INTEGER,
  use_count INTEGER DEFAULT 0,
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE promo_usage (
  id SERIAL PRIMARY KEY,
  promo_id INTEGER REFERENCES promos(id),
  user_id VARCHAR(100) NOT NULL,
  used_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE subscriptions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  plan_id VARCHAR(50) REFERENCES plans(id),
  price_paid DECIMAL(10, 2) NOT NULL,
  promo_code VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  cancelled_at TIMESTAMP
);

CREATE TABLE ab_test_events (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  variant VARCHAR(20) NOT NULL,  -- 'control' or 'treatment'
  viewed_at TIMESTAMP DEFAULT NOW(),
  converted_at TIMESTAMP,
  UNIQUE(user_id, variant)
);

CREATE TABLE conversion_events (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL,
  plan_id VARCHAR(50),
  variant VARCHAR(20),
  converted_at TIMESTAMP DEFAULT NOW()
);

-- Seed data
INSERT INTO plans VALUES ('basic', 'Basic', 9.99, 'monthly', NOW());
INSERT INTO plans VALUES ('pro', 'Pro', 19.99, 'monthly', NOW());
INSERT INTO plans VALUES ('enterprise', 'Enterprise', 49.99, 'monthly', NOW());

INSERT INTO promos (code, description, discount_percent, eligible_plans, max_uses, expires_at, is_active)
VALUES
  ('SAVE20', '20% off any plan', 20, NULL, 100, NOW() + INTERVAL '30 days', true),
  ('PROONLY', '30% off Pro plan only', 30, ARRAY['pro'], 50, NOW() + INTERVAL '30 days', true),
  ('ENTERPRISE50', '50% off Enterprise first month', 50, ARRAY['enterprise'], 20, NOW() + INTERVAL '7 days', true);
