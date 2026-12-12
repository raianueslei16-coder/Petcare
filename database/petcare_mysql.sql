-- =====================================================
-- PetCare - Banco de dados MySQL (8.0+ ou MariaDB 10.5+)
-- =====================================================
CREATE DATABASE IF NOT EXISTS petcare
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE petcare;
 
-- 1) Usuários (tutores e profissionais fazem login aqui)
CREATE TABLE users (
  id            CHAR(36)     NOT NULL DEFAULT (UUID()),
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL,
  phone         VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,           -- nunca guardar senha pura
  is_professional TINYINT(1) NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;
 
-- 2) Profissionais (cuidador ou veterinário) - 1 para 1 com users
CREATE TABLE professionals (
  id        CHAR(36)      NOT NULL,
  type      ENUM('caregiver','vet') NOT NULL,
  address   VARCHAR(255),
  years     INT,
  specialty VARCHAR(120),
  price     DECIMAL(10,2),
  rating    DECIMAL(2,1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  CONSTRAINT fk_prof_user FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
 
-- 3) Pets (cada pet pertence a um tutor)
CREATE TABLE pets (
  id         CHAR(36)     NOT NULL DEFAULT (UUID()),
  owner_id   CHAR(36)     NOT NULL,
  species    VARCHAR(40),
  name       VARCHAR(80)  NOT NULL,
  color      VARCHAR(40),
  gender     VARCHAR(20),
  breed      VARCHAR(80),
  age        INT,
  weight     DECIMAL(5,2),
  neutered   TINYINT(1),
  vaccinated TINYINT(1),
  notes      TEXT,
  PRIMARY KEY (id),
  CONSTRAINT fk_pet_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
 
-- 4) Agendamentos (os "pedidos" de serviço)
--    Obs.: `date` e `time` viraram appointment_date / appointment_time
--    para evitar palavras reservadas. A API converte para os nomes do app.
CREATE TABLE appointments (
  id               CHAR(36)     NOT NULL DEFAULT (UUID()),
  user_id          CHAR(36)     NOT NULL,        -- tutor
  professional_id  CHAR(36)     NOT NULL,
  pet_id           CHAR(36),                     -- qual pet será atendido
  title            VARCHAR(120),
  appointment_date DATE,
  appointment_time TIME,
  place            VARCHAR(255),
  status           ENUM('Agendado','Pendente','Confirmado','Recusado')
                   NOT NULL DEFAULT 'Agendado',
  price            DECIMAL(10,2),
  conversation_id  VARCHAR(80),                  -- "<idTutor>_<idProfissional>"
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_ap_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_ap_prof FOREIGN KEY (professional_id) REFERENCES professionals(id),
  CONSTRAINT fk_ap_pet  FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL,
  INDEX idx_ap_user (user_id),
  INDEX idx_ap_prof (professional_id)
) ENGINE=InnoDB;
 
-- 5) Pagamentos (divisão 70% profissional / 30% plataforma calculada sozinha)
CREATE TABLE payments (
  id                  CHAR(36)      NOT NULL DEFAULT (UUID()),
  appointment_id      CHAR(36)      NOT NULL,
  method              VARCHAR(20),               -- 'cartao' ou 'pix'
  amount              DECIMAL(10,2) NOT NULL,
  professional_amount DECIMAL(10,2) AS (ROUND(amount * 0.70, 2)) STORED,
  platform_amount     DECIMAL(10,2) AS (ROUND(amount * 0.30, 2)) STORED,
  status              VARCHAR(20)   NOT NULL DEFAULT 'pendente',
  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_pay_ap FOREIGN KEY (appointment_id) REFERENCES appointments(id)
) ENGINE=InnoDB;
 
-- 6) Avaliações (o painel do profissional mostra nota e quantidade de avaliações)
CREATE TABLE reviews (
  id              CHAR(36)   NOT NULL DEFAULT (UUID()),
  appointment_id  CHAR(36)   NOT NULL,
  professional_id CHAR(36)   NOT NULL,
  user_id         CHAR(36)   NOT NULL,
  stars           TINYINT    NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment         TEXT,
  created_at      TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_ap (appointment_id),
  CONSTRAINT fk_rev_ap   FOREIGN KEY (appointment_id)  REFERENCES appointments(id),
  CONSTRAINT fk_rev_prof FOREIGN KEY (professional_id) REFERENCES professionals(id),
  CONSTRAINT fk_rev_user FOREIGN KEY (user_id)         REFERENCES users(id)
) ENGINE=InnoDB;
 
-- =====================================================
-- Dados de teste (senha é só um texto de exemplo, na API use bcrypt)
-- =====================================================
INSERT INTO users (id, name, email, phone, password_hash, is_professional) VALUES
  ('u-tutor-1', 'Maria Souza', 'maria@email.com', '75999990001', 'hash_exemplo', 0),
  ('u-vet-1',   'Dr. João Lima', 'joao@email.com', '75999990002', 'hash_exemplo', 1);
 
INSERT INTO professionals (id, type, address, years, specialty, price, rating) VALUES
  ('u-vet-1', 'vet', 'Alagoinhas - BA', 8, 'Clínico geral', 120.00, 4.8);
 
INSERT INTO pets (id, owner_id, species, name, breed, age, weight, vaccinated) VALUES
  ('p-1', 'u-tutor-1', 'Cachorro', 'Thor', 'Vira-lata', 3, 12.50, 1);
 
INSERT INTO appointments (id, user_id, professional_id, pet_id, title,
                          appointment_date, appointment_time, place, price, conversation_id)
VALUES ('a-1', 'u-tutor-1', 'u-vet-1', 'p-1', 'Consulta veterinária',
        '2026-12-15', '14:00:00', 'Clínica PetCare', 120.00, 'u-tutor-1_u-vet-1');
 
INSERT INTO payments (id, appointment_id, method, amount, status)
VALUES ('pg-1', 'a-1', 'pix', 120.00, 'pago');
 
-- =====================================================
-- Consultas úteis
-- =====================================================
-- Agendamentos de um tutor:
-- SELECT a.*, u.name AS profissional
--   FROM appointments a
--   JOIN users u ON u.id = a.professional_id
--  WHERE a.user_id = 'u-tutor-1';
 
-- Ganhos de um profissional:
-- SELECT SUM(p.professional_amount) AS total, COUNT(*) AS servicos
--   FROM payments p
--   JOIN appointments a ON a.id = p.appointment_id
--  WHERE a.professional_id = 'u-vet-1' AND p.status = 'pago';