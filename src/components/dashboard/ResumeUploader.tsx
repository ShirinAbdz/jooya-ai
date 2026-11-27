"use client";

import { useRef, useState } from "react";
import { CloudUpload } from "lucide-react";

// UI only: wire `onFile` to your existing resume upload / parse flow.
export function ResumeUploader({
  isFa,
  onFile,
}: {
  isFa: boolean;
  onFile?: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [drag, setDrag] = useState(false);

  function pick(file?: File) {
    if (!file) return;
    setName(file.name);
    onFile?.(file);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        pick(e.dataTransfer.files?.[0]);
      }}
      className={`flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed p-10 text-center transition-colors ${
        drag ? "border-primary bg-primary/10" : "border-primary/40 bg-primary/5"
      }`}
    >
      <CloudUpload className="size-12 text-primary" />
      <p className="font-medium">
        {isFa
          ? "فایل رزومه را بکشید و اینجا رها کنید"
          : "Drag and drop your resume here"}
      </p>
      <p className="text-xs text-muted-foreground">(PDF, DOCX)</p>
      {name && <p className="text-sm text-primary">{name}</p>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        {isFa ? "انتخاب فایل" : "Choose file"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="sr-only"
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  );
}
