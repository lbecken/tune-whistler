// Saving and sharing files. On iPhone the share sheet is the natural way to save to Files,
// AirDrop to a Mac, or open in GarageBand/MuseScore; elsewhere we download.

export async function shareOrDownload(blob: Blob, name: string, title: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  return shareOrDownloadFiles([new File([blob], name, { type: blob.type || 'application/octet-stream' })], title);
}

/** Several files in one share sheet where possible; otherwise one download each. */
export async function shareOrDownloadFiles(files: File[], title: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  if (coarse && nav.share && nav.canShare?.({ files })) {
    try {
      await nav.share({ files, title });
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
      // fall through to download
    }
  }
  download(files[0]);
  // Browsers drop rapid back-to-back downloads; space the rest out.
  files.slice(1).forEach((file, i) => setTimeout(() => download(file), (i + 1) * 400));
  return 'downloaded';
}

function download(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
