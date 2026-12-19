import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="text-sm font-semibold tracking-[0.12em] text-orange uppercase">Page not found</p>
        <h1 className="mt-3 text-[34px] font-bold sm:text-[46px]">This stop isn&apos;t on our map</h1>
        <p className="mx-auto mt-3 max-w-md text-metro">The page may have moved. Head back home to plan your ride.</p>
        <Link href="/" className={`${buttonClass("primary")} mt-8`}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
