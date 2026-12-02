import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './FormField.css';

export function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
}) {
  return (
    <div className={`form-field ${error ? 'form-field-error' : ''}`}>
      {label && (
        <label className="form-label" htmlFor={htmlFor}>
          <span>{label}</span>
          {required && <span className="form-required">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p className="form-hint">{hint}</p>}
    </div>
  );
}

export function TextInput({
  id,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled = false,
  icon: Icon,
  hasError = false,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`input-control ${hasError ? 'input-control-error' : ''}`}>
      {Icon && (
        <span className="input-icon-left" aria-hidden="true">
          <Icon size={17} strokeWidth={1.9} />
        </span>
      )}
      <input
        id={id}
        name={name}
        type={inputType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`form-input ${Icon ? 'has-left-icon' : ''} ${
          isPassword ? 'has-right-icon' : ''
        }`}
        {...rest}
      />
      {isPassword && (
        <button
          type="button"
          className="password-toggle-btn"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          tabIndex={0}
        >
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      )}
    </div>
  );
}

export function SelectInput({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  hasError = false,
  ...rest
}) {
  return (
    <select
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`form-input form-select ${hasError ? 'input-error-border' : ''}`}
      {...rest}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => {
        const optionValue = typeof opt === 'string' ? opt : opt.value;
        const optionLabel = typeof opt === 'string' ? opt : opt.label;
        return (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        );
      })}
    </select>
  );
}

export function TextAreaInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  rows = 3,
  disabled = false,
  hasError = false,
  ...rest
}) {
  return (
    <textarea
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      className={`form-input form-textarea ${hasError ? 'input-error-border' : ''}`}
      {...rest}
    />
  );
}

