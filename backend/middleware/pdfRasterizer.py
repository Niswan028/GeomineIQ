import sys
import os
import json
import fitz  # PyMuPDF
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

def preprocess_image_file(image_path, output_path=None):
    """
    Enhance scan contrast, upscale low-resolution images, and reduce noise for maximum OCR accuracy.
    """
    if output_path is None:
        output_path = image_path
    
    with Image.open(image_path) as im:
        # If low resolution, upscale using high-quality Lanczos resampling
        if im.width < 2200:
            scale = 2200.0 / im.width
            new_w = 2200
            new_h = int(im.height * scale)
            im = im.resize((new_w, new_h), Image.Resampling.LANCZOS)

        # Convert to grayscale
        gray = im.convert('L')
        # Autocontrast to expand dynamic range
        contrasted = ImageOps.autocontrast(gray, cutoff=1)
        # Slight sharpness enhancement
        enhancer = ImageEnhance.Sharpness(contrasted)
        sharpened = enhancer.enhance(1.4)
        sharpened.save(output_path, 'PNG')
    return output_path

def rasterize_pdf(pdf_path, output_dir, dpi=250, preprocess=True):
    """
    Rasterize all PDF pages to high-resolution PNGs with automatic OCR contrast preprocessing.
    """
    os.makedirs(output_dir, exist_ok=True)
    doc = fitz.open(pdf_path)
    results = []
    zoom = dpi / 72.0
    matrix = fitz.Matrix(zoom, zoom)

    for i in range(len(doc)):
        page_num = i + 1
        page = doc[i]
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        out_name = f"page_{page_num}.png"
        out_path = os.path.join(output_dir, out_name)
        pix.save(out_path)

        if preprocess:
            try:
                preprocess_image_file(out_path, out_path)
            except Exception as e:
                pass  # Fall back to raw pixmap if PIL preprocessing has an issue

        results.append({
            "page": page_num,
            "imagePath": out_path,
            "width": pix.width,
            "height": pix.height
        })

    doc.close()
    return results

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: python pdfRasterizer.py <pdf_path> <output_dir> [dpi] OR --preprocess-single <in> <out>"}))
        sys.exit(1)

    if sys.argv[1] == '--preprocess-single':
        in_img = sys.argv[2]
        out_img = sys.argv[3] if len(sys.argv) > 3 else in_img
        try:
            preprocess_image_file(in_img, out_img)
            print(json.dumps({"success": True, "outputPath": out_img}))
        except Exception as e:
            print(json.dumps({"success": False, "error": str(e)}))
            sys.exit(1)
    else:
        pdf_path = sys.argv[1]
        output_dir = sys.argv[2]
        dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 250

        try:
            pages = rasterize_pdf(pdf_path, output_dir, dpi)
            print(json.dumps({"success": True, "pages": pages}))
        except Exception as e:
            print(json.dumps({"success": False, "error": str(e)}))
            sys.exit(1)
