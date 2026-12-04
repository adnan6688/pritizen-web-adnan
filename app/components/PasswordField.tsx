"use client";

import { useState } from "react";

export function PasswordField({
    label,
    name,
    placeholder,
    autoComplete,
    minLength = 8,
}: {
    label: string;
    name: string;
    placeholder: string;
    autoComplete: string;
    minLength?: number;
}) {
    const [visible, setVisible] = useState(false);

    return (
        <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#292d27]">{label}</span>
            <span className="relative block">
                <input
                    className="h-[50px] w-full rounded-xl border border-[#e4e6df] bg-white px-4 pr-16 text-sm text-[#20231f] outline-none transition placeholder:text-[#9b9f98] hover:border-[#cbd0c2] focus:border-[#84916a] focus:ring-4 focus:ring-[#84916a]/15"
                    type={visible ? "text" : "password"}
                    name={name}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required
                    minLength={minLength}
                />
                <button
                    type="button"
                    onClick={() => setVisible((current) => !current)}
                    className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-xs font-bold text-[#747a70] transition hover:bg-[#f1f3eb] hover:text-[#252922] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e7c56]"
                    aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                >
                    {visible ? "Hide" : "Show"}
                </button>
            </span>
        </label>
    );
}