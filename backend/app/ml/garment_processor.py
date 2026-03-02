"""
Garment Pre-Processing Aracı

Kullanıcının yüklediği kıyafet (garment) görsellerini Virtual Try-On için temizler.
rembg (u2net) modeliyle arka planını siler ve uygun formatta dışa aktarır.
"""
import os
import io
import logging
from PIL import Image

try:
    from rembg import remove
    from rembg import new_session
except ImportError:
    remove = None
    new_session = None

logger = logging.getLogger(__name__)

# rembg modeli session cache
_session = None

def get_rembg_session():
    """Model session'ını ilk çağrıda yükler ve önbellekte tutar."""
    global _session
    if _session is None and new_session is not None:
        logger.info("Initializing rembg (u2net) session for garment processing...")
        _session = new_session("u2net")
    return _session

def remove_background_from_garment(input_image_path: str, output_image_path: str) -> bool:
    """
    Kıyafet görselinin arka planını otomatik olarak siler ve saydam PNG olarak kaydeder.
    
    Args:
        input_image_path (str): Kullanıcının yüklediği orijinal görsel.
        output_image_path (str): Temizlenmiş (maskelenmiş) saydam PNG görselin kaydedileceği yer.
        
    Returns:
        bool: Başarı durumu.
    """
    if remove is None:
        logger.warning(f"rembg import edilemedi. Arka plan silinmeden kopyalanıyor: {input_image_path}")
        import shutil
        shutil.copy2(input_image_path, output_image_path)
        return False

    try:
        # Görseli oku
        with open(input_image_path, 'rb') as i:
            input_data = i.read()
            
        # Arka planı modeliyle sil
        session = get_rembg_session()
        
        # alpha_matting=True saç gibi ince detaylar içindir, ancak kıyafette genellikle gerekmez, 
        # yine de pürüzsüz kenarlar için eklenebilir. Basitlik için varsayılanı kullanıyoruz.
        output_data = remove(input_data, session=session)
        
        # Orijinal boyutta kaydet
        with open(output_image_path, 'wb') as o:
            o.write(output_data)
            
        logger.info(f"Background successfully removed for: {input_image_path}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to remove background from {input_image_path}. Error: {e}")
        # Hata durumunda orijinal dosyayı kopyala (fallback)
        try:
             import shutil
             shutil.copy2(input_image_path, output_image_path)
        except Exception:
             pass
        return False
