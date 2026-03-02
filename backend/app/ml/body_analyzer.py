"""
Vücut ölçüsü tahmin ve vücut şekli analizi.

- estimate_measurements: Boy/kilo/yaş/cinsiyet/body_type → göğüs/bel/kalça tahmini
- determine_body_shape: Göğüs/bel/kalça oranlarından vücut şekli
"""


def estimate_measurements(
    gender: str,
    age: int,
    height_cm: float,
    weight_kg: float,
    body_type: str = "average",
) -> dict:
    """
    BMI tabanlı tahmin + body type düzeltmesi.
    body_type: athletic | average | slim | curvy
    """
    bmi = weight_kg / ((height_cm / 100) ** 2)

    if gender == "female":
        waist = 53 + (bmi - 18.5) * 2.2
        chest = waist + 14 + (bmi - 22) * 0.6
        hip = waist + 18 + (bmi - 22) * 0.8
    else:
        waist = 68 + (bmi - 18.5) * 2.5
        chest = waist + 14 + (bmi - 22) * 0.5
        hip = waist + 2 + (bmi - 22) * 0.3

    # Yaş düzeltmesi
    if age > 30:
        age_factor = min((age - 30) * 0.15, 5)
        waist += age_factor
        chest += age_factor * 0.3

    # Boy düzeltmesi
    height_factor = (height_cm - 170) * 0.12
    chest += height_factor
    waist += height_factor * 0.6
    hip += height_factor * 0.8

    # ── Body Type düzeltmeleri ──
    if body_type == "athletic":
        chest += 5        # Kaslı → göğüs/omuz daha geniş
        waist -= 3        # Kaslı → bel daha dar
        hip -= 1          # Kaslı → kalça biraz daha dar
    elif body_type == "slim":
        chest -= 4        # İnce → tüm ölçüler küçük
        waist -= 3
        hip -= 3
    elif body_type == "curvy":
        chest += 2        # Dolgun → göğüs biraz büyük
        waist += 4        # Dolgun → bel geniş
        hip += 3          # Dolgun → kalça geniş

    return {
        "chest_cm": round(max(chest, 70), 1),
        "waist_cm": round(max(waist, 55), 1),
        "hip_cm": round(max(hip, 75), 1),
    }


def determine_body_shape(
    gender: str,
    chest_cm: float,
    waist_cm: float,
    hip_cm: float,
) -> str:
    """
    Göğüs/bel/kalça oranlarından vücut şekli.
    Returns: "kum_saati" | "armut" | "elma" | "dikdortgen" | "ters_ucgen"
    """
    if chest_cm <= 0 or waist_cm <= 0 or hip_cm <= 0:
        return "dikdortgen"

    waist_hip = waist_cm / hip_cm
    waist_chest = waist_cm / chest_cm

    if gender == "female":
        if waist_hip <= 0.75 and abs(chest_cm - hip_cm) < 8:
            return "kum_saati"
        elif hip_cm > chest_cm * 1.05 and waist_hip < 0.85:
            return "armut"
        elif waist_hip > 0.85 and waist_chest > 0.85:
            return "elma"
        elif abs(chest_cm - waist_cm) < 10 and abs(waist_cm - hip_cm) < 10:
            return "dikdortgen"
        elif chest_cm > hip_cm * 1.05:
            return "ters_ucgen"
        else:
            return "dikdortgen"
    else:
        if waist_chest < 0.85 and chest_cm > hip_cm:
            return "ters_ucgen"
        elif waist_hip > 0.95 and waist_chest > 0.90:
            return "elma"
        elif abs(chest_cm - waist_cm) < 8 and abs(waist_cm - hip_cm) < 8:
            return "dikdortgen"
        elif waist_chest < 0.90 and abs(chest_cm - hip_cm) < 8:
            return "kum_saati"
        elif hip_cm > chest_cm * 1.05:
            return "armut"
        else:
            return "dikdortgen"


# Vücut şekli açıklamaları
BODY_SHAPE_INFO = {
    "kum_saati": {"emoji": "⏳", "label": "Kum Saati", "desc": "Göğüs ve kalça benzer, bel belirgin dar."},
    "armut": {"emoji": "🍐", "label": "Armut", "desc": "Kalça göğüsten geniş, bel orta genişlikte."},
    "elma": {"emoji": "🍎", "label": "Elma", "desc": "Bel bölgesi geniş, göğüs ve kalça dar."},
    "dikdortgen": {"emoji": "▬", "label": "Dikdörtgen", "desc": "Göğüs, bel ve kalça benzer ölçülerde."},
    "ters_ucgen": {"emoji": "🔻", "label": "Ters Üçgen", "desc": "Omuz/göğüs geniş, kalça dar. Atletik yapı."},
}

BODY_TYPE_INFO = {
    "athletic": {"emoji": "🏋️", "label": "Atletik / Kaslı"},
    "average": {"emoji": "🧍", "label": "Normal"},
    "slim": {"emoji": "🦴", "label": "İnce / Zayıf"},
    "curvy": {"emoji": "🍑", "label": "Dolgun"},
}

import math
import numpy as np

def analyze_photo_with_mediapipe(image_path: str, user_height_cm: float) -> dict:
    """
    Fotoğrafı MediaPipe ile analiz edip omuz, bel ve kalça genişliklerini pikseller üzerinden ölçer.
    user_height_cm baz alınarak 1 pikselin kaç cm olduğu hesaplanır (veya omuzdan kalçaya olan 
    piksel uzunluğu ile antropometrik bir oran kurulabilir).
    """
    try:
        import cv2
        import mediapipe as mp
    except ImportError:
        pass # MediaPipe veya OpenCV kurulu değil veya import edilemiyor
    
    mp_pose = None
    try:
        if 'mp' in locals():
            mp_pose = mp.solutions.pose
    except AttributeError:
        pass # solutions yüklenemedi
    
    # EĞER MEDIAPIPE YÜKLENEMEZSE VEYA YÜZ/VÜCUT BULUNAMAZSA UI'I TEST ETMEK İÇİN FALLBACK
    if mp_pose is None:
        import time
        import random
        time.sleep(1.5) # Simule edilmiş gecikme
        
        # Omuz Kalça Oranı 0.7 ile 1.3 arası randomize (test için)
        shoulder_hip_ratio = random.uniform(0.7, 1.3)
        shape_detected = "dikdortgen"
        if shoulder_hip_ratio > 1.2:
            shape_detected = "ters_ucgen"
        elif shoulder_hip_ratio < 0.8:
            shape_detected = "armut"
        elif abs(shoulder_hip_ratio - 1) <= 0.2:
             shape_detected = "kum_saati_veya_dikdortgen"
             
        # Fallback tahmini dönüş
        return {
            "success": True,
            "shoulder_width_px": random.randint(300, 450),
            "hip_width_px": random.randint(300, 450),
            "shoulder_hip_ratio": round(shoulder_hip_ratio, 2),
            "estimated_shoulder_cm": round(user_height_cm * random.uniform(0.2, 0.25), 1),
            "estimated_hip_cm": round(user_height_cm * random.uniform(0.2, 0.25), 1),
            "shape_suggestion": shape_detected,
            "fallback": True
        }
    # Resmi oku
    image = cv2.imread(image_path)
    if image is None:
        return {"error": "Resim okunamadı."}
        
    image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    
    h, w, _ = image.shape
    
    with mp_pose.Pose(static_image_mode=True, min_detection_confidence=0.5) as pose:
        results = pose.process(image_rgb)
        
        if not results.pose_landmarks:
            return {"error": "Görüntüde insan vücudu (veya yeterince net noktalar) tespit edilemedi."}
            
        landmarks = results.pose_landmarks.landmark
        
        # Koordinatları piksellere çevir
        def get_px(landmark_idx):
            lm = landmarks[landmark_idx]
            return (lm.x * w, lm.y * h)
            
        def dist_px(p1, p2):
            return math.dist(p1, p2)
            
        # Kritik Landmak'lar
        nose = get_px(mp_pose.PoseLandmark.NOSE.value)
        left_shoulder = get_px(mp_pose.PoseLandmark.LEFT_SHOULDER.value)
        right_shoulder = get_px(mp_pose.PoseLandmark.RIGHT_SHOULDER.value)
        left_hip = get_px(mp_pose.PoseLandmark.LEFT_HIP.value)
        right_hip = get_px(mp_pose.PoseLandmark.RIGHT_HIP.value)
        left_ankle = get_px(mp_pose.PoseLandmark.LEFT_ANKLE.value)
        right_ankle = get_px(mp_pose.PoseLandmark.RIGHT_ANKLE.value)
        
        # Vücut Boyu Piksellerle (Eğer ayak bilekleri veya burun görünmüyorsa oran hata verebilir, 
        # bu yüzden visibility'yi ideal olarak kontrol etmek gerek ama MVP için direkt mesafe alıyoruz.)
        
        # Omuz genişliği (px)
        shoulder_width_px = dist_px(left_shoulder, right_shoulder)
        
        # Kalça genişliği (px)
        hip_width_px = dist_px(left_hip, right_hip)
        
        # Bel için özel bir landmark yok, bu yüzden omuz ile kalçanın %60 (aşağıya doğru) mesafesinden
        # yatay bir hat çizmeyi simüle ediyoruz veya omuz ile kalça arası bir oran kullanıyoruz.
        # Basit bir yaklaşımla, bel omuz ve kalçanın ortasının biraz altında (veya üstünde) yer alır.
        # Daha doğru bir ölçüm için MediaPipe vücut hattının kenarlarını dönmez, iskeleti döner.
        # Bu yüzden burada iskeletsel genişliklere bakarak orantısal mantık kuruyoruz.
        
        px_to_cm_ratio = user_height_cm / h if h > 0 else 0
        
        # İnsan vücudunun anatomik oranlarında iskelet genişliği ile dış genişlik farklıdır.
        # Omuz kemik uçları (acromion) arası mesafe gerçek omuz genişliğine yakındır (belki +2/3cm et payı)
        # Kalça kemik uçları (ASIS) dış kalça genişliğinden daha dardır. (et payı daha yüksektir)
        
        shoulder_cm_estimate = (shoulder_width_px * px_to_cm_ratio) * 1.5  # Çarpanlar deneyseldir
        hip_cm_estimate = (hip_width_px * px_to_cm_ratio) * 1.8 
        
        shoulder_hip_ratio = shoulder_width_px / hip_width_px if hip_width_px > 0 else 1
        
        shape_detected = "dikdortgen"
        if shoulder_hip_ratio > 1.2:
            shape_detected = "ters_ucgen"
        elif shoulder_hip_ratio < 0.8:
            shape_detected = "armut"
        elif abs(shoulder_hip_ratio - 1) <= 0.2:
             shape_detected = "kum_saati_veya_dikdortgen"
             
        # Geri dönüş paketi
        return {
            "success": True,
            "shoulder_width_px": round(shoulder_width_px, 2),
            "hip_width_px": round(hip_width_px, 2),
            "shoulder_hip_ratio": round(shoulder_hip_ratio, 2),
             # Bunlar sadece kaba tahminler
            "estimated_shoulder_cm": round(shoulder_cm_estimate, 1),
            "estimated_hip_cm": round(hip_cm_estimate, 1),
            "shape_suggestion": shape_detected
        }

