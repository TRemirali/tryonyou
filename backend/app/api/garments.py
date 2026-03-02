"""Kıyafet Kütüphanesi API"""
import os
import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.users import get_current_user
from app.models.models import User, Garment

router = APIRouter(prefix="/api/garments", tags=["Garments"])


def _to_relative_path(path: str) -> str:
    """Absolute path'i URL-servable relative path'e çevir."""
    if not path:
        return path
    if path.startswith("uploads/"):
        return path
    match = re.search(r"uploads[\\/].*", path)
    return match.group().replace("\\", "/") if match else path


@router.get("")
def list_garments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kullanıcının kıyafet kütüphanesini listele"""
    garments = (
        db.query(Garment)
        .filter(Garment.user_id == current_user.id)
        .order_by(Garment.created_at.desc())
        .all()
    )
    return [
        {
            "id": g.id,
            "image_path": _to_relative_path(g.image_path),
            "category": g.category,
            "brand": g.brand,
            "created_at": g.created_at,
        }
        for g in garments
    ]


@router.delete("/{garment_id}")
def delete_garment(
    garment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kıyafeti kütüphaneden sil"""
    garment = (
        db.query(Garment)
        .filter(Garment.id == garment_id, Garment.user_id == current_user.id)
        .first()
    )
    if not garment:
        raise HTTPException(status_code=404, detail="Kıyafet bulunamadı")

    # Delete file from disk
    if garment.image_path and os.path.exists(garment.image_path):
        try:
            os.remove(garment.image_path)
        except OSError:
            pass

    db.delete(garment)
    db.commit()
    return {"message": "Kıyafet silindi"}
