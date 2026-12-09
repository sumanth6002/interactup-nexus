import Image from "next/image";
import { useId } from "react";

const print = { src: "/media/delhi.webp", width: 1152, height: 768 };
const printScale = `scale(${1 / print.width} ${1 / print.height})`;

// Trace the skyline and the opening of the arch in the original print's coordinates.
const indiaGate = [
  "M0 501 11 488 7 484 18 456 37 332 6 322 14 297 64 208 92 170 96 137 150 66 158 66 206 18 215 16 230 3 304 43 314 32 443 112 442 130 519 175 520 237 560 266 565 295 591 314 593 345 628 371 628 388 614 403 593 412 604 536 618 546 613 555 618 578 622 626 631 637 630 690 638 707 641 768H0Z",
  "M295 481Q326 513 337 564L329 572 338 581 330 718 324 709 292 722Z",
].join(" ");
const connaughtPlace = "M624 636 639 617 641 612 635 609 685 575 733 589 729 595 756 579 757 571 775 562 775 555 795 542 802 546 827 522 847 504 870 479 914 428 934 415 934 394 917 386 931 367 935 347 930 341 948 325 944 319 996 281 992 277 1046 229 1087 240 1152 198V768H641Z";

export function DelhiPhoto({ caption, sizes }: { caption: string; sizes: string }) {
  const id = useId();
  const backdrop = `${id}-backdrop`;
  const gate = `${id}-gate`;
  const colonnade = `${id}-colonnade`;

  return <figure className="delhi-photo" data-artwork="photo">
    <div className="delhi-photo-frame">
      <Image
        {...print}
        sizes={sizes}
        alt="Editorial illustration of Delhi’s India Gate and Connaught Place"
      />
      <svg className="delhi-photo-masks" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={gate} clipPathUnits="objectBoundingBox">
            <path d={indiaGate} transform={printScale} clipRule="evenodd" />
          </clipPath>
          <clipPath id={colonnade} clipPathUnits="objectBoundingBox">
            <path d={connaughtPlace} transform={printScale} />
          </clipPath>
          <mask id={backdrop} x="0" y="0" width="1" height="1" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="white" />
            <g fill="#181818" stroke="#181818" strokeWidth="12" strokeLinejoin="round" transform={printScale}>
              <path d={indiaGate} fillRule="evenodd" />
              <path d={connaughtPlace} />
            </g>
          </mask>
        </defs>
      </svg>
      <div className="delhi-planes" aria-hidden="true">
        <Image {...print} sizes={sizes} alt="" style={{ maskImage: `url(#${backdrop})` }} />
        <Image {...print} sizes={sizes} alt="" className="delhi-landmark delhi-landmark--gate" style={{ clipPath: `url(#${gate})` }} />
        <Image {...print} sizes={sizes} alt="" className="delhi-landmark delhi-landmark--colonnade" style={{ clipPath: `url(#${colonnade})` }} />
      </div>
    </div>
    <figcaption>{caption}</figcaption>
  </figure>;
}
