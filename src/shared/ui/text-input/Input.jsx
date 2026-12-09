import { useEffect, useId, useRef } from "react"
import { applyFieldValidationMessage, syncFieldValidationMessage } from "../../errors/userMessages"
import styles from "./Input.module.css"

export function Input({
  label,
  id,
  className = "",
  labelClassName = "",
  wrapperClassName = "",
  endAdornment,
  validationMessage,
  onInvalid,
  onInput,
  onChange,
  ...props
}) {
  const generatedId = useId()
  const inputRef = useRef(null)
  const inputId = id || generatedId
  const fieldClassName = [styles.input, className].filter(Boolean).join(" ")
  const wrapperClassNames = [styles.field, wrapperClassName]
    .filter(Boolean)
    .join(" ")

  useEffect(() => {
    syncFieldValidationMessage(inputRef.current, validationMessage)
  }, [props.value, props.required, props.min, props.max, props.minLength, props.pattern, props.type, validationMessage])

  const handleInvalid = (event) => {
    applyFieldValidationMessage(event, validationMessage)
    onInvalid?.(event)
  }

  const handleInput = (event) => {
    applyFieldValidationMessage(event, validationMessage)
    onInput?.(event)
  }

  const handleChange = (event) => {
    applyFieldValidationMessage(event, validationMessage)
    onChange?.(event)
  }

  return (
    <div className={wrapperClassNames}>
      <label
        className={[styles.label, labelClassName].filter(Boolean).join(" ")}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className={styles.control}>
        <input
          ref={inputRef}
          id={inputId}
          className={fieldClassName}
          onInvalid={handleInvalid}
          onInput={handleInput}
          onChange={handleChange}
          {...props}
        />
        {endAdornment ? (
          <span className={styles.adornment}>{endAdornment}</span>
        ) : null}
      </div>
    </div>
  )
}

export default Input