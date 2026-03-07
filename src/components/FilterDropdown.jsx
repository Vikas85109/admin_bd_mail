import { useState, useRef, useEffect } from "react";
import { HiOutlineFilter, HiOutlineChevronDown } from "react-icons/hi";

export default function FilterDropdown({ options, onSelect, selected }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-[7px] bg-white border border-[#E5E7EB] rounded-md text-[12px] text-[#374151] hover:bg-[#F9FAFB] transition-colors"
      >
        <HiOutlineFilter className="text-gray-400 text-sm" />
        <span>{selected || "Filter"}</span>
        <HiOutlineChevronDown className="text-gray-400 text-xs" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-md shadow-xl border border-[#E5E7EB] py-1 z-30 max-h-64 overflow-y-auto">
          <button
            onClick={() => { onSelect(""); setOpen(false); }}
            className="w-full text-left px-3 py-2 text-[12px] text-gray-400 hover:bg-[#F9FAFB]"
          >
            All
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onSelect(opt); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-[12px] hover:bg-[#F9FAFB] transition-colors ${
                selected === opt ? "text-[var(--theme-primary)] bg-[var(--theme-light)]" : "text-[#374151]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
