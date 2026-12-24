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
    is_banned = Column(Boolean, default=False)
    ban_reason = Column(String, nullable=True)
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
    status = Column(String, default="open", index=True)  # "open" | "resolved"
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class SafetyAlert(Base):
    __tablename__ = "safety_alerts"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, index=True, nullable=False)  # cocuk_istismari | teror | agir_taciz_tehdit
    room_type = Column(String, default="anon_chat")        # anon_chat | friend_dm | group_chat
    room_id = Column(String, index=True, nullable=False)
    sender_handle = Column(String, index=True, nullable=True)
    offending_message = Column(Text, nullable=False)
    context_messages = Column(Text, nullable=True)         # JSON son gecici mesajlar
    status = Column(String, default="open", index=True)    # open | resolved
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class BannedHandle(Base):
    __tablename__ = "banned_handles"

    id = Column(Integer, primary_key=True, index=True)
    handle = Column(String, unique=True, index=True, nullable=False)
    reason = Column(String, nullable=True)
    banned_by = Column(String, default="ugur")
    created_at = Column(DateTime, default=datetime.utcnow)


class AnonGroup(Base):
    __tablename__ = "anon_groups"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    creator_handle = Column(String, index=True, nullable=False)
    room_secret = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class AnonGroupMember(Base):
    __tablename__ = "anon_group_members"

    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(String, index=True, nullable=False)
    member_handle = Column(String, index=True, nullable=False)
    anon_alias = Column(String, nullable=False)
    joined_at = Column(DateTime, default=datetime.utcnow)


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


class HingeProfile(Base):
    __tablename__ = "hinge_profiles"

    id = Column(Integer, primary_key=True, index=True)
    actor_handle = Column(String, unique=True, index=True, nullable=False)
    anon_alias = Column(String, nullable=False)
    gender = Column(String, nullable=False, default="male")          # male | female
    target_gender = Column(String, nullable=False, default="any")    # male | female | any
    intent = Column(String, nullable=False, default="flirt")         # flirt | friend | both
    city = Column(String, nullable=True)
    age_band = Column(String, nullable=True)                         # 18-22 | 23-27 | 28-34 | 35+
    archetype = Column(String, nullable=False, default="KOZMİK YOLCU")
    belief_name = Column(String, nullable=True)
    vector_5d = Column(String, nullable=False, default="[0.5,0.5,0.5,0.5,0.5]")
    prompts_json = Column(Text, nullable=False, default="[]")        # JSON list of 3 prompts
    voice_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True, index=True)
    last_rose_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, index=True)


class HingeInteraction(Base):
    __tablename__ = "hinge_interactions"

    id = Column(Integer, primary_key=True, index=True)
    from_handle = Column(String, index=True, nullable=False)
    to_handle = Column(String, index=True, nullable=False)
    action = Column(String, nullable=False, index=True)              # like | rose | pass
    target_prompt_id = Column(String, nullable=True)
    target_prompt_question = Column(String, nullable=True)
    target_prompt_answer = Column(Text, nullable=True)
    comment = Column(Text, nullable=True)
    status = Column(String, default="pending", index=True)           # pending | matched | declined
    match_session_id = Column(String, nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
