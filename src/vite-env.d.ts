/// <reference types='vite/client' />

interface BarcodeDetectorOptions {
  formats?: string[]
}

interface BarcodeDetectorResult {
  rawValue: string
  format: string
}

declare class BarcodeDetector {
  constructor(options?: BarcodeDetectorOptions)
  static getSupportedFormats(): Promise<string[]>
  detect(source: CanvasImageSource | HTMLVideoElement): Promise<BarcodeDetectorResult[]>
}