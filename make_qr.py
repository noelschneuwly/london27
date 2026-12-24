#!/usr/bin/env python3
"""Generate a QR code image from a URL.

Setup:  pip install segno
Usage:  python make_qr.py https://example.com
        python make_qr.py https://example.com -o card.svg --color "#b3001b"
"""

import argparse
from pathlib import Path
from urllib.parse import urlparse

import segno


def web_url(value: str) -> str:
    """Accept only full web links, so phones open them instead of showing text."""
    parsed = urlparse(value)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise argparse.ArgumentTypeError(
            f"{value!r} is not a full URL (it must start with http:// or https://)"
        )
    return value


def output_path(value: str) -> Path:
    path = Path(value)
    if path.suffix.lower() not in (".png", ".svg", ".pdf"):
        raise argparse.ArgumentTypeError("output must end in .png, .svg or .pdf")
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate a QR code from a URL.")
    parser.add_argument("url", type=web_url)
    parser.add_argument("-o", "--output", type=output_path, default=Path("qrcode.png"),
                        help="output file: .png, .svg or .pdf (default: qrcode.png)")
    parser.add_argument("--scale", type=int, default=20,
                        help="size of each square (default: 20)")
    parser.add_argument("--color", default="black",
                        help="color of the squares; keep it dark so it scans")
    args = parser.parse_args()

    # Error correction "m" still scans with about 15% of the code damaged.
    qr = segno.make_qr(args.url, error="m")
    qr.save(str(args.output), scale=args.scale, border=4, dark=args.color, light="white")
    print(f"Saved {args.output} -> {args.url}")


if __name__ == "__main__":
    main()
