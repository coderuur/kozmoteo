from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, Text
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=True)
    hashed_password = Column(String, nullable=True)
    auth_provider = Column(String, default="anonymous") # "anonymous" | "google"
    google_id = Column(String, unique=True, index=True, nullable=True)
    archetype = Column(String, nullable=True)
    belief_vector = Column(String, nullable=True) # Son vektör JSON string
    gender = Column(String, nullable=True)
    is_verified = Column(Boolean, default=False)
    token = Column(String, unique=True, index=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class UserTestHistory(Base):
    __tablename__ = "user_test_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True, nullable=False)
    test_type = Column(String, default="short")
    archetype = Column(String, nullable=False)
    similarity_percentage = Column(Integer, nullable=False)
    belief_name = Column(String, nullable=False)
    vector_5d = Column(String, nullable=False) # JSON
    created_at = Column(DateTime, default=datetime.utcnow)

class MatchSession(Base):
    __tablename__ = "match_sessions"

    id = Column(String, primary_key=True, index=True)
    user1_name = Column(String)
    user1_archetype = Column(String, nullable=True)
    user2_name = Column(String)
    user2_archetype = Column(String)
    user2_gender = Column(String)
    compatibility = Column(Integer)
    intent = Column(String)
    is_revealed = Column(Boolean, default=False)
    reveal_requested_by = Column(String, nullable=True)
    is_closed = Column(Boolean, default=False)
    closed_by = Column(String, nullable=True)
    is_ai_companion = Column(Boolean, default=True)
    room_secret = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    sender = Column(String) # "user", "partner", "system"
    sender_name = Column(String)
    text = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)


class ChatReport(Base):
    __tablename__ = "chat_reports"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True, nullable=False)
    reporter_client_id = Column(String, index=True, nullable=True)
    reported_partner_name = Column(String, nullable=True)
    reason = Column(String, nullable=False)
    details = Column(Text, nullable=True)
    evidence_excerpt = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class Friendship(Base):
    __tablename__ = "friendships"

    id = Column(Integer, primary_key=True, index=True)
    requester_username = Column(String, index=True, nullable=False)
    addressee_username = Column(String, index=True, nullable=False)
    status = Column(String, default="pending", index=True)  # "pending" | "accepted" | "declined"
    archetype = Column(String, nullable=True)
    compatibility = Column(Integer, default=85)
    is_ai_friend = Column(Boolean, default=False)
    dm_session_id = Column(String, unique=True, index=True, nullable=True)
    dm_room_secret = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class Confession(Base):
    __tablename__ = "confessions"

    id = Column(Integer, primary_key=True, index=True)
    archetype = Column(String, nullable=False, index=True)
    text = Column(Text, nullable=False)
    echo_count = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
