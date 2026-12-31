import type { ChangeEvent, ReactNode } from "react";
import { useCallback } from "react";
import { LuCircleCheck } from "react-icons/lu";

export interface RadioCardOption {
  imageAlt: string;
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
      <legend className="small-caps mb-2 text-xl text-white">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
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

            <span className="hover:bg-primary-light/30 group-has-checked:border-primary-light group-has-focus-visible:outline-primary-light relative block size-16 rounded-lg border-2 border-white p-3 transition group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-4">
              <img
                alt={option.imageAlt}
                className="size-full object-cover"
                src={option.imageSrc}
              />

              <LuCircleCheck className="text-primary-light absolute right-1 bottom-1 hidden size-5 group-has-checked:block" />
            </span>

            <span className="font-serif text-base text-white">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
