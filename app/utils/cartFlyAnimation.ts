function flyImageToPoint(
  source: Element | null,
  imageSrc: string,
  targetX: number,
  targetY: number,
  arcHeight: number,
  duration: number,
  onComplete?: () => void,
) {
  const image = source?.querySelector("img") ?? source;
  const imageBounds = image?.getBoundingClientRect();
  if (!imageBounds || imageBounds.width === 0 || imageBounds.height === 0) {
    onComplete?.();
    return;
  }
  const size = Math.min(104, Math.max(56, Math.min(imageBounds.width, imageBounds.height) * 0.42));
  const startX = imageBounds.left + (imageBounds.width - size) / 2;
  const startY = imageBounds.top + (imageBounds.height - size) / 2;
  const deltaX = targetX - (startX + size / 2);
  const deltaY = targetY - (startY + size / 2);
  const flyer = document.createElement("img");

  flyer.src = imageSrc;
  flyer.alt = "";
  flyer.setAttribute("aria-hidden", "true");
  Object.assign(flyer.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: "9999",
    objectFit: "cover",
    borderRadius: "14px",
    boxShadow: "0 12px 32px rgba(23, 27, 24, 0.28)",
    pointerEvents: "none",
    transformOrigin: "center",
  });
  document.body.appendChild(flyer);

  if (typeof flyer.animate !== "function") {
    flyer.remove();
    onComplete?.();
    return;
  }

  const animation = flyer.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1, offset: 0 },
      {
        transform: `translate3d(${deltaX * 0.55}px, ${deltaY * 0.55 - arcHeight}px, 0) scale(0.76)`,
        opacity: 0.92,
        offset: 0.58,
      },
      { transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.12)`, opacity: 0.1, offset: 1 },
    ],
    {
      duration,
      easing: "cubic-bezier(0.22, 0.68, 0.18, 1)",
      fill: "forwards",
    },
  );
  const finish = () => {
    flyer.remove();
    onComplete?.();
  };
  animation.onfinish = finish;
  animation.oncancel = finish;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateProductToCart(source: Element | null, imageSrc: string) {
  if (prefersReducedMotion()) return;

  const cartLink = [...document.querySelectorAll<HTMLElement>("[data-cart-link]")].find((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.width > 0 && bounds.height > 0 && getComputedStyle(element).visibility !== "hidden";
  });
  if (!cartLink) return;

  const cartTarget = cartLink.querySelector<HTMLElement>("[data-cart-count]") ?? cartLink;
  const targetBounds = cartTarget.getBoundingClientRect();
  flyImageToPoint(
    source,
    imageSrc,
    targetBounds.left + targetBounds.width / 2,
    targetBounds.top + targetBounds.height / 2,
    84,
    760,
  );
}

export function animateCartItemOut(
  source: Element | null,
  imageSrc: string,
  onComplete: () => void,
) {
  if (prefersReducedMotion()) {
    onComplete();
    return;
  }

  flyImageToPoint(
    source,
    imageSrc,
    window.innerWidth - 8,
    -24,
    52,
    620,
    onComplete,
  );
}
