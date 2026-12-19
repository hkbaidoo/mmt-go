"use client";

import Link from "next/link";
import { AlertTriangle, Camera, CheckCircle2, ImageUp, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/journey";
import { Button, buttonClass } from "@/components/ui/Button";
import { verifyScan, type ScanResult } from "./verify";

type Mode = "camera" | "upload";

async function decodeImageData(data: ImageData) {
  const jsQR = (await import("jsqr")).default;
  return jsQR(data.data, data.width, data.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

export function Scanner({ mode, onClose }: { mode: Mode; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<Mode>(mode);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Camera loop.
  useEffect(() => {
    if (current !== "camera" || result) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("This browser cannot open the camera. Upload a photo of the code instead.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      } catch {
        setError("Camera access was blocked. Allow the camera in your browser settings, or upload an image instead.");
        return;
      }
      if (stopped || !video.current) return stream.getTracks().forEach((t) => t.stop());
      video.current.srcObject = stream;
      await video.current.play().catch(() => undefined);
      const tick = async () => {
        if (stopped) return;
        const v = video.current;
        if (v && ctx && v.readyState >= 2 && v.videoWidth) {
          const scale = Math.min(1, 640 / v.videoWidth);
          canvas.width = v.videoWidth * scale;
          canvas.height = v.videoHeight * scale;
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const text = await decodeImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
          if (text && !stopped) {
            setResult(verifyScan(text));
            return;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [current, result]);

  const onFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file (PNG or JPG).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * scale);
      c.height = Math.round(bmp.height * scale);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      const text = await decodeImageData(ctx.getImageData(0, 0, c.width, c.height));
      if (text) setResult(verifyScan(text));
      else setError("We couldn't find a QR code in that image. Try a sharper, well-lit photo.");
    } catch {
      setError("That image couldn't be read. Try another file.");
    } finally {
      setBusy(false);
    }
  }, []);

  const reset = () => {
    setResult(null);
    setError("");
  };

  if (result) return <ResultView result={result} onAgain={reset} onClose={onClose} />;

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-surface p-1" role="tablist" aria-label="Scan method">
        {(["camera", "upload"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={current === m}
            onClick={() => {
              setCurrent(m);
              setError("");
            }}
            className={`flex h-10 items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${current === m ? "bg-white text-navy shadow-sm" : "text-muted"}`}
          >
            {m === "camera" ? <Camera className="size-4" /> : <ImageUp className="size-4" />}
            {m === "camera" ? "Camera" : "Upload image"}
          </button>
        ))}
      </div>
      {current === "camera" ? (
        <div className="relative aspect-square overflow-hidden rounded-[20px] bg-navy-950">
          <video ref={video} className="h-full w-full object-cover" playsInline muted aria-label="Camera preview" />
          {!error && (
            <>
              <div className="pointer-events-none absolute inset-[18%] rounded-[18px] border-2 border-white/90 shadow-[0_0_0_999px_rgb(11_13_28/0.45)]" />
              <p className="absolute inset-x-0 bottom-4 text-center text-sm font-medium text-white">Point the camera at a ticket QR code</p>
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFile(e.dataTransfer.files[0]);
          }}
          className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-[20px] border-2 border-dashed border-line bg-surface text-center transition hover:border-orange/60"
        >
          <ImageUp className="size-9 text-orange" />
          <span className="text-[15px] font-semibold">{busy ? "Reading image…" : "Choose or drop a QR image"}</span>
          <span className="text-sm text-muted">PNG or JPG, such as a downloaded MMT Go ticket</span>
        </button>
      )}
      <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
      {error && (
        <p role="alert" className="mt-4 flex gap-2 rounded-2xl bg-peach p-4 text-sm text-navy">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-orange" />
          {error}
        </p>
      )}
    </div>
  );
}

function ResultView({ result, onAgain, onClose }: { result: ScanResult; onAgain: () => void; onClose: () => void }) {
  const ok = result.status === "valid";
  const messages: Record<ScanResult["status"], string> = {
    valid: "Valid ticket",
    cancelled: "This ticket was cancelled",
    expired: "This ticket has expired",
    unknown: "Ticket not found on this device",
    invalid: "Not an MMT Go ticket",
  };
  return (
    <div role="status">
      <div className={`flex items-center gap-3 rounded-2xl p-4 ${ok ? "bg-[#e9f8ef] text-[#125535]" : "bg-peach text-navy"}`}>
        {ok ? <CheckCircle2 className="size-6 text-adenta" /> : <XCircle className="size-6 text-orange" />}
        <p className="text-h4 font-bold">
          {messages[result.status]}
          {result.status === "valid" && result.sample ? " (sample)" : ""}
        </p>
      </div>
      {"ticket" in result && (
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[15px]">
          <div className="col-span-2">
            <dt className="text-sm text-muted">Trip</dt>
            <dd className="font-bold">
              {result.ticket.from} → {result.ticket.to}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Reference</dt>
            <dd className="font-semibold">{result.ticket.ref}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Line</dt>
            <dd className="font-semibold">MMT {result.ticket.routeId}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Date</dt>
            <dd className="font-semibold">{formatDate(result.ticket.date)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Departs · riders</dt>
            <dd className="font-semibold">
              {result.ticket.departAt} · {result.ticket.riders}
            </dd>
          </div>
        </dl>
      )}
      {result.status === "unknown" && (
        <p className="mt-4 text-sm text-muted">Tickets are stored on the phone that booked them. Open the ticket from My Trips on that device.</p>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        <Button variant="navy" onClick={onAgain}>
          <RotateCcw className="size-4" />
          Scan another
        </Button>
        {result.status === "valid" && !result.sample && (
          <Link href={`/track/?ref=${result.ticket.ref}`} className={buttonClass("outline")} onClick={onClose}>
            Track this bus
          </Link>
        )}
      </div>
    </div>
  );
}
