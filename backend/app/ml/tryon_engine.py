"""
TryOnYou - IDM-VTON Entegrasyonu

HuggingFace Spaces üzerindeki IDM-VTON modeline Gradio Client ile bağlanır.
ZeroGPU sayesinde ücretsiz GPU inference sağlar.

Not: CatVTON Space'leri şu an kısıtlı olduğu için IDM-VTON kullanılıyor.
     CatVTON Space açıldığında HF_TRYON_SPACE değişkeni değiştirilebilir.

DEBUG=True iken mock mod çalışır (test için).
"""
import os
import asyncio
import logging
from PIL import Image
from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# HuggingFace Space client (lazy loaded)
_client = None


def get_hf_client():
    """Gradio Client'ı lazy load et (IDM-VTON)."""
    global _client
    if _client is not None:
        return _client

    from gradio_client import Client

    hf_token = settings.HF_TOKEN
    space = settings.HF_TRYON_SPACE

    logger.info(f"HuggingFace Space'e bağlanılıyor: {space}")
    _client = Client(
        space,
        hf_token=hf_token if hf_token else None,
    )
    return _client


# OOTD Client lazy load
_ootd_client = None

def get_ootd_client():
    """Gradio Client'ı lazy load et (OOTDiffusion)."""
    global _ootd_client
    if _ootd_client is not None:
        return _ootd_client

    from gradio_client import Client
    hf_token = settings.HF_TOKEN
    space = "levihsu/OOTDiffusion" # OOTDiffusion HF Space
    
    logger.info(f"OOTDiffusion Space'e bağlanılıyor: {space}")
    _ootd_client = Client(
        space,
        hf_token=hf_token if hf_token else None,
    )
    return _ootd_client


async def _run_mock_tryon(
    person_image_path: str,
    garment_image_path: str,
    result_id: str,
) -> str:
    """
    Mock try-on: Kişi fotoğrafını result olarak kopyalar.
    DEBUG modunda veya Space çökmüşken test amaçlı kullanılır.
    """
    output_dir = os.path.join(settings.UPLOAD_DIR, "results")
    os.makedirs(output_dir, exist_ok=True)
    result_filename = f"{result_id}.png"
    result_path = os.path.join(output_dir, result_filename)

    try:
        img = Image.open(person_image_path)
        img.save(result_path, "PNG")
    except Exception:
        import shutil
        shutil.copy2(person_image_path, result_path)

    logger.info(f"[MOCK] Try-on sonucu oluşturuldu: {result_path}")
    return f"uploads/results/{result_filename}"


async def _run_idm_vton(
    person_image_path: str,
    garment_image_path: str,
    result_id: str,
) -> str:
    """
    IDM-VTON API çağrısı.
    Space: yisol/IDM-VTON

    Inputs:
      - vton_img: dict with 'background' = kişi fotoğrafı (ImageEditor)
      - garm_img: kıyafet görseli
      - garment_des: kıyafet açıklaması (Tops / Lower-body / Dresses)
      - is_checked: auto mask
      - is_checked_crop: auto crop & resize
      - denoise_steps: 30
      - seed: 42
    """
    from gradio_client import handle_file

    output_dir = os.path.join(settings.UPLOAD_DIR, "results")
    os.makedirs(output_dir, exist_ok=True)
    result_filename = f"{result_id}.png"
    result_path = os.path.join(output_dir, result_filename)

    client = get_hf_client()
    loop = asyncio.get_running_loop()

    logger.info("IDM-VTON çağrılıyor...")
    result = await loop.run_in_executor(
        None,
        lambda: client.predict(
            dict(
                background=handle_file(person_image_path),
                layers=[],
                composite=None,
            ),
            handle_file(garment_image_path),
            "Tops (upper-body garment)",
            True,   # auto mask
            True,   # auto crop & resize
            30,     # denoise steps
            42,     # seed
            api_name="/tryon",
        ),
    )

    logger.info(f"IDM-VTON ham sonuç: type={type(result)}, val={str(result)[:200]}")

    # Sonuç dosyasını çöz
    result_file = None
    if isinstance(result, (list, tuple)):
        result_file = result[0] if result else None
    elif isinstance(result, str):
        result_file = result

    if isinstance(result_file, dict):
        result_file = result_file.get("value") or result_file.get("path")

    if result_file and isinstance(result_file, str) and os.path.exists(result_file):
        import shutil
        shutil.copy2(result_file, result_path)
        logger.info(f"IDM-VTON sonucu kaydedildi: {result_path}")
        return f"uploads/results/{result_filename}"

    raise Exception(
        f"IDM-VTON beklenmeyen sonuç: type={type(result)}, val={str(result)[:300]}"
    )


async def _run_ootd_vton(
    person_image_path: str,
    garment_image_path: str,
    result_id: str,
) -> str:
    """
    OOTDiffusion API çağrısı.
    Space: levihsu/OOTDiffusion
    Endpoint: /process_hd
    """
    from gradio_client import handle_file
    
    output_dir = os.path.join(settings.UPLOAD_DIR, "results")
    os.makedirs(output_dir, exist_ok=True)
    result_filename = f"{result_id}.png"
    result_path = os.path.join(output_dir, result_filename)

    client = get_ootd_client()
    loop = asyncio.get_running_loop()

    logger.info("OOTDiffusion çağrılıyor...")
    result = await loop.run_in_executor(
        None,
        lambda: client.predict(
            vton_img=handle_file(person_image_path),
            garm_img=handle_file(garment_image_path),
            n_samples=1,
            n_steps=20,
            image_scale=2,
            seed=-1,
            api_name="/process_hd"
        ),
    )

    result_file = None
    if isinstance(result, (list, tuple)):
        result_file = result[0] if result else None
    elif isinstance(result, str):
        result_file = result

    if isinstance(result_file, dict):
        result_file = result_file.get("value") or result_file.get("path")
        # Gradio gallery outputs list of dicts: [{'image': 'path', 'caption': None}]
    
    # Check if result is a list of images (Gradio Gallery output)
    if isinstance(result, list) and len(result) > 0 and isinstance(result[0], dict):
        result_file = result[0].get("image")

    if result_file and isinstance(result_file, str) and os.path.exists(result_file):
        import shutil
        shutil.copy2(result_file, result_path)
        logger.info(f"OOTDiffusion sonucu kaydedildi: {result_path}")
        return f"uploads/results/{result_filename}"

    raise Exception(
        f"OOTDiffusion beklenmeyen sonuç: type={type(result)}, val={str(result)[:300]}"
    )

async def run_tryon(
    person_image_path: str,
    garment_image_path: str,
    result_id: str,
    cloth_type: str = "upper",
) -> str:
    """
    Sanal deneme yap.

    DEBUG=True → Mock mod (kişi fotoğrafını döner)
    DEBUG=False → Gerçek API (IDM-VTON veya OOTD vs)

    Returns:
        URL-servable relative path: "uploads/results/{result_id}.png"
    """
    if settings.DEBUG:
        logger.info("DEBUG modu aktif — mock try-on kullanılıyor")
        return await _run_mock_tryon(person_image_path, garment_image_path, result_id)

    model_type = getattr(settings, "ACTIVE_VTON_MODEL", "idm_vton")
    logger.info(f"VTON Engine tetiklendi: {model_type}")

    try:
        if model_type == "ootd":
            return await _run_ootd_vton(person_image_path, garment_image_path, result_id)
        elif model_type == "kolors":
             # Kolors space was currently down, fallback to IDM-VTON or mock
             logger.warning("Kolors space API offline! IDM-VTON'a Fallback yapiliyor.")
             return await _run_idm_vton(person_image_path, garment_image_path, result_id)
        else:
             # Default: IDM-VTON
             return await _run_idm_vton(person_image_path, garment_image_path, result_id)
    except Exception as e:
        logger.error(f"VTON API hatası (detay): {e}")
        raise
