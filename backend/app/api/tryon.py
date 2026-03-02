import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import get_settings
from app.api.users import get_current_user
from app.models.models import User, UserPhoto, Garment, TryOnResult
from app.schemas.schemas import TryOnRequest, TryOnResultResponse
from app.ml.tryon_engine import run_tryon

settings = get_settings()
router = APIRouter(prefix="/api/tryon", tags=["Try-On"])


@router.post("/upload-photo")
async def upload_photo(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kullanıcı fotoğrafı yükle"""
    user_dir = str(current_user.id)
    upload_dir = os.path.join(settings.UPLOAD_DIR, "photos", user_dir)
    os.makedirs(upload_dir, exist_ok=True)

    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(upload_dir, filename)

    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)

    photo = UserPhoto(
        user_id=current_user.id,
        photo_path=filepath,
        is_primary=True,
    )
    db.add(photo)
    db.commit()
    db.refresh(photo)

    return {"id": photo.id, "photo_path": f"uploads/photos/{user_dir}/{filename}"}


@router.post("/upload-garment")
async def upload_garment(
    file: UploadFile = File(...),
    category: str = "upper",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kıyafet görseli yükle"""
    user_dir = str(current_user.id)
    upload_dir = os.path.join(settings.UPLOAD_DIR, "garments", user_dir)
    os.makedirs(upload_dir, exist_ok=True)

    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(upload_dir, filename)

    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)

    # Arka planı otomatik sil (rembg)
    try:
        from app.ml.garment_processor import remove_background_from_garment
        # Orijinal resmin üzerine saydam(transparan) PNG halini yazar
        remove_background_from_garment(filepath, filepath)
    except Exception as e:
        import logging
        logging.error(f"Arka plan silme işlemi başarisiz oldu: {e}")

    garment = Garment(
        user_id=current_user.id,
        image_path=filepath,
        category=category,
    )
    db.add(garment)
    db.commit()
    db.refresh(garment)

    return {"id": garment.id, "image_path": f"uploads/garments/{user_dir}/{filename}", "category": category}


@router.post("/process", response_model=TryOnResultResponse)
async def process_tryon(
    data: TryOnRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sanal deneme işlemini başlat"""
    # Validate photo and garment exist
    photo = db.query(UserPhoto).filter(
        UserPhoto.id == data.photo_id,
        UserPhoto.user_id == current_user.id,
    ).first()
    if not photo:
        raise HTTPException(status_code=404, detail="Fotoğraf bulunamadı")

    garment = db.query(Garment).filter(Garment.id == data.garment_id).first()
    if not garment:
        raise HTTPException(status_code=404, detail="Kıyafet bulunamadı")

    # Create try-on result record
    result = TryOnResult(
        user_id=current_user.id,
        photo_id=photo.id,
        garment_id=garment.id,
        status="processing",
    )
    db.add(result)
    db.commit()
    db.refresh(result)

    # Run try-on
    try:
        result_url_path = await run_tryon(
            person_image_path=photo.photo_path,
            garment_image_path=garment.image_path,
            result_id=result.id,
            cloth_type=data.cloth_type,
        )
        result.result_image_path = result_url_path
        result.status = "completed"
    except Exception as e:
        result.status = "failed"
        result.metadata_ = {"error": str(e)}

    db.commit()
    db.refresh(result)
    return result


@router.get("/my-photos")
def get_my_photos(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kullanıcının kayıtlı kişisel fotoğraflarını listele"""
    photos = (
        db.query(UserPhoto)
        .filter(UserPhoto.user_id == current_user.id)
        .order_by(UserPhoto.created_at.desc())
        .all()
    )
    result = []
    for p in photos:
        path = p.photo_path
        if path and not path.startswith("uploads/"):
            import re
            match = re.search(r"uploads[\\/].*", path)
            path = match.group().replace("\\", "/") if match else path
        result.append({"id": p.id, "photo_path": path, "created_at": p.created_at})
    return result


@router.delete("/photos/{photo_id}")
def delete_photo(
    photo_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kişisel fotoğrafı sil"""
    photo = db.query(UserPhoto).filter(
        UserPhoto.id == photo_id,
        UserPhoto.user_id == current_user.id,
    ).first()
    if not photo:
        raise HTTPException(status_code=404, detail="Fotoğraf bulunamadı")
    if photo.photo_path and os.path.exists(photo.photo_path):
        try:
            os.remove(photo.photo_path)
        except OSError:
            pass
    db.delete(photo)
    db.commit()
    return {"detail": "Fotoğraf silindi"}


@router.get("/my-garments")
def get_my_garments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kullanıcının gardrobundaki kıyafetleri listele"""
    garments = (
        db.query(Garment)
        .filter(Garment.user_id == current_user.id)
        .order_by(Garment.created_at.desc())
        .all()
    )
    result = []
    for g in garments:
        path = g.image_path
        if path and not path.startswith("uploads/"):
            import re
            match = re.search(r"uploads[\\/].*", path)
            path = match.group().replace("\\", "/") if match else path
        result.append({"id": g.id, "image_path": path, "category": g.category, "created_at": g.created_at})
    return result


@router.delete("/garments/{garment_id}")
def delete_garment(
    garment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Gardroptan kıyafet sil"""
    garment = db.query(Garment).filter(
        Garment.id == garment_id,
        Garment.user_id == current_user.id,
    ).first()
    if not garment:
        raise HTTPException(status_code=404, detail="Kıyafet bulunamadı")
    if garment.image_path and os.path.exists(garment.image_path):
        try:
            os.remove(garment.image_path)
        except OSError:
            pass
    db.delete(garment)
    db.commit()
    return {"detail": "Kıyafet silindi"}


@router.get("/results")
def get_results(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Kullanıcının deneme sonuçlarını listele"""
    results = (
        db.query(TryOnResult)
        .filter(TryOnResult.user_id == current_user.id)
        .order_by(TryOnResult.created_at.desc())
        .limit(50)
        .all()
    )

    response = []
    for r in results:
        garment_path = None
        photo_path = None
        if r.garment:
            garment_path = r.garment.image_path
            # Convert absolute to relative if needed
            if garment_path and not garment_path.startswith("uploads/"):
                import re
                match = re.search(r"uploads[\\/].*", garment_path)
                garment_path = match.group().replace("\\", "/") if match else garment_path
        if r.photo:
            photo_path = r.photo.photo_path
            if photo_path and not photo_path.startswith("uploads/"):
                import re
                match = re.search(r"uploads[\\/].*", photo_path)
                photo_path = match.group().replace("\\", "/") if match else photo_path

        response.append({
            "id": r.id,
            "status": r.status,
            "result_image_path": r.result_image_path,
            "garment_image_path": garment_path,
            "photo_path": photo_path,
            "created_at": r.created_at,
        })
    return response


@router.delete("/results/{result_id}")
def delete_result(
    result_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Deneme sonucunu sil"""
    result = db.query(TryOnResult).filter(
        TryOnResult.id == result_id,
        TryOnResult.user_id == current_user.id,
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Sonuç bulunamadı")

    # Delete result image file if it exists
    if result.result_image_path:
        file_path = os.path.join(settings.UPLOAD_DIR, "..", result.result_image_path)
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass

    db.delete(result)
    db.commit()
    return {"detail": "Sonuç silindi"}
