import "./FormField.css";

export default function FormField({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  placeholder, 
  autoComplete,
  required = false,
  ...props 
}) {
  return (
    <div className="form-field">
      {label && <label className="form-field__label">{label}</label>}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="form-field__input"
        {...props}
      />
    </div>
  );
}
