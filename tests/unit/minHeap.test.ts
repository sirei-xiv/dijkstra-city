import { describe, expect, it } from "vitest";
import { MinHeap } from "@/engine/heap/MinHeap";
import type { HeapSubEvent } from "@/engine/types";

describe("MinHeap (Manual Binary Min-Heap)", () => {
  it("inserts elements and maintains the min-heap invariant after every operation", () => {
    const events: HeapSubEvent[] = [];
    const heap = new MinHeap((e) => events.push(e));

    const inputs: Array<[string, number]> = [
      ["a", 10],
      ["b", 4],
      ["c", 15],
      ["d", 2],
      ["e", 7],
      ["f", 1],
    ];

    for (const [id, priority] of inputs) {
      heap.insert(id, priority);
      expect(heap.isValidMinHeap()).toBe(true);
    }

    expect(heap.size()).toBe(6);
    expect(heap.peek()).toEqual({ nodeId: "f", priority: 1 });
    expect(events.some((e) => e.subEventType === "HEAP_INSERT")).toBe(true);
    expect(events.some((e) => e.subEventType === "HEAP_SWAP")).toBe(true);
  });

  it("extracts elements strictly in non-decreasing priority order", () => {
    const heap = new MinHeap();
    heap.insert("x", 9);
    heap.insert("y", 3);
    heap.insert("z", 5);
    heap.insert("w", 3);
    heap.insert("v", 1);

    const extracted: Array<{ nodeId: string; priority: number }> = [];
    while (!heap.isEmpty()) {
      const min = heap.extractMin();
      expect(min).toBeDefined();
      extracted.push(min!);
      expect(heap.isValidMinHeap()).toBe(true);
    }

    expect(extracted.map((e) => e.priority)).toEqual([1, 3, 3, 5, 9]);
    // Deterministic tie-breaking by nodeId: w < y
    expect(extracted[1].nodeId).toBe("w");
    expect(extracted[2].nodeId).toBe("y");
    expect(heap.extractMin()).toBeUndefined();
  });

  it("supports decreaseKey with heapifyUp and emits before/after snapshots", () => {
    const events: HeapSubEvent[] = [];
    const heap = new MinHeap((e) => events.push(e));

    heap.insert("a", 10);
    heap.insert("b", 20);
    heap.insert("c", 30);
    heap.insert("d", 40);

    const beforeDecrease = heap.toArray();
    const changed = heap.decreaseKey("d", 5);

    expect(changed).toBe(true);
    expect(heap.isValidMinHeap()).toBe(true);
    expect(heap.peek()).toEqual({ nodeId: "d", priority: 5 });

    // Attempting to increase priority must return false
    expect(heap.decreaseKey("d", 12)).toBe(false);

    const dkEvent = events.find((e) => e.subEventType === "HEAP_DECREASE_KEY");
    expect(dkEvent).toBeDefined();
    expect(dkEvent!.heapBefore).toEqual(beforeDecrease);
    expect(dkEvent!.previousPriority).toBe(40);
    expect(dkEvent!.priority).toBe(5);
    expect(heap.getSwapCount()).toBeGreaterThan(0);
  });

  it("handles heapifyDown properly after extractMin", () => {
    const events: HeapSubEvent[] = [];
    const heap = new MinHeap((e) => events.push(e));

    heap.insert("n1", 1);
    heap.insert("n2", 5);
    heap.insert("n3", 2);
    heap.insert("n4", 9);
    heap.insert("n5", 8);
    heap.insert("n6", 6);

    const min = heap.extractMin();
    expect(min).toEqual({ nodeId: "n1", priority: 1 });
    expect(heap.isValidMinHeap()).toBe(true);
    expect(heap.peek()).toEqual({ nodeId: "n3", priority: 2 });

    const extractEvt = events.find((e) => e.subEventType === "HEAP_EXTRACT_MIN");
    expect(extractEvt).toBeDefined();
    expect(extractEvt!.heapBefore.length).toBe(6);
    expect(extractEvt!.heapAfter.length).toBe(5);
  });
});
