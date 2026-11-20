import { APPEARANCE_PRESETS, activeAppearancePreset } from '../../utils/appearancePreferences';
import { useId } from 'react';
import { Check, Layers3, Monitor, Moon, MousePointer2, Palette, RotateCcw, SlidersHorizontal, Sparkles, Sun, Waves } from 'lucide-react';
import { useAppearance } from '../../context/AppearanceContext';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../common/Button';

function ChoiceGroup({ label, value, options, onChange, hint, disabled = false }) {
  const groupId = useId();
  return <fieldset className="appearance-field" disabled={disabled}>
    <legend>{label}</legend>
    <div className="appearance-choices">
      {options.map(([key, text, Icon]) => <label className={`appearance-choice ${value === key ? 'is-selected' : ''}`} key={key}>
        <input type="radio" name={groupId} value={key} checked={value === key} onChange={() => onChange(key)} />
        {Icon && <Icon size={16} aria-hidden="true" />}<span>{text}</span>
        {value === key && <Check className="appearance-choice__check" size={13} aria-hidden="true" />}
      </label>)}
    </div>
    {hint && <p>{hint}</p>}
  </fieldset>;
}
function ToggleRow({ label, hint, value, onChange, disabled = false }) {
  const id = useId();
  return <div className="appearance-toggle-row">
    <div><label htmlFor={id}>{label}</label><p>{hint}</p></div>
    <button id={id} type="button" role="switch" aria-checked={value && !disabled} aria-label={label}
      disabled={disabled} className={`switch ${value && !disabled ? 'is-on' : ''}`} onClick={() => onChange(!value)}><span /></button>
  </div>;
}
export function AppearanceControls() {
  const { preferences: p, updatePreference, updatePreferences, resetPreferences } = useAppearance();
  const { preference, setTheme } = useTheme();
  const { reducedMotion, systemReducedMotion } = useMotionPreferences();
  const change = (key) => (value) => updatePreference(key, value);
  function applyPreset(key) { updatePreferences(APPEARANCE_PRESETS[key]); }
  const activePreset = activeAppearancePreset(p);
  return <div className="appearance-controls">
    <div className="appearance-preview" aria-hidden="true">
      <div className="appearance-preview__tile"><Layers3 size={28} /></div>
      <div><strong>Your workspace. Your style.</strong><span>Sculpted surfaces. Responsive movement.</span></div>
      <span className="appearance-preview__dot" />
    </div>
    <section className="appearance-section" aria-label="Design presets">
      <h3><Sparkles size={17} /> Start with a style</h3>
      <output className="appearance-applied" aria-live="polite">{activePreset === 'custom' ? 'Custom style' : `${activePreset[0].toUpperCase() + activePreset.slice(1)} style applied`}</output>
      <div className="appearance-presets">
        {[
          ['balanced', 'Balanced', 'Soft depth, focused motion'],
          ['expressive', 'Expressive', 'More light and movement'],
          ['minimal', 'Minimal', 'Flat surfaces, motion off'],
        ].map(([key, title, description]) => <button key={key} type="button" aria-pressed={activePreset === key}
          className={`appearance-preset ${activePreset === key ? 'is-selected' : ''}`} onClick={() => applyPreset(key)}>
          <span className={`appearance-preset__sample appearance-preset__sample--${key}`} aria-hidden="true"><i /><i /><i /></span>
          <strong>{title}</strong><span>{description}</span>
        </button>)}
      </div>
    </section>
    <section className="appearance-section" aria-label="Colors and surfaces">
      <h3><Palette size={17} /> Color &amp; surface</h3>
      <ChoiceGroup label="Theme" value={preference} onChange={setTheme} options={[
        ['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor],
      ]} />
      <fieldset className="appearance-field">
        <legend>Accent color</legend>
        <div className="appearance-swatches">
          {['teal', 'blue', 'violet', 'graphite'].map((key) => <button type="button" key={key}
            className={`appearance-swatch appearance-swatch--${key} ${p.accent === key ? 'is-selected' : ''}`}
            aria-label={`${key[0].toUpperCase() + key.slice(1)} accent`} aria-pressed={p.accent === key}
            onClick={() => updatePreference('accent', key)}><i aria-hidden="true">{p.accent === key && <Check size={15} />}</i><span>{key}</span></button>)}
        </div>
      </fieldset>
      <ChoiceGroup label="Surface depth" value={p.surface} onChange={change('surface')} options={[
        ['sculpted', 'Sculpted 3D', Layers3], ['flat', 'Clean & flat', SlidersHorizontal],
      ]} />
      <ChoiceGroup label="Card corners" value={p.corners} onChange={change('corners')} options={[
        ['rounded', 'Rounded'], ['soft', 'Soft'], ['square', 'Square'],
      ]} />
    </section>
    <section className="appearance-section" aria-label="Motion preferences">
      <h3><MousePointer2 size={17} /> Motion &amp; interaction</h3>
      <ChoiceGroup label="Animation level" value={p.motion} onChange={change('motion')} disabled={systemReducedMotion}
        options={[['subtle', 'Subtle'], ['expressive', 'Expressive'], ['off', 'Off']]}
        hint={systemReducedMotion ? 'Your device has reduced motion enabled. Movement is paused.' : 'Depth on scroll, raised cards and live accents. Forms and maps stay sharp.'} />
      <ToggleRow label="Pointer lighting" hint="A gentle highlight follows your mouse over raised surfaces."
        value={p.pointerLight} onChange={change('pointerLight')} disabled={reducedMotion || p.surface === 'flat'} />
      <ToggleRow label="Soft glow" hint="Slow light changes on decorative accents. No rapid flashing."
        value={p.ambientGlow} onChange={change('ambientGlow')} disabled={reducedMotion} />
    </section>
    <section className="appearance-section" aria-label="Layout preferences">
      <h3><Waves size={17} /> Background &amp; layout</h3>
      <ChoiceGroup label="Wave background" value={p.background} onChange={change('background')}
        options={[['soft', 'Soft'], ['balanced', 'Balanced'], ['strong', 'Strong'], ['none', 'None']]} />
      <ChoiceGroup label="Spacing" value={p.density} onChange={change('density')}
        options={[['comfortable', 'Comfortable'], ['compact', 'Compact']]} />
      <ChoiceGroup label="Text size" value={p.textSize} onChange={change('textSize')}
        options={[['standard', 'Standard'], ['large', 'Larger']]} hint="Browser zoom is always supported; the layout reflows instead of shrinking text." />
      <ChoiceGroup label="Attendance map height" value={p.mapSize} onChange={change('mapSize')}
        options={[['standard', 'Standard'], ['tall', 'Tall']]} />
    </section>
    <div className="appearance-footer"><span><Check size={14} /> Saved on this device</span>
      <Button variant="soft" size="sm" icon={RotateCcw} onClick={() => { resetPreferences(); setTheme('light'); }}>Reset appearance</Button>
    </div>
  </div>;
}
