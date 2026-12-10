/**
 * morphkit/react: thin React bindings. No JSX, no build step, no dependencies besides React.
 * Every component is a one-line wrapper that adds the morphkit class to the matching native
 * element, forwards every prop and ref, and accepts `as` to change the element.
 *
 *   import { useMorph, MorphPicker, Surface, Button } from 'morphkit/react';
 *   const theme = useMorph();                       // { morph, scheme, setMorph, setScheme, attrs }
 *   <div className="mk-app" {...theme.attrs}>
 *     <Surface><Button primary>Save</Button></Surface>
 *     <MorphPicker value={theme} onChange={theme.set} />
 *   </div>
 */
import { createElement as h, forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_STATE, MORPHS, STORAGE_KEY, interactFor, loadState, morphAttrs, normalize, saveState } from './index.js';

export * from './index.js';

const cx = (...parts) => parts.filter(Boolean).join(' ');

/** Build a wrapper: base class, default element, and boolean props that map to modifier classes. */
function make(name, base, tag, mods = {}, defaults = {}) {
  const C = forwardRef(function MorphkitComponent({ as, className, ...props }, ref) {
    const extra = [];
    for (const [prop, cls] of Object.entries(mods)) {
      if (props[prop]) extra.push(cls);
      delete props[prop];
    }
    return h(as || tag, { ...defaults, ...props, ref, className: cx(base, ...extra, className) });
  });
  C.displayName = name;
  return C;
}

/* ---------- surfaces & layout ---------- */
export const App = make('App', 'mk-app', 'div');
export const Stage = make('Stage', 'mk-stage', 'div');
export const Surface = make('Surface', 'mk-surface', 'section', { noFold: 'mk-no-fold' });
export const Card = make('Card', 'mk-card', 'div');
export const Raised = make('Raised', 'mk-raised', 'span');
export const Inset = make('Inset', 'mk-inset', 'div');
export const Bento = make('Bento', 'mk-bento', 'div');
export const Divider = make('Divider', 'mk-divider', 'hr');
export const Heading = make('Heading', 'mk-heading', 'h2');

/* ---------- actions ---------- */
export const Button = make(
  'Button',
  'mk-btn',
  'button',
  { primary: 'mk-btn--primary', sm: 'mk-btn--sm', lg: 'mk-btn--lg', block: 'mk-btn--block', icon: 'mk-btn--icon', busy: 'is-busy' },
  { type: 'button' },
);
export const Tile = make('Tile', 'mk-tile', 'button', {}, { type: 'button' });
export const Chip = make('Chip', 'mk-chip', 'span');
export const Link = make('Link', 'mk-link', 'a');

/* ---------- form controls ---------- */
export const Input = make('Input', 'mk-input', 'input', { code: 'mk-input--code', color: 'mk-input--color' });
export const Textarea = make('Textarea', 'mk-input', 'textarea', { code: 'mk-input--code' });
export const Select = make('Select', 'mk-input', 'select');
export const Checkbox = make('Checkbox', 'mk-check', 'input', {}, { type: 'checkbox' });
export const Radio = make('Radio', 'mk-check', 'input', {}, { type: 'radio' });
export const Range = make('Range', 'mk-range', 'input', {}, { type: 'range' });
export const Progress = make('Progress', 'mk-progress', 'progress');
export const Meter = make('Meter', 'mk-progress', 'meter');
export const Fieldset = make('Fieldset', 'mk-fieldset', 'fieldset');

/** Label + control. <Field label="Name"><Input /></Field> */
export const Field = forwardRef(function Field({ label, hint, children, className, ...props }, ref) {
  return h(
    'label',
    { ...props, ref, className: cx('mk-field', className) },
    label != null && h('span', null, label),
    children,
    hint != null && h('small', { className: 'mk-muted' }, hint),
  );
});

/** Checkbox / radio with its label. <Option type="radio" name="size" label="Large" /> */
export const Option = forwardRef(function Option({ label, className, type = 'checkbox', ...props }, ref) {
  return h('label', { className: cx('mk-option', className) }, h('input', { ...props, ref, type, className: 'mk-check' }), label);
});

/** Switch. Controlled (checked + onChange) or uncontrolled (defaultChecked). */
export const Toggle = forwardRef(function Toggle({ label, className, children, ...props }, ref) {
  return h(
    'label',
    { className: cx('mk-toggle', className) },
    h('input', { ...props, ref, type: 'checkbox', role: 'switch' }),
    h('span', { className: 'mk-toggle__track', 'aria-hidden': true }, h('span', { className: 'mk-toggle__thumb' })),
    label ?? children,
  );
});

/** Segmented control. <Tabs value={v} onChange={setV} options={[['a','A'], ['b','B']]} /> */
export function Tabs({ value, onChange, options, className, label, ...props }) {
  return h(
    'div',
    { ...props, role: 'group', 'aria-label': label, className: cx('mk-tabs', className) },
    options.map((o) => {
      const [v, text] = Array.isArray(o) ? o : [o, o];
      return h(
        'button',
        { key: v, type: 'button', className: 'mk-tab', 'aria-pressed': value === v, onClick: () => onChange?.(v) },
        text,
      );
    }),
  );
}

/* ---------- feedback ---------- */
export const Alert = forwardRef(function Alert({ tone = 'info', className, ...props }, ref) {
  return h('div', {
    role: tone === 'danger' ? 'alert' : 'status',
    ...props,
    ref,
    className: cx('mk-alert', `mk-alert--${tone}`, className),
  });
});
export const Badge = make('Badge', 'mk-badge', 'span');
export const Spinner = make('Spinner', 'mk-spinner', 'span', {}, { role: 'progressbar', 'aria-label': 'Loading' });
export const Skeleton = make('Skeleton', 'mk-skeleton', 'span', {}, { 'aria-hidden': true });

/* ---------- content ---------- */
export const Table = make('Table', 'mk-table', 'table');
export const List = make('List', 'mk-list', 'ul');
export const Code = make('Code', 'mk-code', 'code');
export const Kbd = make('Kbd', 'mk-kbd', 'kbd');
export const Avatar = forwardRef(function Avatar({ src, name = '', size, className, style, ...props }, ref) {
  const s = size ? { ...style, '--mk-avatar': `${size}px` } : style;
  if (src) return h('img', { ...props, ref, src, alt: name, style: s, className: cx('mk-avatar', className) });
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  return h('span', { ...props, ref, role: 'img', 'aria-label': name, style: s, className: cx('mk-avatar', className) }, initials);
});

/** Accordion item on native <details>. <Details summary="More">…</Details> */
export const Details = forwardRef(function Details({ summary, children, className, ...props }, ref) {
  return h('details', { ...props, ref, className: cx('mk-details', className) }, h('summary', null, summary), h('div', null, children));
});

/** Native modal <dialog>: focus trapping, Esc and inertness come from the browser. */
export const Dialog = forwardRef(function Dialog({ open, onClose, className, children, ...props }, outer) {
  const inner = useRef(null);
  const setRef = useCallback(
    (node) => {
      inner.current = node;
      if (typeof outer === 'function') outer(node);
      else if (outer) outer.current = node;
    },
    [outer],
  );
  useEffect(() => {
    const d = inner.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return h(
    'dialog',
    {
      ...props,
      ref: setRef,
      className: cx('mk-dialog', className),
      onClose: (e) => onClose?.(e),
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose?.(e); // click on the backdrop
      },
    },
    children,
  );
});

/** Popover menu (native popover API; no positioning library). Pair with popovertarget. */
export const Menu = make('Menu', 'mk-menu', 'div', {}, { popover: 'auto', role: 'menu' });
export const MenuItem = make('MenuItem', 'mk-menu-item', 'button', {}, { type: 'button', role: 'menuitem' });

/* ---------- theme state ---------- */

/**
 * Theme state remembered in localStorage, plus attributes for the theme root.
 * @param {{ storageKey?: string|null, initial?: object, interact?: boolean }} [opts]
 *   storageKey null = don't persist; interact (default true) = feed the pointer to morphs that use it.
 */
export function useMorph({ storageKey = STORAGE_KEY, initial = DEFAULT_STATE, interact = true } = {}) {
  const [state, setState] = useState(() => (storageKey ? loadState(storageKey, normalize(initial)) : normalize(initial)));
  const set = useCallback(
    (next) =>
      setState((prev) => {
        const s = normalize(typeof next === 'function' ? next(prev) : { ...prev, ...next }, prev);
        if (storageKey) saveState(s, storageKey);
        return s;
      }),
    [storageKey],
  );
  useMorphInteractions(interact ? state.morph : null);
  return useMemo(
    () => ({
      ...state,
      info: MORPHS.find((m) => m.id === state.morph),
      attrs: morphAttrs(state),
      set,
      setMorph: (morph) => set({ morph }),
      setScheme: (scheme) => set({ scheme }),
    }),
    [state, set],
  );
}

/** Feed the pointer into CSS while `morph` needs it (see interact() in morphkit). */
export function useMorphInteractions(morph) {
  useEffect(() => (morph ? interactFor(morph) : undefined), [morph]);
}

const SCHEME_LABELS = [
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['auto', 'Auto'],
];

/**
 * Grid of live swatches + scheme switch.
 * @param {{ value: {morph:string, scheme:string}, onChange: (s:{morph?:string, scheme?:string}) => void,
 *           morphs?: typeof MORPHS, showScheme?: boolean, className?: string }} props
 */
export function MorphPicker({ value, onChange, morphs = MORPHS, showScheme = true, className, ...props }) {
  const scheme = value?.scheme || 'light';
  return h(
    'div',
    { ...props, className: cx('mk-picker', className) },
    showScheme && h(Tabs, { label: 'Colour scheme', value: scheme, onChange: (s) => onChange({ scheme: s }), options: SCHEME_LABELS }),
    h(
      'div',
      { className: 'mk-picker__grid', role: 'radiogroup', 'aria-label': 'Style' },
      morphs.map((m) =>
        h(
          'button',
          {
            key: m.id,
            type: 'button',
            role: 'radio',
            'aria-checked': value?.morph === m.id,
            title: `${m.name}: ${m.tagline}`,
            className: 'mk-swatch',
            onClick: () => onChange({ morph: m.id }),
          },
          h(
            'span',
            { className: 'mk-stage mk-swatch__stage', 'data-morph': m.id, 'data-mk-scheme': scheme },
            h(
              'span',
              { className: 'mk-surface mk-swatch__panel mk-no-fold' },
              h('span', { className: 'mk-btn mk-swatch__btn' }),
              h('span', { className: 'mk-btn mk-btn--primary mk-swatch__btn' }),
            ),
          ),
          h('span', { className: 'mk-swatch__label' }, h('b', null, String(m.no).padStart(2, '0')), m.name),
        ),
      ),
    ),
  );
}
