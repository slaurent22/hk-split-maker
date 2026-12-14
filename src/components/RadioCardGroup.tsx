import type { ChangeEvent, ReactNode } from "react";
import { useCallback } from "react";

export interface RadioCardOption {
  imageSrc: string;
  label: string;
  value: string;
}

export interface RadioCardGroupProps {
  legend: string;
  name: string;
  onChange: (value: string) => void;
  options: Array<RadioCardOption>;
  value: string;
}

export default function RadioCardGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: RadioCardGroupProps): ReactNode {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      onChange(event.target.value);
    },
    [onChange],
  );
  return (
    <fieldset>
      <legend className="small-caps text-xl text-white">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            className="group flex cursor-pointer flex-col items-center gap-2"
            key={option.value}
          >
            <input
              checked={value === option.value}
              className="sr-only"
              name={name}
              onChange={handleChange}
              type="radio"
              value={option.value}
            />

            <span className="hover:bg-primary-light/30 group-has-checked:border-primary-light group-has-focus-visible:primary-light relative block size-28 rounded-lg border-2 border-white p-3 transition group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-4">
              <img
                alt=""
                className="size-full object-cover"
                src={option.imageSrc}
              />

              <span className="border-primary-light text-primary-light absolute right-1 bottom-1 hidden size-8 place-items-center rounded-full border-4 group-has-checked:grid">
                <svg
                  aria-hidden="true"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  viewBox="0 0 24 24"
                >
                  <path d="M5 12l5 5L19 7" />
                </svg>
              </span>
            </span>

            <span className="text-md font-serif text-white">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
