from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.models import User
from app.schemas.schemas import UserRegister, UserLogin, Token

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", response_model=Token)
def register(data: UserRegister, db: Session = Depends(get_db)):
    # Check if user exists
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bu e-posta zaten kayıtlı"
        )

    # Body measurements estimation
    chest = data.chest_cm
    waist = data.waist_cm
    hip = data.hip_cm
    body_shape = None

    if data.height_cm and data.weight_kg and data.gender and data.age:
        from app.ml.body_analyzer import determine_body_shape

        # AI ile eksik ölçüleri tahmin et (Groq LLM)
        if not chest or not waist or not hip:
            from app.ml.body_agent import estimate_measurements_ai
            from app.core.config import get_settings

            estimated = estimate_measurements_ai(
                gender=data.gender,
                age=data.age,
                height_cm=data.height_cm,
                weight_kg=data.weight_kg,
                body_type=data.body_type or "average",
                api_key=get_settings().GROQ_API_KEY,
            )
            chest = chest or estimated["chest_cm"]
            waist = waist or estimated["waist_cm"]
            hip = hip or estimated["hip_cm"]

        # Determine body shape
        if chest and waist and hip:
            body_shape = determine_body_shape(
                gender=data.gender,
                chest_cm=chest,
                waist_cm=waist,
                hip_cm=hip,
            )

    user = User(
        email=data.email,
        password_hash=get_password_hash(data.password),
        full_name=data.full_name,
        gender=data.gender,
        age=data.age,
        height_cm=data.height_cm,
        weight_kg=data.weight_kg,
        chest_cm=chest,
        waist_cm=waist,
        hip_cm=hip,
        body_type=data.body_type,
        body_shape=body_shape,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": user.id})
    return Token(access_token=token)


@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-posta veya şifre hatalı"
        )

    token = create_access_token(data={"sub": user.id})
    return Token(access_token=token)
