from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import get_settings
from app.models.models import User
from app.api.users import get_current_user

router = APIRouter(prefix="/api/agent", tags=["Agent"])


@router.post("/body-analysis")
def body_analysis(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    AI body analysis — sonucu cache'le, tekrar çağrıda DB'den döner.
    Böylece her istekte kredi harcanmaz.
    """
    # Cache kontrolü — zaten analiz varsa tekrar API çağrısı yapma
    if current_user.ai_analysis:
        return {"analysis": current_user.ai_analysis, "cached": True}

    try:
        from app.ml.body_agent import generate_body_analysis

        # AI analiz üret (sync fonksiyon)
        analysis = generate_body_analysis(
            gender=current_user.gender,
            age=current_user.age,
            height_cm=current_user.height_cm,
            weight_kg=current_user.weight_kg,
            chest_cm=current_user.chest_cm,
            waist_cm=current_user.waist_cm,
            hip_cm=current_user.hip_cm,
            body_shape=current_user.body_shape,
            body_type=current_user.body_type,
            api_key=get_settings().GROQ_API_KEY,
        )

        # Cache'le
        current_user.ai_analysis = analysis
        db.commit()

        return {"analysis": analysis, "cached": False}
    except Exception as e:
        # Hata olsa bile kullanıcıya bir şey döndür
        return {"analysis": f"Analiz şu anda yapılamadı. Lütfen daha sonra tekrar dene. ({str(e)[:50]})", "cached": False}


@router.delete("/body-analysis/cache")
def clear_analysis_cache(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Profil güncellendiğinde cache temizlenir."""
    current_user.ai_analysis = None
    db.commit()
    return {"cleared": True}


@router.post("/chat")
def chat_with_advisor(
    body: dict,
    current_user: User = Depends(get_current_user),
):
    """
    AI Stil Danışmanı ile sohbet.
    body: { "messages": [{"role": "user", "content": "..."}, ...] }
    """
    try:
        from app.ml.body_agent import chat_style_advisor

        messages = body.get("messages", [])
        if not messages:
            return {"reply": "Merhaba! 👋 Sana nasıl yardımcı olabilirim?"}

        reply = chat_style_advisor(
            messages=messages,
            gender=current_user.gender,
            age=current_user.age,
            height_cm=current_user.height_cm,
            weight_kg=current_user.weight_kg,
            chest_cm=current_user.chest_cm,
            waist_cm=current_user.waist_cm,
            hip_cm=current_user.hip_cm,
            body_shape=current_user.body_shape,
            body_type=current_user.body_type,
            api_key=get_settings().GROQ_API_KEY,
        )
        return {"reply": reply}
    except Exception as e:
        return {"reply": f"Şu anda yanıt veremedim, tekrar dene. 😊"}


@router.post("/measure-photo/{photo_id}")
def measure_photo(
    photo_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Kullanıcının seçtiği fotoğrafı MediaPipe ile analiz ederek vücut hatlarını (omuz, bel, kalça) ölçer
    ve milimetrik/pixel bazlı fit (beden) önerisi sunar.
    """
    from app.models.models import UserPhoto
    from app.ml.body_analyzer import analyze_photo_with_mediapipe
    import os

    # Fotoğrafı bul
    photo = db.query(UserPhoto).filter(
        UserPhoto.id == photo_id,
        UserPhoto.user_id == current_user.id
    ).first()

    if not photo:
        return {"error": "Fotoğraf bulunamadı."}

    # photo.photo_path is something like "uploads/photos/..."
    # The current file is in tryonyou/backend/app/api/agent.py
    # `os.path.dirname(__file__)` gives `app/api`
    # We need to go up two levels to reach `backend`
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    
    # Eger fotoğraf yolu uploads/ ile başlıyorsa, direkt backend dizininde aramak mantıklıdır.
    full_photo_path = os.path.join(base_dir, photo.photo_path) if not os.path.isabs(photo.photo_path) else photo.photo_path

    if not os.path.exists(full_photo_path):
         return {"error": f"Fotoğraf dosyası diskte bulunamadı: {full_photo_path}"}

    # Kullanıcının boyunu al
    # Eğer boyu sıfır/boş ise ortalama bir boy (örn. 170) kullan.
    user_height = current_user.height_cm if current_user.height_cm else 170.0

    try:
        # Analizi çalıştır
        analysis_result = analyze_photo_with_mediapipe(full_photo_path, user_height)
        
        if "error" in analysis_result:
            return {"error": analysis_result["error"]}
            
        # İsteğe bağlı: Çıkan sonuçları (ör: estimated_shoulder_cm) veritabanında current_user'a kaydedebilirsin.
        # current_user.body_shape = analysis_result["shape_suggestion"]
        # db.commit()

        # Fit tavsiyesi metni oluştur
        shape_detected = analysis_result.get("shape_suggestion", "dikdortgen")
        fit_advice = ""
        if shape_detected == "ters_ucgen":
             fit_advice = "Omuz yapınız geniş (Ters Üçgen). Dar kalıp (Slim Fit) üst giyimler omuzlarınızı fazla sarabilir, 'Regular' kesimleri tercih etmeniz rahatlık açısından önerilir."
        elif shape_detected == "armut":
             fit_advice = "Kalça bölgeniz omuzlarınıza göre daha geniş (Armut). Üst bedende bedeninize oturan, alt bedende (pantolon/etek) ise A-kesim veya 'Relaxed Fit' modeller size çok yakışacaktır."
        elif shape_detected == "kum_saati_veya_dikdortgen":
             fit_advice = "Omuz ve kalça oranınız dengeli. Bel oyuntunuza göre 'Slim Fit' kıyafetler vücudunuza tam oturacaktır."

        analysis_result["fit_advice"] = fit_advice
        return {"success": True, "analysis": analysis_result}
        
    except Exception as e:
        return {"error": f"Analiz sırasında beklenmeyen bir hata oluştu: {str(e)}"}
