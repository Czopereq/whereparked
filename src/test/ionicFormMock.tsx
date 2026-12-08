/* eslint-disable react-refresh/only-export-components -- pomocnik testowy, nie komponent aplikacji */
/**
 * W jsdom komponenty Ionic nie przekazują zdarzeń ionInput/ionChange do Reacta,
 * więc w testach zastępujemy pola formularza zwykłymi elementami HTML o tym samym API.
 */
import * as actual from '@ionic/react';

type FieldProps = {
  label?: string;
  value?: string | null;
  checked?: boolean;
  children?: React.ReactNode;
  'data-testid'?: string;
  onIonInput?: (e: { detail: { value: string } }) => void;
  onIonChange?: (e: { detail: { checked: boolean } }) => void;
};

export * from '@ionic/react';

export const IonInput = ({ label, value, onIonInput, ...rest }: FieldProps): React.JSX.Element => (
  <input
    aria-label={label}
    data-testid={rest['data-testid']}
    value={value ?? ''}
    onChange={(e) => onIonInput?.({ detail: { value: e.target.value } })}
  />
);

export const IonTextarea = ({ label, value, onIonInput, ...rest }: FieldProps): React.JSX.Element => (
  <textarea
    aria-label={label}
    data-testid={rest['data-testid']}
    value={value ?? ''}
    onChange={(e) => onIonInput?.({ detail: { value: e.target.value } })}
  />
);

export const IonToggle = ({ checked, children, onIonChange, ...rest }: FieldProps): React.JSX.Element => (
  <label>
    <input
      type="checkbox"
      data-testid={rest['data-testid']}
      checked={checked ?? false}
      onChange={(e) => onIonChange?.({ detail: { checked: e.target.checked } })}
    />
    {children}
  </label>
);

export default actual;
