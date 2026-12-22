import type { ChangeEvent, ReactNode } from "react";
import { useCallback } from "react";
import { cn } from "../lib/cn";

interface RadioCardOption {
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
    <fieldset className="w-full">
      <legend className="small-caps text-white">{legend}</legend>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {options.map((option) => (
          <label
            className={cn(
              "group border-primary hover:bg-primary-dark flex cursor-pointer items-center gap-1 rounded-sm border px-2 py-1 focus-within:ring-2 focus-within:ring-white",
              option.value === value && "bg-primary",
            )}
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
            <img alt="" className="h-7 object-cover" src={option.imageSrc} />
            <span className="font-medium">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
