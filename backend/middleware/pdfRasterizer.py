import sys
import os
import json
import fitz  # PyMuPDF
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

def preprocess_image_file(image_path, output_path=None):
    """
    Enhance scan contrast, normalize uneven background illumination,
    suppress interfering table grid lines, and boost faint strokes for maximum OCR accuracy.
    Uses OpenCV with graceful PIL fallback.
    """
    if output_path is None:
        output_path = image_path

    try:
        import cv2
        import numpy as np

        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Failed to read image: {image_path}")

        # Ensure minimum resolution for crisp character strokes
        h, w = img.shape[:2]
        if w < 2200:
            scale = 2200.0 / w
            img = cv2.resize(img, (2200, int(h * scale)), interpolation=cv2.INTER_LANCZOS4)

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # 1. Background illumination normalization (division by morphological dilation)
        # Eliminates shading, coffee stains, and scanner unevenness while preserving text
        kernel_bg = cv2.getStructuringElement(cv2.MORPH_RECT, (41, 41))
        bg = cv2.dilate(gray, kernel_bg)
        bg = cv2.medianBlur(bg, 21)
        diff = 255 - cv2.absdiff(gray, bg)
        norm = cv2.normalize(diff, None, alpha=0, beta=255, norm_type=cv2.NORM_MINMAX, dtype=cv2.CV_8UC1)

        # 2. Table grid line suppression
        # Detect long horizontal and vertical lines that choke Tesseract's line finding
        inv = 255 - norm
        h_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (35, 1))
        h_lines = cv2.morphologyEx(inv, cv2.MORPH_OPEN, h_kernel)

        v_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 35))
        v_lines = cv2.morphologyEx(inv, cv2.MORPH_OPEN, v_kernel)

        table_lines = cv2.add(h_lines, v_lines)
        no_lines = cv2.subtract(inv, table_lines)
        cleaned = 255 - no_lines

        # 3. Adaptive contrast enhancement (CLAHE)
        clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
        enhanced = clahe.apply(cleaned)

        # 4. Mild unsharp masking to sharpen character glyph edges
        gaussian = cv2.GaussianBlur(enhanced, (0, 0), 2.0)
        unsharp = cv2.addWeighted(enhanced, 1.4, gaussian, -0.4, 0)

        cv2.imwrite(output_path, unsharp)
        return output_path

    except Exception as e:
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
