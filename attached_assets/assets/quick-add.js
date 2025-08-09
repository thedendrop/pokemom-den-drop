// Import DOMPurify for safe HTML sanitization
import DOMPurify from 'dompurify';

if (!customElements.get('quick-add-modal')) {
  customElements.define('quick-add-modal', class QuickAddModal extends ModalDialog {
    constructor() {
      super();
      this.modalContent = this.querySelector('[id^="QuickAddInfo-"]');
    }

    hide(preventFocus = false) {
      const cartNotification = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
      if (cartNotification) cartNotification.setActiveElement(this.openedBy);
      this.modalContent.innerHTML = '';

      if (preventFocus) this.openedBy = null;
      super.hide();
    }

    show(opener) {
      opener.setAttribute('aria-disabled', true);
      opener.classList.add('loading');
      opener.querySelector('.loading-overlay__spinner').classList.remove('hidden');

      fetch(opener.getAttribute('data-product-url'))
        .then((response) => response.text())
        .then((responseText) => {
          const responseHTML = new DOMParser().parseFromString(responseText, 'text/html');
          this.productElement = responseHTML.querySelector('section[id^="MainProduct-"]');
          this.preventDuplicatedIDs();
          this.removeDOMElements();
          this.setInnerHTML(this.modalContent, this.productElement.innerHTML);

          if (window.Shopify && Shopify.PaymentButton) {
            Shopify.PaymentButton.init();
          }

          if (window.ProductModel) window.ProductModel.loadShopifyXR();

          this.removeGalleryListSemantic();
          this.updateImageSizes();
          this.preventVariantURLSwitching();
          super.show(opener);
        })
        .finally(() => {
          opener.removeAttribute('aria-disabled');
          opener.classList.remove('loading');
          opener.querySelector('.loading-overlay__spinner').classList.add('hidden');
        });
    }

    setInnerHTML(element, html) {
      // Sanitize HTML to prevent XSS attacks while preserving legitimate HTML
      const cleanHTML = DOMPurify.sanitize(html, {
        // Allow safe HTML elements and attributes needed for Shopify functionality
        ALLOWED_TAGS: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'img', 'a', 'ul', 'ol', 'li', 'br', 'strong', 'em', 'button', 'form', 'input', 'select', 'option', 'label', 'fieldset', 'legend', 'textarea', 'section', 'article', 'header', 'footer', 'nav', 'aside', 'main', 'figure', 'figcaption', 'video', 'audio', 'source', 'track', 'canvas', 'svg', 'path', 'circle', 'rect', 'line', 'polygon', 'polyline', 'ellipse', 'g', 'defs', 'use', 'symbol', 'marker', 'clipPath', 'mask', 'pattern', 'text', 'tspan', 'textPath', 'image'],
        ALLOWED_ATTR: ['class', 'id', 'data-*', 'aria-*', 'role', 'title', 'alt', 'src', 'href', 'target', 'rel', 'type', 'value', 'name', 'placeholder', 'disabled', 'readonly', 'required', 'checked', 'selected', 'multiple', 'size', 'maxlength', 'minlength', 'min', 'max', 'step', 'pattern', 'autocomplete', 'for', 'controls', 'autoplay', 'loop', 'muted', 'preload', 'poster', 'width', 'height', 'viewBox', 'xmlns', 'fill', 'stroke', 'stroke-width', 'transform', 'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'points'],
        // Keep legitimate data attributes for Shopify functionality
        ALLOW_DATA_ATTR: true,
        // Remove all scripts to prevent XSS
        FORBID_TAGS: ['script', 'object', 'embed', 'link', 'style', 'meta'],
        FORBID_ATTR: ['onclick', 'onload', 'onerror', 'onmouseover', 'onfocus', 'onblur', 'onchange', 'onsubmit']
      });
      
      element.innerHTML = cleanHTML;
      
      // Note: Script execution is intentionally removed for security.
      // If specific JavaScript functionality is needed, implement it through
      // safe event listeners and DOM manipulation instead of injecting scripts.
    }

    preventVariantURLSwitching() {
      const variantPicker = this.modalContent.querySelector('variant-radios,variant-selects');
      if (!variantPicker) return;

      variantPicker.setAttribute('data-update-url', 'false');
    }

    removeDOMElements() {
      const pickupAvailability = this.productElement.querySelector('pickup-availability');
      if (pickupAvailability) pickupAvailability.remove();

      const productModal = this.productElement.querySelector('product-modal');
      if (productModal) productModal.remove();

      const modalDialog = this.productElement.querySelectorAll('modal-dialog');
      if (modalDialog) modalDialog.forEach(modal => modal.remove());
    }

    preventDuplicatedIDs() {
      const sectionId = this.productElement.dataset.section;
      // Use safer DOM traversal instead of innerHTML manipulation
      const elementsToUpdate = this.productElement.querySelectorAll(`[id*="${sectionId}"], [for*="${sectionId}"], [aria-describedby*="${sectionId}"], [aria-labelledby*="${sectionId}"]`);
      
      elementsToUpdate.forEach((element) => {
        // Update id attribute
        if (element.id && element.id.includes(sectionId)) {
          element.id = element.id.replaceAll(sectionId, `quickadd-${sectionId}`);
        }
        // Update for attribute (for labels)
        if (element.hasAttribute('for') && element.getAttribute('for').includes(sectionId)) {
          element.setAttribute('for', element.getAttribute('for').replaceAll(sectionId, `quickadd-${sectionId}`));
        }
        // Update aria-describedby attribute
        if (element.hasAttribute('aria-describedby') && element.getAttribute('aria-describedby').includes(sectionId)) {
          element.setAttribute('aria-describedby', element.getAttribute('aria-describedby').replaceAll(sectionId, `quickadd-${sectionId}`));
        }
        // Update aria-labelledby attribute
        if (element.hasAttribute('aria-labelledby') && element.getAttribute('aria-labelledby').includes(sectionId)) {
          element.setAttribute('aria-labelledby', element.getAttribute('aria-labelledby').replaceAll(sectionId, `quickadd-${sectionId}`));
        }
      });
      
      this.productElement.querySelectorAll('variant-selects, variant-radios, product-info').forEach((element) => {
        element.dataset.originalSection = sectionId;
      });
    }

    removeGalleryListSemantic() {
      const galleryList = this.modalContent.querySelector('[id^="Slider-Gallery"]');
      if (!galleryList) return;

      galleryList.setAttribute('role', 'presentation');
      galleryList.querySelectorAll('[id^="Slide-"]').forEach(li => li.setAttribute('role', 'presentation'));
    }

    updateImageSizes() {
      const product = this.modalContent.querySelector('.product');
      const desktopColumns = product.classList.contains('product--columns');
      if (!desktopColumns) return;

      const mediaImages = product.querySelectorAll('.product__media img');
      if (!mediaImages.length) return;

      let mediaImageSizes = '(min-width: 1000px) 715px, (min-width: 750px) calc((100vw - 11.5rem) / 2), calc(100vw - 4rem)';
      
      if (product.classList.contains('product--medium')) {
        mediaImageSizes = mediaImageSizes.replace('715px', '605px');
      } else if (product.classList.contains('product--small')) {
        mediaImageSizes = mediaImageSizes.replace('715px', '495px');
      }

      mediaImages.forEach(img => img.setAttribute('sizes', mediaImageSizes));
    }
  });
}
