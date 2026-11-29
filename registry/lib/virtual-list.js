// Virtualised list on Sciter's native `behavior: virtual-list` (a sliding window of DOM rows).
// Only the rows the behaviour asks for exist in the DOM, so a 10,000-row list costs about the same as
// an 80-row one. The engine owns the window (vlist.firstBufferIndex) and sends `contentrequired` while
// scrolling; render() re-creates the rows of the current window, so Reactor parents can re-render us.
//
//   <VirtualList count={rows.length} renderItem={(i) => <div key={i}>{rows[i]}</div>} class="h-80" />
//   list.scrollToIndex(i)      bring row i into view (keyboard navigation)
//   bottom                     start at the end and stay pinned there (chat logs)
//
// A change of `count` restarts the window (at the top, or the end with `bottom`). The behaviour then asks
// for rows in chunks of 50 as the viewport fills.
//
// Rows need a stable `key` (the index or an id). Sciter: give the element a fixed height (h-* or flex-1
// in a sized column). With only max-h-* it starts empty and collapses to 0, so the behaviour never asks
// for rows. For short lists render the rows plainly instead.
import { cn, rest, on, takeClass } from "@/lib/utils.js";

const CHUNK = 50;

export class VirtualList extends Element {
  #count = -1;
  #restart = true;

  this(props = {}) {
    takeClass(this, props);
    this.props = props;
    const count = props.count | 0;
    if (count !== this.#count) this.#restart = true;
    this.#count = count;
  }

  #row(i) { return this.props.renderItem?.(i); }
  #rows(from, to) { const out = []; for (let i = from; i < to; i++) out.push(this.#row(i)); return out; }

  /** The rows of the current window (the engine owns which window that is). */
  render() {
    const count = this.props.count | 0;
    if (this.#restart) {
      // new data size: render nothing and let the behaviour request the first window (it then knows
      // the totals from morebefore/moreafter). Rows rendered by Reactor would not tell it.
      this.#restart = false;
      this.post(() => this.vlist?.navigateTo(on(this.props.bottom) ? "end" : "start"));
      return this.#shell([]);
    }
    const v = this.vlist;
    const first = v ? Math.min(v.firstBufferIndex | 0, count) : 0;
    const last = Math.min(count, first + this.children.length);
    return this.#shell(this.#rows(first, last));
  }
  #shell(rows) {
    return <div data-slot="virtual-list" class={cn("overflow-y-auto", this.userClass)}
      style={`behavior: virtual-list; flow: vertical;${on(this.props.bottom) ? " vertical-align: bottom;" : ""}${this.props.style || ""}`}
      {...rest(this.props, "count", "renderItem", "bottom", "style")}>{rows}</div>;
  }

  ["on contentrequired"](evt) {
    const count = this.props.count | 0;
    let { where, start, length } = evt.data;
    // the first request after a restart comes before any row exists, and asks for one row per pixel of
    // height; the behaviour asks again while the viewport is not full, so a chunk at a time is enough
    length = Math.min(length, CHUNK);
    if (where > 0) {          // scrolling down: append after the window
      const s = start ?? 0, e = Math.min(count, s + length);
      this.append(this.#rows(s, e));
      evt.data = { moreafter: count - e };
    } else if (where < 0) {   // scrolling up: prepend before it
      const e = (start ?? count - 1) + 1, s = Math.max(0, e - length);
      this.prepend(this.#rows(s, e));
      evt.data = { morebefore: s };
    } else {                  // jump: replace the window
      const s = Math.max(0, Math.min(start, count)), e = Math.min(count, s + length);
      this.patch(this.#rows(s, e));
      evt.data = { morebefore: s, moreafter: count - e };
    }
    return true;
  }

  get firstIndex() { return this.vlist?.firstBufferIndex | 0; }
  /** The DOM row for index i, if it is in the window. */
  rowAt(i) { const k = i - this.firstIndex; return k >= 0 && k < this.children.length ? this.children[k] : null; }
  /** The index of a row element. */
  indexOf(el) { return this.firstIndex + el.elementIndex; }

  /** Scroll so that row i is visible, and return its element. */
  scrollToIndex(i) {
    const count = this.props.count | 0;
    if (i < 0 || i >= count) return null;
    let row = this.rowAt(i);
    if (!row) { this.vlist?.navigateTo(i); row = this.rowAt(i); }  // outside the window: jump (synchronous)
    else this.vlist?.advanceTo(i);                                   // inside it: scroll within the list
    return row;
  }
}
