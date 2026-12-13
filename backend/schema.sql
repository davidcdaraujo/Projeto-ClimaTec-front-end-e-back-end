-- ClimaTec - Gestão de serviços de ar-condicionado (limpeza, instalação e conserto)
-- FACET-SNP-310 - Trabalho Final (2026.2)
-- Uso: mysql -u USUARIO -p < backend/schema.sql

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS climatec;
CREATE DATABASE climatec CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE climatec;

-- Usuários do sistema (login com JWT)
CREATE TABLE usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  senha_hash  VARCHAR(100) NOT NULL,
  criado_em   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade secundária: clientes
CREATE TABLE clientes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  telefone    VARCHAR(20)  NOT NULL,
  cep         CHAR(8)      NOT NULL,
  endereco    VARCHAR(150) NOT NULL,
  cidade      VARCHAR(100) NOT NULL,
  uf          CHAR(2)      NOT NULL,
  criado_em   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade principal: serviços (cada serviço pertence a um cliente)
CREATE TABLE servicos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  tipo          VARCHAR(20)    NOT NULL,   -- Limpeza, Instalação ou Conserto
  equipamento   VARCHAR(100)   NOT NULL,   -- ex.: Split LG Dual Inverter
  btus          INT            NOT NULL,   -- capacidade do aparelho
  valor         DECIMAL(10,2)  NOT NULL,
  data_servico  DATE           NOT NULL,
  concluido     BOOLEAN        NOT NULL DEFAULT FALSE,
  pago          BOOLEAN        NOT NULL DEFAULT FALSE,
  observacoes   VARCHAR(500)   NULL,
  cliente_id    INT            NOT NULL,
  criado_em     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_servicos_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE INDEX idx_servicos_equipamento ON servicos (equipamento);
CREATE INDEX idx_servicos_data ON servicos (data_servico);

-- Usuário de teste (fictício)
-- e-mail: teste@climatec.com | senha: 123456  (gravada como hash bcrypt)
INSERT INTO usuarios (nome, email, senha_hash) VALUES
('Usuário de Teste', 'teste@climatec.com', '$2a$10$C6O2zowDFYIFvsk9KG.rvecPpf4NYVTYKUcDT4nkYS1tyKx6j3rx.');

-- Dados de exemplo (fictícios)
INSERT INTO clientes (nome, telefone, cep, endereco, cidade, uf) VALUES
('Mercado Bom Preço',     '(66) 3531-1111', '78550000', 'Av. das Itaúbas, 1500 - Centro', 'Sinop', 'MT'),
('Clínica Vida Saudável', '(65) 98888-2222', '78005000', 'Rua Barão de Melgaço, 300 - Centro Sul', 'Cuiabá', 'MT'),
('Escritório Contábil Alfa', '(66) 97777-3333', '78455000', 'Av. Mato Grosso, 820 - Centro', 'Lucas do Rio Verde', 'MT'),
('João da Silva',         '(66) 99666-4444', '78550000', 'Rua das Nogueiras, 45 - Jardim Botânico', 'Sinop', 'MT');

INSERT INTO servicos (tipo, equipamento, btus, valor, data_servico, concluido, pago, observacoes, cliente_id) VALUES
('Instalação', 'Split LG Dual Inverter',      12000,  650.00, '2026-10-05', TRUE,  TRUE,  'Instalação no escritório do gerente.', 1),
('Limpeza',    'Split Samsung WindFree',      18000,  180.00, '2026-11-12', TRUE,  TRUE,  NULL, 1),
('Conserto',   'Cassete Midea 4 vias',        36000,  420.00, '2026-11-20', TRUE,  FALSE, 'Troca do capacitor do compressor.', 2),
('Limpeza',    'Split Gree Eco Garden',        9000,  150.00, '2026-12-02', FALSE, FALSE, 'Cliente pediu para ligar antes.', 2),
('Instalação', 'Piso-teto Elgin',             30000, 1200.00, '2026-12-15', FALSE, FALSE, 'Agendado. Levar suporte reforçado.', 3),
('Conserto',   'Split Consul Bem Estar',       12000,  280.00, '2026-12-01', TRUE,  TRUE,  'Vazamento de gás corrigido.', 4);
