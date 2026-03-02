import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, JSON, Integer
from sqlalchemy.orm import relationship
from app.core.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    chest_cm = Column(Float, nullable=True)
    waist_cm = Column(Float, nullable=True)
    hip_cm = Column(Float, nullable=True)
    age = Column(Integer, nullable=True)
    body_shape = Column(String, nullable=True)  # kum_saati, armut, elma, dikdortgen, ters_ucgen
    body_type = Column(String, nullable=True)   # slim, average, athletic, curvy, plus
    ai_analysis = Column(String, nullable=True)  # cached AI body analysis text
    credits = Column(Integer, default=999, nullable=False)
    is_premium = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    photos = relationship("UserPhoto", back_populates="user")
    tryon_results = relationship("TryOnResult", back_populates="user")


class UserPhoto(Base):
    __tablename__ = "user_photos"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    photo_path = Column(String, nullable=False)
    is_primary = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="photos")


class Garment(Base):
    __tablename__ = "garments"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    image_path = Column(String, nullable=False)
    source_url = Column(String, nullable=True)
    category = Column(String, nullable=True)  # upper, lower, dress
    brand = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class TryOnResult(Base):
    __tablename__ = "tryon_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    photo_id = Column(String, ForeignKey("user_photos.id"), nullable=False)
    garment_id = Column(String, ForeignKey("garments.id"), nullable=False)
    result_image_path = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending, processing, completed, failed
    metadata_ = Column("metadata", JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="tryon_results")
    photo = relationship("UserPhoto")
    garment = relationship("Garment")
