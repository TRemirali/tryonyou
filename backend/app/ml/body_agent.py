"""
AI Body Analysis Agent — Groq (Llama 3.3 70B) tabanlı:
1. Vücut ölçüsü tahmini (göğüs, bel, kalça) — body_type ağırlıklı
2. Kişiselleştirilmiş vücut analizi

Groq ücretsiz tier: 30 RPM, günlük 14.400 istek — cache ile yeterli.
"""

import json
import logging

logger = logging.getLogger(__name__)

BODY_SHAPE_LABELS = {
    "kum_saati": "Kum Saati (göğüs ≈ kalça, bel dar)",
    "armut": "Armut (kalça geniş)",
    "elma": "Elma (bel geniş)",
    "dikdortgen": "Dikdörtgen (dengeli)",
    "ters_ucgen": "Ters Üçgen (omuzlar geniş, atletik)",
}

BODY_TYPE_LABELS = {
    "slim": "İnce/Zayıf",
    "average": "Normal",
    "athletic": "Atletik/Kaslı",
    "curvy": "Dolgun",
    "plus": "Kilolu/Plus Size",
}

# Body type'a göre ölçü aralıkları — AI'ya rehber olarak verilir
BODY_TYPE_HINTS = {
    "slim": "Bu kişi ince/zayıf yapılı. Ölçüleri ortalamanın altında olmalı. Bel dar, göğüs ve kalça küçük.",
    "average": "Bu kişi normal yapılı. Ölçüleri standart aralıkta olmalı.",
    "athletic": "Bu kişi atletik/kaslı. Göğüs ve omuzlar geniş, bel nispeten dar, kalça orta.",
    "curvy": "Bu kişi dolgun yapılı. Göğüs ve kalça geniş, bel de ortalamanın üstünde.",
    "plus": "Bu kişi kilolu/plus size. TÜM ölçüler (göğüs, bel, kalça) ortalamanın belirgin üstünde olmalı. Bel özellikle geniş.",
}


def _get_groq_client(api_key: str):
    """Groq client oluştur (OpenAI uyumlu)."""
    from openai import OpenAI
    return OpenAI(
        api_key=api_key,
        base_url="https://api.groq.com/openai/v1",
    )


# ─── 1. AI Ölçü Tahmini ───

def estimate_measurements_ai(
    gender: str,
    age: int,
    height_cm: float,
    weight_kg: float,
    body_type: str = "average",
    api_key: str | None = None,
) -> dict:
    """
    Groq LLM ile göğüs/bel/kalça tahmini.
    Body type bilgisi ağırlıklı olarak kullanılır.
    """
    if not api_key:
        return _estimate_fallback(gender, age, height_cm, weight_kg, body_type)

    try:
        client = _get_groq_client(api_key)

        gender_tr = "Kadın" if gender == "female" else "Erkek"
        type_tr = BODY_TYPE_LABELS.get(body_type, "Normal")
        type_hint = BODY_TYPE_HINTS.get(body_type, "")
        bmi = round(weight_kg / ((height_cm / 100) ** 2), 1)

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Sen bir antropometri uzmanısın. Vücut ölçülerini tahmin edeceksin.\n\n"
                        "ÇOK ÖNEMLİ KURALLAR:\n"
                        "1. Vücut tipi bilgisi EN ÖNEMLİ faktördür. Kilolu biri dar belli OLAMAZ.\n"
                        "2. BMI değerini referans al ama vücut tipine göre düzelt.\n"
                        "3. Gerçekçi ol — Türk toplumuna uygun değerler ver.\n"
                        "4. SADECE JSON döndür, başka hiçbir şey yazma.\n"
                        'Format: {"chest_cm": 95.0, "waist_cm": 80.0, "hip_cm": 97.0}'
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"Cinsiyet: {gender_tr}\n"
                        f"Yaş: {age}\n"
                        f"Boy: {height_cm} cm\n"
                        f"Kilo: {weight_kg} kg\n"
                        f"BMI: {bmi}\n"
                        f"Vücut Tipi: {type_tr}\n\n"
                        f"ÖNEMLİ NOT: {type_hint}\n\n"
                        "Bu kişinin göğüs, bel ve kalça çevresi ölçülerini CM cinsinden tahmin et."
                    ),
                },
            ],
            temperature=0.2,
            max_tokens=60,
        )

        text = response.choices[0].message.content or ""
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            data = json.loads(text[start:end])
            return {
                "chest_cm": round(float(data.get("chest_cm", 90)), 1),
                "waist_cm": round(float(data.get("waist_cm", 75)), 1),
                "hip_cm": round(float(data.get("hip_cm", 92)), 1),
            }

        logger.warning(f"AI tahmin JSON parse hatası: {text}")
        return _estimate_fallback(gender, age, height_cm, weight_kg, body_type)

    except Exception as e:
        logger.error(f"AI ölçü tahmin hatası: {e}")
        return _estimate_fallback(gender, age, height_cm, weight_kg, body_type)


def _estimate_fallback(
    gender: str, age: int, height_cm: float, weight_kg: float, body_type: str = "average"
) -> dict:
    """Formül tabanlı fallback — AI yoksa kullanılır."""
    bmi = weight_kg / ((height_cm / 100) ** 2)

    if gender == "female":
        waist = 53 + (bmi - 18.5) * 2.2
        chest = waist + 14 + (bmi - 22) * 0.6
        hip = waist + 18 + (bmi - 22) * 0.8
    else:
        waist = 68 + (bmi - 18.5) * 2.5
        chest = waist + 14 + (bmi - 22) * 0.5
        hip = waist + 2 + (bmi - 22) * 0.3

    if age > 30:
        f = min((age - 30) * 0.15, 5)
        waist += f; chest += f * 0.3

    h = (height_cm - 170) * 0.12
    chest += h; waist += h * 0.6; hip += h * 0.8

    if body_type == "athletic":
        chest += 5; waist -= 3; hip -= 1
    elif body_type == "slim":
        chest -= 4; waist -= 3; hip -= 3
    elif body_type == "curvy":
        chest += 2; waist += 4; hip += 3
    elif body_type == "plus":
        chest += 6; waist += 10; hip += 8

    return {
        "chest_cm": round(max(chest, 70), 1),
        "waist_cm": round(max(waist, 55), 1),
        "hip_cm": round(max(hip, 75), 1),
    }


# ─── 2. AI Vücut Analizi ───

def generate_body_analysis(
    gender: str | None,
    age: int | None,
    height_cm: float | None,
    weight_kg: float | None,
    chest_cm: float | None,
    waist_cm: float | None,
    hip_cm: float | None,
    body_shape: str | None,
    body_type: str | None,
    api_key: str | None,
) -> str:
    """Groq Llama 3.3 70B ile kişiselleştirilmiş vücut ve stil analizi."""
    profile_parts = []
    if gender:
        profile_parts.append(f"Cinsiyet: {'Kadın' if gender == 'female' else 'Erkek'}")
    if age:
        profile_parts.append(f"Yaş: {age}")
    if height_cm:
        profile_parts.append(f"Boy: {height_cm} cm")
    if weight_kg:
        profile_parts.append(f"Kilo: {weight_kg} kg")
    if chest_cm:
        profile_parts.append(f"Göğüs: {chest_cm} cm")
    if waist_cm:
        profile_parts.append(f"Bel: {waist_cm} cm")
    if hip_cm:
        profile_parts.append(f"Kalça: {hip_cm} cm")
    if body_shape:
        profile_parts.append(f"Vücut Şekli: {BODY_SHAPE_LABELS.get(body_shape, body_shape)}")
    if body_type:
        profile_parts.append(f"Vücut Tipi: {BODY_TYPE_LABELS.get(body_type, body_type)}")

    profile_text = "\n".join(profile_parts)

    if not profile_parts:
        return "Profil bilgileri eksik. Lütfen ölçülerini gir."

    if not api_key:
        return _fallback_analysis(gender, body_shape, body_type)

    try:
        client = _get_groq_client(api_key)
        type_hint = BODY_TYPE_HINTS.get(body_type or "average", "")

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Sen bir moda ve vücut analizi uzmanısın. "
                        "Kullanıcının VERİLEN ölçülerine ve vücut tipine göre analiz yap. "
                        "ÖNEMLİ: Vücut tipi bilgisini ciddiye al — kilolu biri için 'ince bel' gibi saçma şeyler söyleme! "
                        "Türkçe yaz. Emoji kullan. Formatı:\n"
                        "1. 📊 Genel Analiz (2 cümle — ölçülere dayalı, gerçekçi)\n"
                        "2. 👔 Sana Yakışacak Kesimler (3-4 madde — vücut tipine özel)\n"
                        "3. 📏 Beden Tavsiyesi (1 cümle — S/M/L/XL/XXL gibi)\n"
                        "4. 💡 İpucu (1 cümle)\n"
                        "Kısa tut, 150 kelimeyi geçme. Samimi ve pozitif ol."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"Kullanıcı profili:\n{profile_text}\n\n"
                        f"NOT: {type_hint}\n\n"
                        "Bu kişi için kişiselleştirilmiş vücut ve stil analizi yap."
                    ),
                },
            ],
            temperature=0.7,
            max_tokens=300,
        )

        result = response.choices[0].message.content
        return result if result else _fallback_analysis(gender, body_shape, body_type)

    except Exception as e:
        logger.error(f"Groq analiz hatası: {e}")
        return _fallback_analysis(gender, body_shape, body_type)


def _fallback_analysis(
    gender: str | None,
    body_shape: str | None,
    body_type: str | None,
) -> str:
    """API olmadan basit template tabanlı analiz."""
    shape_label = BODY_SHAPE_LABELS.get(body_shape or "", "Belirsiz")
    type_label = BODY_TYPE_LABELS.get(body_type or "", "Normal")

    tips = {
        "kum_saati": "Beline vurgu yapan kesimler sana çok yakışır.",
        "armut": "A-kesim etekler ve geniş yakalı üstler dengeyi sağlar.",
        "elma": "V-yaka üstler ve düz kesim pantolonlar sana harika görünür.",
        "dikdortgen": "Katmanlı giyim ve bel detaylı kıyafetler vücuduna hareket katar.",
        "ters_ucgen": "Geniş paça pantolonlar dengeli bir silüet oluşturur.",
    }
    tip = tips.get(body_shape or "", "Dengeli kesimler senin için ideal.")

    return (
        f"📊 **Genel Analiz:** Vücut şeklin {shape_label}, vücut tipin {type_label}.\n\n"
        f"👔 **Sana Yakışacak Kesimler:**\n{tip}\n\n"
        f"📏 **Beden Tavsiyesi:** Standart beden tablosuna göre alışveriş yapabilirsin.\n\n"
        f"💡 **İpucu:** Kıyafet denemeden önce fotoğrafını yükleyip sanal deneme yap!"
    )


# ─── 3. AI Stil Danışmanı Chat ───

def chat_style_advisor(
    messages: list[dict],
    gender: str | None,
    age: int | None,
    height_cm: float | None,
    weight_kg: float | None,
    chest_cm: float | None,
    waist_cm: float | None,
    hip_cm: float | None,
    body_shape: str | None,
    body_type: str | None,
    api_key: str | None,
) -> str:
    """
    Stil danışmanı chatbot — kullanıcının profil bilgisiyle kişiselleştirilmiş sohbet.
    """
    if not api_key:
        return "API bağlantısı şu anda aktif değil. Lütfen daha sonra tekrar dene."

    # Profil özetini oluştur
    profile_parts = []
    if gender:
        profile_parts.append(f"Cinsiyet: {'Kadın' if gender == 'female' else 'Erkek'}")
    if age:
        profile_parts.append(f"Yaş: {age}")
    if height_cm:
        profile_parts.append(f"Boy: {height_cm} cm")
    if weight_kg:
        profile_parts.append(f"Kilo: {weight_kg} kg")
    if chest_cm:
        profile_parts.append(f"Göğüs: {chest_cm} cm")
    if waist_cm:
        profile_parts.append(f"Bel: {waist_cm} cm")
    if hip_cm:
        profile_parts.append(f"Kalça: {hip_cm} cm")
    if body_shape:
        profile_parts.append(f"Vücut Şekli: {BODY_SHAPE_LABELS.get(body_shape, body_shape)}")
    if body_type:
        profile_parts.append(f"Vücut Tipi: {BODY_TYPE_LABELS.get(body_type, body_type)}")

    profile_text = "\n".join(profile_parts) if profile_parts else "Profil bilgisi yok"

    try:
        client = _get_groq_client(api_key)

        system_msg = {
            "role": "system",
            "content": (
                "Sen TryOnYou'nun AI Stil Danışmanısın. Adın 'Stilist'. "
                "Kullanıcıya kıyafet, stil, beden ve moda hakkında yardım ediyorsun.\n\n"
                f"KULLANICININ PROFİLİ:\n{profile_text}\n\n"
                "KURALLAR:\n"
                "- Türkçe yaz, samimi ve arkadaşça ol\n"
                "- Kısa ve öz cevaplar ver (max 3-4 cümle)\n"
                "- Emoji kullan ama abartma\n"
                "- Kullanıcının vücut tipine uygun öneriler ver\n"
                "- Moda dışı sorulara 'Ben sadece stil danışmanıyım 😊' de\n"
                "- Sanal deneme özelliğini hatırlat"
            ),
        }

        # Son 10 mesaj yeterli — context window kontrolü
        recent_msgs = messages[-10:] if len(messages) > 10 else messages

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[system_msg] + recent_msgs,
            temperature=0.8,
            max_tokens=200,
        )

        return response.choices[0].message.content or "Yanıt oluşturulamadı, tekrar dene."

    except Exception as e:
        logger.error(f"Chat hatası: {e}")
        return "Şu anda yanıt veremedim. Biraz sonra tekrar dene! 😊"

