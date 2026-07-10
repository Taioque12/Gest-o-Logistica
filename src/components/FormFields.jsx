import { useState } from 'react'
import clsx from 'clsx'

// Renderiza um conjunto de campos de formulário a partir de definições declarativas.
// Cada campo: { name, label, type, options, required, placeholder, colSpan, help }
// Tipos: text | number | textarea | select | checkbox | datetime | date | email

const isEmpty = (value) =>
  value === undefined || value === null || value === ''

export default function FormFields({ fields, values, onChange }) {
  const [touched, setTouched] = useState({})

  const setValue = (name, value) => onChange({ ...values, [name]: value })
  const markTouched = (name) => setTouched((t) => ({ ...t, [name]: true }))

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const value = values[field.name] ?? ''
        const span = field.colSpan === 2 ? 'sm:col-span-2' : ''
        const invalid = field.required && touched[field.name] && isEmpty(value)
        const valid = field.required && touched[field.name] && !isEmpty(value)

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
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-sm font-medium text-gray-700">
                {field.label}
              </span>
            </label>
          )
        }

        const inputClass = clsx('input', {
          'input-error': invalid,
          'input-valid': valid,
        })

        return (
          <div key={field.name} className={span}>
            <label className="label" htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500"> *</span>}
            </label>

            {field.type === 'textarea' ? (
              <textarea
                id={field.name}
                className={inputClass}
                rows={3}
                required={field.required}
                placeholder={field.placeholder}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
                onBlur={() => markTouched(field.name)}
              />
            ) : field.type === 'select' ? (
              <select
                id={field.name}
                className={inputClass}
                required={field.required}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
                onBlur={() => markTouched(field.name)}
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
                className={inputClass}
                required={field.required}
                placeholder={field.placeholder}
                value={value}
                onChange={(e) => setValue(field.name, e.target.value)}
                onBlur={() => markTouched(field.name)}
              />
            )}

            {invalid ? (
              <p className="mt-1 text-xs text-red-600">Obrigatório</p>
            ) : (
              field.help && (
                <p className="mt-1 text-xs text-gray-500">{field.help}</p>
              )
            )}
          </div>
        )
      })}
    </div>
  )
}
