-- 创建数据库和用户（如果不存在）
CREATE DATABASE IF NOT EXISTS memecho_chat;
CREATE USER IF NOT EXISTS memecho WITH PASSWORD 'memecho_password';
GRANT ALL PRIVILEGES ON DATABASE memecho_chat TO memecho;

-- 使用 memecho_chat 数据库
\c memecho_chat;

-- 创建聊天会话表
CREATE TABLE IF NOT EXISTS chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    memory_lib_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255),
    metadata JSONB
);

-- 创建聊天消息表
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_message_id VARCHAR(255),
    assistant_message_id VARCHAR(255),
    usage JSONB,
    metadata JSONB
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_messages_session_id ON chat_messages (session_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON chat_messages (timestamp);
CREATE INDEX IF NOT EXISTS idx_sessions_updated_at ON chat_sessions (updated_at);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON chat_sessions (user_id);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_chat_sessions_updated_at 
    BEFORE UPDATE ON chat_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
