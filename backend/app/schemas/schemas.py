from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# --- Auth ---
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hip_cm: Optional[float] = None
    body_type: Optional[str] = None  # slim, average, athletic, curvy, plus


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# --- User ---
class UserProfile(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hip_cm: Optional[float] = None
    body_shape: Optional[str] = None
    body_type: Optional[str] = None
    ai_analysis: Optional[str] = None
    credits: int = 3
    is_premium: bool = False

    class Config:
        from_attributes = True


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hip_cm: Optional[float] = None
    body_type: Optional[str] = None


# --- Try-On ---
class TryOnRequest(BaseModel):
    photo_id: str
    garment_id: str
    cloth_type: str = "upper"  # upper | lower | overall


class TryOnResultResponse(BaseModel):
    id: str
    status: str
    result_image_path: Optional[str] = None
    garment_image_path: Optional[str] = None
    photo_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
