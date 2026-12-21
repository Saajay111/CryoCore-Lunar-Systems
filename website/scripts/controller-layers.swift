// Cuts the surface-controller reference render into transparent layers for the scroll animation.
// Nothing is redrawn: every layer is pixels from the reference, keyed off its flat navy backdrop.
//
// Usage (from website/):
//   sips -z 1536 1536 assets/controller/reference.png --out /tmp/big.png
//   swiftc -O scripts/controller-layers.swift -o /tmp/layers && /tmp/layers /tmp/big.png <outDir>
//   then: cwebp -q 90 -alpha_q 100 <outDir>/<name>.png -o public/controller/<name>.webp
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil)!
let image = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let W = image.width, H = image.height
let space = CGColorSpace(name: CGColorSpace.sRGB)!
let info = CGImageAlphaInfo.premultipliedLast.rawValue
var px = [UInt8](repeating: 0, count: W * H * 4)
px.withUnsafeMutableBytes { b in
    CGContext(data: b.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: space, bitmapInfo: info)!
        .draw(image, in: CGRect(x: 0, y: 0, width: W, height: H))
}

typealias P = (Double, Double)
/// Top-left-origin mask of a set of polygons.
func mask(_ polys: [[P]]) -> [UInt8] {
    var m = [UInt8](repeating: 0, count: W * H)
    m.withUnsafeMutableBytes { b in
        let c = CGContext(data: b.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W,
                          space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)!
        c.translateBy(x: 0, y: CGFloat(H)); c.scaleBy(x: 1, y: -1)
        c.setFillColor(gray: 1, alpha: 1)
        for poly in polys {
            c.move(to: CGPoint(x: poly[0].0, y: poly[0].1))
            for p in poly.dropFirst() { c.addLine(to: CGPoint(x: p.0, y: p.1)) }
            c.closePath(); c.fillPath()
        }
    }
    return m
}
func rect(_ x0: Double, _ y0: Double, _ x1: Double, _ y1: Double) -> [P] { [(x0, y0), (x1, y0), (x1, y1), (x0, y1)] }
func disc(_ x: Double, _ y: Double, _ r: Double) -> [P] {
    var out: [P] = []
    for k in 0..<16 { let t: Double = Double(k) * Double.pi / 8.0; let px: Double = x + r * cos(t); let py: Double = y + r * sin(t); out.append((px, py)) }
    return out
}
/// Polygon given in the coordinates of an inspection crop.
func at(_ dx: Double, _ dy: Double, _ p: [P]) -> [P] { p.map { ($0.0 + dx, $0.1 + dy) } }

let screws = [rect(375, 105, 432, 255), rect(538, 20, 592, 162), rect(1078, 105, 1134, 222), rect(940, 286, 998, 394)]
let nuts = [disc(405, 475, 30), disc(567, 449, 30), disc(559, 560, 31), disc(496, 630, 31), disc(945, 598, 31), disc(1098, 465, 30)]
let lid = [rect(360, 100, 1200, 540)]
let electronics = [at(160, 420, [(140, 560), (150, 390), (230, 265), (350, 225), (378, 180), (400, 140), (465, 110), (620, 175), (705, 250), (740, 205), (830, 210), (875, 300), (880, 340), (985, 395), (955, 490), (900, 530), (890, 645), (840, 650), (575, 590), (575, 565), (505, 565), (490, 610), (420, 600), (405, 565), (330, 565), (310, 660), (265, 665), (240, 560), (185, 540)]),
    [(545, 635), (420, 648), (355, 700), (300, 790), (290, 860), (310, 930), (350, 990), (420, 1075), (470, 1060), (415, 990), (385, 930), (360, 860), (362, 800), (395, 740), (450, 690), (545, 672)]]
let boxOutline = [at(160, 800, [(125, 405), (130, 370), (245, 270), (262, 248), (338, 168), (492, 188), (500, 140), (590, 140), (640, 205), (942, 276), (940, 505), (790, 656), (203, 505), (203, 385), (150, 410)])]
let boxFront = [at(160, 800, [(200, 338), (245, 306), (778, 428), (868, 274), (942, 278), (940, 505), (790, 656), (203, 505)])]
let extras: [(String, [[P]])] = [
    ("plug", [at(160, 800, [(0, 195), (185, 250), (170, 315), (0, 290)])]),
    ("clamp", [at(160, 800, [(0, 320), (130, 325), (125, 455), (0, 460)])]),
    ("usb", [rect(1052, 1270, 1536, 1360)]),
    ("tether", [at(160, 800, [(884, 195), (1376, 200), (1376, 330), (940, 300), (884, 262)])]),
]

// Matte: distance from the navy backdrop
let bg: [Float] = [9, 11, 66]
var alpha = [Float](repeating: 0, count: W * H)
for i in 0..<(W * H) {
    var d: Float = 0
    for k in 0..<3 { let e = Float(px[i * 4 + k]) - bg[k]; d += e * e }
    let t = min(1, max(0, (d.squareRoot() - 15) / 20))
    alpha[i] = t * t * (3 - 2 * t)
}

// Cables run off the edge of the reference: fade their ends instead of leaving a hard cut
for y in 0..<H { for x in 0..<W {
    let fade = min(Float(1), min(Float(x - 160) / 60, Float(1530 - x) / 130))
    if (y > 990 && y < 1370) && fade < 1 { alpha[y * W + x] *= max(0, fade) }
} }

/// The fourth screw sits over the lid: fill the lid behind it from the pixels on either side.
var lidPx = px, lidAlpha = alpha
for y in 286..<394 {
    let a = 932, b = 1006
    for x in (a + 1)..<b {
        let f = Float(x - a) / Float(b - a)
        for k in 0..<3 { lidPx[(y * W + x) * 4 + k] = UInt8(Float(px[(y * W + a) * 4 + k]) * (1 - f) + Float(px[(y * W + b) * 4 + k]) * f) }
        lidAlpha[y * W + x] = alpha[y * W + a] * (1 - f) + alpha[y * W + b] * f
    }
}

var manifest: [String] = []
func write(_ name: String, _ include: [[P]], minus: [[P]] = [], from: [UInt8]? = nil, matte: [Float]? = nil) {
    let m = mask(include), x = mask(minus.isEmpty ? [rect(-9, -9, -8, -8)] : minus)
    let p = from ?? px, al = matte ?? alpha
    var out = [UInt8](repeating: 0, count: W * H * 4)
    var minX = W, minY = H, maxX = 0, maxY = 0
    for i in 0..<(W * H) {
        let a = al[i] * Float(m[i]) / 255 * (1 - Float(x[i]) / 255)
        if a < 0.02 { continue }
        for k in 0..<3 {
            let c = Float(p[i * 4 + k])
            let f = a > 0.97 ? c : min(255, max(0, (c - (1 - a) * bg[k]) / max(a, 0.3)))
            out[i * 4 + k] = UInt8(f * a + 0.5)
        }
        out[i * 4 + 3] = UInt8(a * 255 + 0.5)
        minX = min(minX, i % W); maxX = max(maxX, i % W); minY = min(minY, i / W); maxY = max(maxY, i / W)
    }
    let full = out.withUnsafeMutableBytes { b in
        CGContext(data: b.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: space, bitmapInfo: info)!.makeImage()!
    }
    let cut = full.cropping(to: CGRect(x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1))!
    let url = URL(fileURLWithPath: args[2]).appendingPathComponent("\(name).png")
    let d = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(d, cut, nil); CGImageDestinationFinalize(d)
    manifest.append("  \(name): [\(minX), \(minY), \(cut.width), \(cut.height)],")
}

write("box", boxOutline)
write("electronics", electronics, minus: nuts)
write("boxfront", boxFront)
write("lid", lid, minus: screws.dropLast() + nuts, from: lidPx, matte: lidAlpha)
for (i, s) in screws.enumerated() { write("screw\(i + 1)", [s]) }
for (i, n) in nuts.enumerated() { write("nut\(i + 1)", [n]) }
for (name, polys) in extras { write(name, polys) }
print("{\n" + manifest.joined(separator: "\n") + "\n}")

