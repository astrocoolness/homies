declare module "gifenc" {
  export type GifPalette = Array<[number, number, number] | [number, number, number, number]>;

  const gifenc: {
    GIFEncoder: () => {
      writeFrame(
        index: Uint8Array,
        width: number,
        height: number,
        opts?: { palette?: GifPalette; delay?: number; repeat?: number },
      ): void;
      finish(): void;
      bytes(): Uint8Array;
    };
    quantize: (
      rgba: Uint8Array | Uint8ClampedArray,
      maxColors: number,
      options?: { format?: "rgb565" | "rgb444" | "rgba4444" },
    ) => GifPalette;
    applyPalette: (
      rgba: Uint8Array | Uint8ClampedArray,
      palette: GifPalette,
      format?: "rgb565" | "rgb444" | "rgba4444",
    ) => Uint8Array;
  };

  export default gifenc;
}

declare module "pngjs" {
  class PNG {
    width: number;
    height: number;
    data: Buffer;
    constructor(options?: { width?: number; height?: number });
    static sync: {
      read(buffer: Buffer): PNG;
      write(png: PNG): Buffer;
    };
  }

  const pngjs: { PNG: typeof PNG };
  export default pngjs;
}
