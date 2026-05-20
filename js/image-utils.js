// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Image Utilities
// Compress + convert uploaded images to base64 for Firestore
// No Firebase Storage, no credit card — completely free!
// ═══════════════════════════════════════════════════════

const ImageUtils = (() => {

  const MAX_WIDTH  = 300;   // px
  const MAX_HEIGHT = 300;   // px
  const QUALITY    = 0.72;  // JPEG quality (72%) — good balance size/quality

  /**
   * Read a File input, resize to thumbnail, return base64 string.
   * Typical output: < 25 KB for a 300×300 JPEG thumbnail.
   * Firestore stores this as a plain string field — no storage bucket needed.
   *
   * @param {File} file - Image file from <input type="file">
   * @returns {Promise<string>} base64 data URL (e.g. "data:image/jpeg;base64,...")
   */
  function compressToBase64(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file.'));
        return;
      }

      // 5 MB hard limit on input
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Image too large. Please use an image under 5 MB.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Calculate scaled dimensions
          let { width, height } = img;
          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width  = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width  = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          // Draw onto canvas
          const canvas = document.createElement('canvas');
          canvas.width  = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');

          // White background (handles transparent PNGs)
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // Export as JPEG
          const base64 = canvas.toDataURL('image/jpeg', QUALITY);

          // Warn if still large (shouldn't happen at 300px)
          const sizeKB = Math.round((base64.length * 3) / 4 / 1024);
          if (sizeKB > 200) {
            console.warn(`[ImageUtils] Thumbnail is ${sizeKB}KB — consider a smaller source image.`);
          }

          resolve(base64);
        };
        img.onerror = () => reject(new Error('Failed to load image.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Render the image for a product.
   * - Built-in fruits: show their embedded SVG
   * - Custom products: show base64 <img> tag
   * - Fallback: generic fruit emoji
   *
   * @param {object} product - Product object
   * @param {string} [size='130px'] - CSS size
   * @returns {string} HTML string
   */
  function productImageHtml(product, size = '130px') {
    if (product.svg) {
      // Built-in SVG (embedded, zero cost)
      return `<div style="width:${size};height:${size};">${product.svg}</div>`;
    }
    if (product.imageBase64) {
      // Admin-uploaded thumbnail (base64 in Firestore)
      return `<img
        src="${product.imageBase64}"
        alt="${product.name}"
        style="width:${size};height:${size};object-fit:cover;border-radius:12px;"
        loading="lazy"
      />`;
    }
    // Fallback emoji
    return `<div style="width:${size};height:${size};display:flex;align-items:center;justify-content:center;font-size:calc(${size} * 0.5);">🍎</div>`;
  }

  /**
   * Create a file input preview UI.
   * Returns HTML string — wire up the input change in your form.
   */
  function imagePickerHtml(inputId = 'product-image-input', previewId = 'image-preview') {
    return `
      <div>
        <label class="form-label">Product Image</label>
        <div style="
          border: 2px dashed var(--clr-border);
          border-radius: var(--r-md);
          padding: 1.5rem;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.2s;
          position: relative;
        " id="image-drop-zone" onclick="document.getElementById('${inputId}').click()">
          <input
            type="file"
            id="${inputId}"
            accept="image/*"
            style="display:none;"
            onchange="ImageUtils.handleFileChange(this, '${previewId}')"
          />
          <div id="${previewId}-wrapper">
            <div style="font-size:2rem;margin-bottom:0.5rem;">🖼️</div>
            <div style="font-size:0.85rem;color:var(--clr-text-muted);">
              Click to upload image<br/>
              <span style="font-size:0.75rem;color:var(--clr-text-dim);">
                JPEG, PNG, WebP · max 5MB · auto-compressed to 300×300px thumbnail
              </span>
            </div>
          </div>
          <img id="${previewId}" src="" alt="Preview" style="
            display:none;
            width:120px;height:120px;
            object-fit:cover;
            border-radius:12px;
            margin:0 auto;
          "/>
        </div>
        <p id="${previewId}-size" style="font-size:0.75rem;color:var(--clr-text-muted);margin-top:0.4rem;"></p>
      </div>
    `;
  }

  /**
   * Handle file input change: compress + show preview.
   * Stores compressed base64 on window._pendingImageBase64
   */
  async function handleFileChange(input, previewId) {
    const file    = input.files[0];
    const preview = document.getElementById(previewId);
    const sizeEl  = document.getElementById(`${previewId}-size`);
    const wrapper = document.getElementById(`${previewId}-wrapper`);

    if (!file) return;

    try {
      sizeEl.textContent = 'Compressing…';
      const base64 = await compressToBase64(file);

      // Show preview
      if (preview) {
        preview.src   = base64;
        preview.style.display = 'block';
        if (wrapper) wrapper.style.display = 'none';
      }

      // Show compressed size
      const kb = Math.round((base64.length * 3) / 4 / 1024);
      if (sizeEl) {
        sizeEl.textContent = `✅ Compressed to ~${kb} KB — will be stored in Firestore`;
        sizeEl.style.color = 'var(--clr-success)';
      }

      // Store globally for form submission
      window._pendingImageBase64 = base64;
    } catch (err) {
      if (sizeEl) {
        sizeEl.textContent = '❌ ' + err.message;
        sizeEl.style.color = 'var(--clr-error)';
      }
      window._pendingImageBase64 = null;
    }
  }

  return { compressToBase64, productImageHtml, imagePickerHtml, handleFileChange };
})();

window.ImageUtils = ImageUtils;
