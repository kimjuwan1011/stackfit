"use client";

import { PRESETS, PROJECT_TYPES, type ProjectType } from "@/lib/stack/conditions";

export function TypePicker({ value, onChange }: { value: ProjectType; onChange: (type: ProjectType) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">프로젝트 유형</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {PROJECT_TYPES.map((type) => (
          <label
            key={type}
            className="flex min-h-14 flex-col justify-center rounded-md border border-line bg-surface px-3 py-2 hover:border-primary has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="project-type"
              value={type}
              checked={value === type}
              onChange={() => onChange(type)}
              className="sr-only"
            />
            <span className="text-sm font-medium">{PRESETS[type].name}</span>
            <span className="text-xs text-muted">{PRESETS[type].description}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
