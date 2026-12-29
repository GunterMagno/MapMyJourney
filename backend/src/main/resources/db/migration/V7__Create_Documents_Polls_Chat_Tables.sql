-- MapMyJourney - Migración V7
-- Fecha: 2025-12-15
-- Descripcion: Crear tablas de documentos, votaciones y chat

-- Secuencias
CREATE SEQUENCE IF NOT EXISTS documents_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS polls_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS poll_options_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS poll_votes_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS chat_messages_id_seq START WITH 1 INCREMENT BY 1;

-- Tabla de documentos
CREATE TABLE IF NOT EXISTS documents (
    id BIGINT PRIMARY KEY DEFAULT nextval('documents_id_seq'),
    trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    uploaded_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    file_url TEXT NOT NULL,
    file_size BIGINT,
    mime_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_document_trip_id ON documents(trip_id);
CREATE INDEX IF NOT EXISTS idx_document_type ON documents(type);
CREATE INDEX IF NOT EXISTS idx_document_uploaded_by ON documents(uploaded_by_user_id);

-- Tabla de votaciones (polls)
CREATE TABLE IF NOT EXISTS polls (
    id BIGINT PRIMARY KEY DEFAULT nextval('polls_id_seq'),
    trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    created_by_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    question VARCHAR(500) NOT NULL,
    is_closed BOOLEAN DEFAULT FALSE NOT NULL,
    multiple_selection BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_poll_trip_id ON polls(trip_id);
CREATE INDEX IF NOT EXISTS idx_poll_is_closed ON polls(is_closed);
CREATE INDEX IF NOT EXISTS idx_poll_created_by ON polls(created_by_user_id);

-- Tabla de opciones de votación
CREATE TABLE IF NOT EXISTS poll_options (
    id BIGINT PRIMARY KEY DEFAULT nextval('poll_options_id_seq'),
    poll_id BIGINT NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    text VARCHAR(200) NOT NULL,
    vote_count INTEGER DEFAULT 0 NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_poll_option_poll_id ON poll_options(poll_id);

-- Tabla de votos de votación
CREATE TABLE IF NOT EXISTS poll_votes (
    id BIGINT PRIMARY KEY DEFAULT nextval('poll_votes_id_seq'),
    poll_id BIGINT NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    option_id BIGINT NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (poll_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_poll_vote_poll_id ON poll_votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_poll_vote_user_id ON poll_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_poll_vote_option_id ON poll_votes(option_id);

-- Tabla de mensajes de chat
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT PRIMARY KEY DEFAULT nextval('chat_messages_id_seq'),
    trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    sender_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    edited BOOLEAN DEFAULT FALSE NOT NULL,
    deleted BOOLEAN DEFAULT FALSE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chat_trip_id ON chat_messages(trip_id);
CREATE INDEX IF NOT EXISTS idx_chat_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_sender ON chat_messages(sender_user_id);
