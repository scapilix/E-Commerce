-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    price NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_email TEXT,
    status TEXT NOT NULL,
    amount_total NUMERIC NOT NULL,
    payment_method_types TEXT[],
    stripe_session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Inserir Dados Básicos para a Nova Estética de Moda Premium
INSERT INTO products (sku, name, description, category, price) VALUES
('ES-V01', 'Vestido Seda Minimalista', 'Vestido longo em seda pura de corte enviesado. Caimento perfeito que abraça o corpo.', 'Vestidos', 1590.00),
('ES-A01', 'Bracelete Ouro 18k Essentia', 'Joia contemporânea de traços esculpidos, acabamento polido e minimalista.', 'Acessórios', 3450.00),
('ES-C01', 'Slingback Couro Nude', 'Salto esculpido com ajuste anatômico e bico fino. Sofisticação atemporal.', 'Calçados', 890.00);

-- ATENÇÃO: Para criar o admin, vá até Authentication > User Management no Supabase e crie um usuário com:
-- Email: admin@antigravity.com
-- Senha: A sua escolha.
-- O painel de admin da loja já está configurado para permitir o acesso desse e-mail.
