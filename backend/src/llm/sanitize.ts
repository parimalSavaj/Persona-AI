/**
 * Some models (reasoning-capable ones) occasionally emit a <thinking>...</thinking>
 * block inside the message content. That's internal reasoning and must never
 * reach the user. These helpers strip it for both full and streamed responses.
 */

const THINKING_BLOCK = /<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi;
const OPEN_TAG = /<think(?:ing)?>/i;

/** Strip complete thinking blocks from a full response. */
export function stripThinking(text: string): string {
  let out = text.replace(THINKING_BLOCK, "");
  // Drop any dangling, unclosed opening tag and everything after it.
  const open = out.search(OPEN_TAG);
  if (open !== -1) out = out.slice(0, open);
  return out.trimStart();
}

/**
 * Stateful filter for streaming. Accumulates raw chunks, computes the "clean"
 * text so far, and emits only the newly-stable portion. This handles thinking
 * tags that span chunk boundaries.
 */
export class ThinkingStreamFilter {
  private raw = "";
  private emitted = "";

  push(chunk: string): string {
    this.raw += chunk;
    return this.emitDelta(this.computeClean(this.raw, false));
  }

  /** Call once the stream ends to flush any held-back tail. */
  flush(): string {
    return this.emitDelta(this.computeClean(this.raw, true));
  }

  private emitDelta(clean: string): string {
    if (clean.startsWith(this.emitted)) {
      const delta = clean.slice(this.emitted.length);
      this.emitted = clean;
      return delta;
    }
    // Clean shrank (an opening tag appeared): nothing new to emit safely.
    return "";
  }

  private computeClean(text: string, final: boolean): string {
    let t = text.replace(THINKING_BLOCK, "");

    // Unclosed opening tag: drop it and everything after.
    const open = t.search(OPEN_TAG);
    if (open !== -1) t = t.slice(0, open);

    if (!final) {
      // Hold back a possible partial tag at the very end ("<", "<thi", ...)
      // until we know whether it becomes a real tag.
      const lastLt = t.lastIndexOf("<");
      if (lastLt !== -1 && !t.slice(lastLt).includes(">")) {
        t = t.slice(0, lastLt);
      }
    }

    return t.trimStart();
  }
}
