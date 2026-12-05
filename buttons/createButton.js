let uiButtons = [];

function createDesignButton(label, rect, onClick) {
  const el = createButton(label);
  const btn = { el, rect, hovering: false, pressed: false };
  const dom = el.elt;

  // click works the same for mouse and touch
  dom.addEventListener('click', onClick);

  // hover only for real mice, so touch never gets a "stuck" hover color
  dom.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { btn.hovering = true; applyColors(btn); }
  });
  dom.addEventListener('pointerleave', () => {
    btn.hovering = false; btn.pressed = false; applyColors(btn);
  });

  // pressed state for mouse, finger, and pen
  dom.addEventListener('pointerdown', () => { btn.pressed = true;  applyColors(btn); });
  dom.addEventListener('pointerup',     () => { btn.pressed = false; applyColors(btn); });
  dom.addEventListener('pointercancel', () => { btn.pressed = false; btn.hovering = false; applyColors(btn); });

  // static styles
  el.style('position', 'absolute');
  el.style('box-sizing', 'border-box');
  el.style('margin', '0');
  el.style('padding', '0');
  el.style('cursor', 'pointer');
  el.style('font-family', `${BUTTON_STYLE.fontFamily}, Roboto, sans-serif`);
  el.style('font-weight', BUTTON_STYLE.fontWeight);
  el.style('font-synthesis', 'none');
  el.style('transition', BUTTON_STYLE.transition);

  // kill the native mobile look (blue highlight, default radius, focus ring)
  el.style('appearance', 'none');
  el.style('-webkit-appearance', 'none');
  el.style('-webkit-tap-highlight-color', 'transparent');
  el.style('outline', 'none');
  el.style('touch-action', 'manipulation');
  el.style('user-select', 'none');
  el.style('-webkit-user-select', 'none');
  el.style('-webkit-touch-callout', 'none');

  applyColors(btn);
  uiButtons.push(btn);
  return btn;
}

function currentState(btn) {
  const st = BUTTON_STYLE;
  return btn.pressed ? st.pressed : btn.hovering ? st.hover : st.normal;
}

function applyColors(btn) {
  const c = currentState(btn);
  btn.el.style('background-color', c.bg);
  btn.el.style('color', c.color);
  btn.el.style('border-color', c.border);
}

// scaling styles: called on setup and every resize
function layoutButton(btn) {
  const { rect: r, el } = btn;
  const st = BUTTON_STYLE;

  el.position(OX + r.x * S, OY + r.y * S);
  el.size(r.w * S, r.h * S);
  el.style('font-size', (r.f * S) + 'px');
  el.style('border', `${st.borderWidth * S}px solid ${currentState(btn).border}`);
  el.style('border-top-left-radius',     (st.radius.tl * S) + 'px');
  el.style('border-top-right-radius',    (st.radius.tr * S) + 'px');
  el.style('border-bottom-right-radius', (st.radius.br * S) + 'px');
  el.style('border-bottom-left-radius',  (st.radius.bl * S) + 'px');

  applyColors(btn);
  if (btn.onLayout) btn.onLayout(btn);
}

function positionUI() {
  uiButtons.forEach(layoutButton);
}

function createDesignSelect(items, rect, onChange, visible = true) {
  const el = createSelect();
  const btn = { el, rect, hovering: false, pressed: false, visible };
  const dom = el.elt;

  // items: [{ label: 'Model 1', value: 0 }, ...]
  items.forEach(it => el.option(it.label, it.value));
  dom.querySelectorAll('option').forEach(o => {
    o.style.backgroundColor = BUTTON_STYLE.normal.bg;
    o.style.color = BUTTON_STYLE.normal.color;
  });

  dom.addEventListener('change', () => {
    onChange(dom.value);
    dom.blur();   // so keys 1-7, C, S, etc. go back to the sketch
  });

  // hover only for a real mouse; "pressed" = focused/open
  dom.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { btn.hovering = true; applyColors(btn); }
  });
  dom.addEventListener('pointerleave', () => { btn.hovering = false; applyColors(btn); });
  dom.addEventListener('focus', () => { btn.pressed = true;  applyColors(btn); });
  dom.addEventListener('blur',  () => { btn.pressed = false; applyColors(btn); });

  // static styles (same as buttons)
  el.style('position', 'absolute');
  el.style('box-sizing', 'border-box');
  el.style('margin', '0');
  el.style('cursor', 'pointer');
  el.style('font-family', `${BUTTON_STYLE.fontFamily}, Roboto, sans-serif`);
  el.style('font-weight', BUTTON_STYLE.fontWeight);
  el.style('font-synthesis', 'none');
  el.style('transition', BUTTON_STYLE.transition);
  el.style('appearance', 'none');
  el.style('-webkit-appearance', 'none');
  el.style('-webkit-tap-highlight-color', 'transparent');
  el.style('outline', 'none');
  el.style('touch-action', 'manipulation');
  el.style('background-repeat', 'no-repeat');

  // scaling styles for the select only
  btn.onLayout = b => {
    const s = SELECT_STYLE;
    const arrow = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'><path d='M0 0l5 6 5-6z' fill='${s.arrowColor}'/></svg>")`;
    b.el.style('padding-left', (s.paddingLeft * S) + 'px');
    b.el.style('padding-right', ((s.arrowSize + 24) * S) + 'px');
    b.el.style('background-image', arrow);
    b.el.style('background-size', `${s.arrowSize * S}px ${s.arrowSize * 0.6 * S}px`);
    b.el.style('background-position', `right ${12 * S}px center`);
  };

  uiButtons.push(btn);
  return btn;
}