import Image from "next/image";

export function Footer() {
  return (
    <footer className="w-full shrink-0">
      <div className="relative w-full h-[64px]">
        <Image
          src="/footer.png"
          alt="Footer"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </div>
    </footer>
  );
}