"""Indexed PNG canvas for a solver grid in the standard-library Worker."""
import struct
import zlib
from functools import lru_cache

from src.hands.card_display import SUIT_EMOJI

# Five significant bits per row, seven rows per glyph. Keep the suited and
# offsuit markers lower case so they stay distinct from the two ranks.
_ROWS = {
    "A": "0e11111f111111", "B": "1e11111e11111e", "C": "0e11101010110e",
    "D": "1e11111111111e", "E": "1f10101e10101f", "F": "1f10101e101010",
    "G": "0e11101013110f", "H": "1111111f111111", "I": "0e04040404040e",
    "J": "0702020202120c", "K": "11121418141211", "L": "1010101010101f",
    "M": "111b1515111111", "N": "11191513111111", "O": "0e11111111110e",
    "P": "1e11111e101010", "Q": "0e11111115120d", "R": "1e11111e141211",
    "S": "0f10100e01011e", "T": "1f040404040404", "U": "1111111111110e",
    "V": "11111111110a04", "W": "1111111515150a", "X": "11110a040a1111",
    "Y": "11110a04040404", "Z": "1f01020408101f",
    "0": "0e11131519110e", "1": "040c040404040e", "2": "0e11010204081f",
    "3": "1e01010e01011e", "4": "02060a121f0202", "5": "1f10101e01011e",
    "6": "0e10101e11110e", "7": "1f010204080808", "8": "0e11110e11110e",
    "9": "0e11110f01010e", "s": "00000f100e011e", "o": "00000e1111110e",
    "b": "1010161911111e", "c": "00000e1110110e", "d": "01010d1311110f",
    "h": "10101619111111", " ": "00000000000000", "-": "0000001f000000",
    "+": "0004041f040400", "|": "04040404040404", "/": "01010204081010",
    ".": "00000000000606", "?": "0e110102040004", ":": "00060000060000",
    "♠": "040e1f1f1b040e", "☘": "040e040e1f150e",
    "♥": "0a1f1f1f0e0400", "🔷": "040e0e1f0e0e04",
}
_SUITS = {SUIT_EMOJI[k][0]: rgb for k, rgb in {
    "s": (224, 228, 238), "c": (83, 205, 120), "d": (74, 162, 250), "h": (255, 97, 97),
}.items()}


@lru_cache(maxsize=96)
def _pixels(char):
    rows = bytes.fromhex(_ROWS.get(char, _ROWS["?"]))
    return [(2*x, 2*y) for y, row in enumerate(rows) for x in range(5) if row & (16 >> x)]


def _chunk(kind, payload):
    return (struct.pack(">I", len(payload)) + kind + payload
            + struct.pack(">I", zlib.crc32(kind + payload)))


class Canvas:
    def __init__(self, width, height, background):
        self.width, self.height = width, height
        self.palette = {background: 0}
        # The first byte of each scanline is the PNG 'no filter' selector.
        self.data = bytearray((width+1) * height)

    def rect(self, x, y, width, height, color):
        line = bytes([self.palette.setdefault(color, len(self.palette))]) * width
        stride = self.width+1
        offset = y*stride+x+1
        for row in range(offset, offset+height*stride, stride):
            self.data[row:row+width] = line

    def text(self, x, y, text, color, *, hand=False, centered=False, shadow=False):
        text = text.replace("\ufe0f", "").replace("—", "-")
        if not hand:
            text = text.upper()
        if centered:
            x -= (12*len(text)-2)//2
        stride = self.width+1
        for char in text:
            if 0 <= x <= self.width-10:
                ink = _SUITS.get(char, color)
                for shift, rgb in (((1, (0,0,0)), (0, ink)) if shadow else ((0, ink),)):
                    index = self.palette.setdefault(rgb, len(self.palette))
                    base = (y+shift)*stride + x+shift+1
                    for dx, dy in _pixels(char):
                        i = base+dy*stride+dx
                        self.data[i] = self.data[i+1] = index
                        self.data[i+stride] = self.data[i+stride+1] = index
            x += 12

    def png(self):
        header = struct.pack(">IIBBBBB", self.width, self.height, 8, 3, 0, 0, 0)
        palette = b"".join(bytes(rgb) for rgb in self.palette)
        return (b"\x89PNG\r\n\x1a\n" + _chunk(b"IHDR", header) + _chunk(b"PLTE", palette)
                + _chunk(b"IDAT", zlib.compress(self.data, 3)) + _chunk(b"IEND", b""))
