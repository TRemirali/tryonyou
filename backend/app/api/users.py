from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import oauth2_scheme, decode_access_token
from app.models.models import User
from app.schemas.schemas import UserProfile, UserProfileUpdate

router = APIRouter(prefix="/api/users", tags=["Users"])


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_access_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token geçersiz")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    return user


@router.get("/me", response_model=UserProfile)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserProfile)
def update_profile(
    data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(current_user, key, value)

    # Recalculate body shape if measurements exist
    if current_user.chest_cm and current_user.waist_cm and current_user.hip_cm and current_user.gender:
        from app.ml.body_analyzer import determine_body_shape
        current_user.body_shape = determine_body_shape(
            gender=current_user.gender,
            chest_cm=current_user.chest_cm,
            waist_cm=current_user.waist_cm,
            hip_cm=current_user.hip_cm,
        )

    # Clear AI analysis cache when body data changes
    body_fields = {"gender", "age", "height_cm", "weight_kg", "chest_cm", "waist_cm", "hip_cm", "body_type"}
    if body_fields & set(update_data.keys()):
        current_user.ai_analysis = None

    db.commit()
    db.refresh(current_user)
    return current_user

