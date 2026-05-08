/**
 * Enhanced Animated Cards UI
 * - IntersectionObserver with staggered entrance animations
 * - Accessible modal with focus trap
 * - Keyboard navigation (Escape to close, Tab cycling)
 */

document.addEventListener('DOMContentLoaded', () => {
  initCardAnimations();
  initModal();
});

/**
 * Initialize card entrance animations via IntersectionObserver
 */
function initCardAnimations() {
  const cards = Array.from(document.querySelectorAll('.card'));
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const delay = parseInt(element.getAttribute('data-delay'), 10) || 0;
        
        // Apply staggered transition delay from data-delay attribute
        element.style.transitionDelay = `${delay}ms`;
        
        // Trigger animation by adding visible class
        element.classList.add('visible');
        
        // Stop observing once animated
        observer.unobserve(element);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.08
  });

  cards.forEach(card => observer.observe(card));
}

/**
 * Initialize modal with focus trap and keyboard handling
 */
function initModal() {
  const modal = document.getElementById('modal');
  const panel = modal.querySelector('.modal-panel');
  const backdrop = modal.querySelector('.modal-backdrop');
  const closeBtnIcon = document.getElementById('modalClose');
  const closeBtnText = document.getElementById('modal-close-btn');
  const titleEl = document.getElementById('modal-title');
  const contentEl = document.getElementById('modal-content');
  const cardButtons = document.querySelectorAll('.card-button');

  let triggerElement = null;
  let keydownListener = null;

  /**
   * Get all focusable elements within a container
   */
  function getFocusableElements(container = panel) {
    const selectors = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ];
    
    return Array.from(container.querySelectorAll(selectors.join(',')))
      .filter(el => {
        // Ensure element is visible
        return el.offsetParent !== null && 
               window.getComputedStyle(el).visibility !== 'hidden';
      });
  }

  /**
   * Handle keyboard events inside modal
   */
  function handleKeydown(event) {
    if (event.key === 'Escape') {
      closeModal();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusableElements();
      
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      // Shift+Tab on first element → focus last
      if (event.shiftKey) {
        if (activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } 
      // Tab on last element → focus first
      else {
        if (activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }
  }

  /**
   * Open modal with card data
   */
  function openModal(title, description, trigger) {
    triggerElement = trigger;
    titleEl.textContent = title;
    contentEl.textContent = description;
    
    // Update accent bar color based on card's accent
    if (trigger && trigger.closest('.card')) {
      const cardAccent = getComputedStyle(trigger.closest('.card'))
        .getPropertyValue('--card-accent')
        .trim();
      modal.style.setProperty('--card-accent', cardAccent);
    }

    modal.setAttribute('aria-hidden', 'false');
    
    // Focus first focusable element after render
    requestAnimationFrame(() => {
      const focusable = getFocusableElements();
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    });

    // Add escape listener
    keydownListener = handleKeydown;
    document.addEventListener('keydown', keydownListener);
  }

  /**
   * Close modal and return focus to trigger
   */
  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    
    if (keydownListener) {
      document.removeEventListener('keydown', keydownListener);
      keydownListener = null;
    }

    // Return focus to triggering button
    if (triggerElement) {
      requestAnimationFrame(() => {
        if (triggerElement && typeof triggerElement.focus === 'function') {
          triggerElement.focus();
        }
      });
    }

    triggerElement = null;
  }

  /**
   * Attach click handlers to all "Learn More" buttons
   */
  cardButtons.forEach(button => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      
      const card = event.currentTarget.closest('.card');
      if (!card) return;

      const title = card.querySelector('.card-title')?.textContent?.trim() || 'Service Details';
      const description = card.querySelector('.card-description')?.textContent?.trim() || 'No description available.';

      openModal(title, description, event.currentTarget);
    });
  });

  /**
   * Attach close handlers
   */
  closeBtnIcon.addEventListener('click', closeModal);
  closeBtnText.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  // Prevent closing when clicking modal panel itself
  panel.addEventListener('click', (event) => {
    event.stopPropagation();
  });
}

