// Renderiza um conjunto de campos de formulário a partir de definições declarativas.
// Cada campo: { name, label, type, options, required, placeholder, colSpan, help }
// Tipos: text | number | textarea | select | checkbox | datetime | date | email

export default function FormFields({ fields, values, onChange }) {
  const setValue = (name, value) => onChange({ ...values, [name]: value })

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const value = values[field.name] ?? ''
        const span = field.colSpan === 2 ? 'sm:col-span-2' : ''

        if (field.type === 'checkbox') {
          return (
            <label
              key={field.name}
              className={`flex items-center gap-2 ${span}`}
            >
              <input
                type="checkbox"
                checked={Boolean(values[field.name])}
                onChange={(e) => setValue(field.name, e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
              />
              <span className="text-sm font-medium text-gray-700">
                {field.label}
              </span>
            </label>
          )
        }

        return (
          <div key={field.name} className={span}>
            <label className="label" htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500"> *</span>}
            </label>

            {field.type === 'textarea' ? (
              <textarea
                id={field.name}
                className="input"
                rows={3}
                required={field.required}
                placeholder={field.placeholder}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
              />
            ) : field.type === 'select' ? (
              <select
                id={field.name}
                className="input"
                required={field.required}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
              >
                <option value="">Selecione...</option>
                {field.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={field.name}
                type={
                  field.type === 'datetime'
                    ? 'datetime-local'
                    : field.type ?? 'text'
                }
                step={field.step}
                className="input"
                required={field.required}
                placeholder={field.placeholder}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
              />
            )}

            {field.help && (
              <p className="mt-1 text-xs text-gray-500">{field.help}</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
