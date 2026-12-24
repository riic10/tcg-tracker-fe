import './ButtonGroup.css';

interface ButtonGroupProps<T extends string> {
  label: string;
  options: readonly { value: T; text: string }[];
  selected: T;
  onSelect: (value: T) => void;
}

function ButtonGroup<T extends string>({ label, options, selected, onSelect }: ButtonGroupProps<T>) {
  return (
    <fieldset className="button-group" aria-label={label}>
      {options.map(({ value, text }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === selected}
          onClick={() => onSelect(value)}
        >
          {text}
        </button>
      ))}
    </fieldset>
  );
}

export default ButtonGroup;
