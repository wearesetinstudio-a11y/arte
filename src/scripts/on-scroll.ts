type ScrollCallback = () => void;

const callbacks = new Set<ScrollCallback>();
let frame = 0;
let bound = false;

const flush = () => {
  frame = 0;
  for (const callback of callbacks) callback();
};

const requestFlush = () => {
  // iOS Safari can skip rAF-driven updates while the finger is moving,
  // so paint once immediately and again on the next frame.
  for (const callback of callbacks) callback();
  if (frame) return;
  frame = window.requestAnimationFrame(flush);
};

const bind = () => {
  if (bound) return;
  bound = true;

  const options: AddEventListenerOptions = { passive: true };
  window.addEventListener("scroll", requestFlush, options);
  document.addEventListener("scroll", requestFlush, {
    ...options,
    capture: true,
  });
  window.addEventListener("resize", requestFlush);
  window.visualViewport?.addEventListener("resize", requestFlush);
  window.visualViewport?.addEventListener("scroll", requestFlush);
};

export const onScrollFrame = (callback: ScrollCallback) => {
  callbacks.add(callback);
  bind();
  callback();
  return () => {
    callbacks.delete(callback);
  };
};
