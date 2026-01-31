#!/usr/bin/env python3
"""
Generates simple PNG icons for the Persuasion Detector extension
Uses pure Python without external dependencies
"""

import zlib
import struct
import os

def create_png(width, height, rgba_data):
    """Create a PNG file from RGBA data"""
    def png_chunk(chunk_type, data):
        """Create a PNG chunk"""
        chunk_len = struct.pack('>I', len(data))
        chunk_crc = struct.pack('>I', zlib.crc32(chunk_type + data) & 0xffffffff)
        return chunk_len + chunk_type + data + chunk_crc

    # PNG signature
    signature = b'\x89PNG\r\n\x1a\n'

    # IHDR chunk
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    ihdr = png_chunk(b'IHDR', ihdr_data)

    # IDAT chunk (compressed image data)
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # Filter type: None
        for x in range(width):
            idx = (y * width + x) * 4
            raw_data += bytes(rgba_data[idx:idx+4])

    compressed = zlib.compress(raw_data, 9)
    idat = png_chunk(b'IDAT', compressed)

    # IEND chunk
    iend = png_chunk(b'IEND', b'')

    return signature + ihdr + idat + iend

def create_icon(size):
    """Create an icon with a magnifying glass design"""
    rgba_data = []

    center_x = size // 2 - size // 8
    center_y = size // 2 - size // 8
    radius = size // 3
    handle_width = size // 6

    # Colors
    purple = (102, 126, 234, 255)  # #667eea
    dark_purple = (118, 75, 162, 255)  # #764ba2
    white = (255, 255, 255, 255)
    transparent = (0, 0, 0, 0)

    for y in range(size):
        for x in range(size):
            # Distance from circle center
            dx = x - center_x
            dy = y - center_y
            dist = (dx * dx + dy * dy) ** 0.5

            # Handle position (diagonal from circle)
            handle_start_x = center_x + radius * 0.7
            handle_start_y = center_y + radius * 0.7
            handle_end_x = size - size // 8
            handle_end_y = size - size // 8

            # Check if point is on handle
            if x >= center_x + radius * 0.5 and y >= center_y + radius * 0.5:
                # Distance from handle line
                handle_dx = handle_end_x - handle_start_x
                handle_dy = handle_end_y - handle_start_y
                handle_len = (handle_dx * handle_dx + handle_dy * handle_dy) ** 0.5

                if handle_len > 0:
                    t = max(0, min(1, ((x - handle_start_x) * handle_dx + (y - handle_start_y) * handle_dy) / (handle_len * handle_len)))
                    closest_x = handle_start_x + t * handle_dx
                    closest_y = handle_start_y + t * handle_dy
                    handle_dist = ((x - closest_x) ** 2 + (y - closest_y) ** 2) ** 0.5

                    if handle_dist < handle_width / 2 and t > 0:
                        rgba_data.extend(dark_purple)
                        continue

            # Circle outline (ring)
            if abs(dist - radius) < size // 10:
                # Gradient effect
                gradient = (x + y) / (size * 2)
                r = int(purple[0] * (1 - gradient) + dark_purple[0] * gradient)
                g = int(purple[1] * (1 - gradient) + dark_purple[1] * gradient)
                b = int(purple[2] * (1 - gradient) + dark_purple[2] * gradient)
                rgba_data.extend([r, g, b, 255])
            # Inside circle (glass effect)
            elif dist < radius - size // 10:
                # Light blue/white tint for glass
                alpha = 180
                rgba_data.extend([220, 230, 255, alpha])
            else:
                rgba_data.extend(transparent)

    return rgba_data

def main():
    sizes = [16, 48, 128]
    icons_dir = os.path.dirname(os.path.abspath(__file__))
    icons_dir = os.path.join(icons_dir, 'icons')

    os.makedirs(icons_dir, exist_ok=True)

    for size in sizes:
        print(f"Generating {size}x{size} icon...")
        rgba_data = create_icon(size)
        png_data = create_png(size, size, rgba_data)

        filepath = os.path.join(icons_dir, f'icon{size}.png')
        with open(filepath, 'wb') as f:
            f.write(png_data)
        print(f"  Saved: {filepath}")

    print("\nDone! Icons generated successfully.")

if __name__ == '__main__':
    main()
