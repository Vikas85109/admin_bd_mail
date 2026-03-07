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
        className="flex items-center gap-2 px-3 py-2 bg-white border border-[#E5E7EB] rounded-lg text-sm text-[#374151] hover:bg-gray-50 transition-colors"
      >
        <HiOutlineFilter className="text-gray-400" />
        <span>{selected || "Filter"}</span>
        <HiOutlineChevronDown className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-[#E5E7EB] py-1 z-30 max-h-64 overflow-y-auto">
          <button
            onClick={() => { onSelect(""); setOpen(false); }}
            className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:bg-gray-50"
          >
            All
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onSelect(opt); setOpen(false); }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                selected === opt ? "text-blue-600 bg-blue-50" : "text-[#374151]"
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
