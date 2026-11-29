import type {
  HeapEntry,
  HeapOperationType,
  HeapSubEvent,
} from "../types";

export type HeapEventListener = (event: HeapSubEvent) => void;

/**
 * Manual Binary Min-Heap implementation in pure TypeScript (zero external libraries).
 * Maintains an internal index map for O(log V) decreaseKey operations and emits
 * granular sub-events with before/after snapshots for the Heap Visualizer.
 */
export class MinHeap {
  private heap: HeapEntry[] = [];
  private indexMap: Map<string, number> = new Map();
  private listener?: HeapEventListener;
  private totalSwaps = 0;
  private totalOperations = 0;

  constructor(listener?: HeapEventListener) {
    this.listener = listener;
  }

  public setListener(listener?: HeapEventListener): void {
    this.listener = listener;
  }

  public size(): number {
    return this.heap.length;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  public peek(): HeapEntry | undefined {
    return this.heap[0] ? { ...this.heap[0] } : undefined;
  }

  public has(nodeId: string): boolean {
    return this.indexMap.has(nodeId);
  }

  public getIndex(nodeId: string): number {
    const idx = this.indexMap.get(nodeId);
    return idx === undefined ? -1 : idx;
  }

  public getSwapCount(): number {
    return this.totalSwaps;
  }

  public getOperationCount(): number {
    return this.totalOperations;
  }

  public toArray(): HeapEntry[] {
    return this.heap.map((item) => ({ ...item }));
  }

  /**
   * Verifies both the binary min-heap invariant and indexMap consistency.
   */
  public isValidMinHeap(): boolean {
    if (this.indexMap.size !== this.heap.length) return false;
    for (let i = 0; i < this.heap.length; i++) {
      if (this.indexMap.get(this.heap[i].nodeId) !== i) return false;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < this.heap.length && this.heap[i].priority > this.heap[left].priority) {
        return false;
      }
      if (right < this.heap.length && this.heap[i].priority > this.heap[right].priority) {
        return false;
      }
    }
    return true;
  }

  public insert(nodeId: string, priority: number): void {
    if (this.indexMap.has(nodeId)) {
      const idx = this.indexMap.get(nodeId)!;
      if (priority < this.heap[idx].priority) {
        this.decreaseKey(nodeId, priority);
      }
      return;
    }

    this.totalOperations++;
    const heapBefore = this.toArray();
    const entry: HeapEntry = { nodeId, priority };
    this.heap.push(entry);
    const insertedIndex = this.heap.length - 1;
    this.indexMap.set(nodeId, insertedIndex);
    const heapAfter = this.toArray();

    this.emit({
      subEventType: "HEAP_INSERT",
      operation: "insert",
      nodeId,
      priority,
      activeIndex: insertedIndex,
      parentIndex: insertedIndex > 0 ? Math.floor((insertedIndex - 1) / 2) : undefined,
      swapCount: this.totalSwaps,
      heapBefore,
      heapAfter,
      message: `Insertion de (${nodeId}, ${priority}) dans le tas à l'indice [${insertedIndex}].`,
    });

    if (insertedIndex > 0) {
      this.heapifyUp(insertedIndex, "insert");
    }
  }

  public extractMin(): HeapEntry | undefined {
    if (this.heap.length === 0) return undefined;

    this.totalOperations++;
    const heapBefore = this.toArray();
    const min = { ...this.heap[0] };
    this.indexMap.delete(min.nodeId);

    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.indexMap.set(last.nodeId, 0);
    }

    const heapAfter = this.toArray();
    this.emit({
      subEventType: "HEAP_EXTRACT_MIN",
      operation: "extractMin",
      nodeId: min.nodeId,
      priority: min.priority,
      activeIndex: 0,
      childIndices: this.getChildIndices(0),
      swapCount: this.totalSwaps,
      heapBefore,
      heapAfter,
      message:
        this.heap.length > 0
          ? `Extraction du minimum (${min.nodeId}, ${min.priority}) à la racine [0] ; (${last.nodeId}, ${last.priority}) remplace la racine.`
          : `Extraction du dernier élément (${min.nodeId}, ${min.priority}) ; le tas est maintenant vide.`,
    });

    if (this.heap.length > 1) {
      this.heapifyDown(0, "extractMin");
    }

    return min;
  }

  public decreaseKey(nodeId: string, newPriority: number): boolean {
    const idx = this.indexMap.get(nodeId);
    if (idx === undefined) return false;
    const prevPriority = this.heap[idx].priority;
    if (newPriority >= prevPriority) return false;

    this.totalOperations++;
    const heapBefore = this.toArray();
    this.heap[idx] = { nodeId, priority: newPriority };
    const heapAfter = this.toArray();

    this.emit({
      subEventType: "HEAP_DECREASE_KEY",
      operation: "decreaseKey",
      nodeId,
      priority: newPriority,
      previousPriority: prevPriority,
      activeIndex: idx,
      parentIndex: idx > 0 ? Math.floor((idx - 1) / 2) : undefined,
      swapCount: this.totalSwaps,
      heapBefore,
      heapAfter,
      message: `DecreaseKey sur ${nodeId} à l'indice [${idx}] : priorité abaissée de ${prevPriority} à ${newPriority}.`,
    });

    if (idx > 0) {
      this.heapifyUp(idx, "decreaseKey");
    }
    return true;
  }

  public heapifyUp(startIndex: number, origin: HeapOperationType = "heapifyUp"): void {
    let index = startIndex;
    while (index > 0) {
      const parentIdx = Math.floor((index - 1) / 2);
      const current = this.heap[index];
      const parent = this.heap[parentIdx];
      const snapshot = this.toArray();

      this.emit({
        subEventType: "HEAP_COMPARE",
        operation: "heapifyUp",
        nodeId: current.nodeId,
        priority: current.priority,
        activeIndex: index,
        parentIndex: parentIdx,
        swapCount: this.totalSwaps,
        heapBefore: snapshot,
        heapAfter: snapshot,
        message: `HeapifyUp (${origin}) : comparaison de ${current.nodeId} (${current.priority}) [${index}] avec son parent ${parent.nodeId} (${parent.priority}) [${parentIdx}].`,
      });

      if (this.isLess(current, parent)) {
        const heapBefore = this.toArray();
        this.swap(index, parentIdx);
        this.totalSwaps++;
        const heapAfter = this.toArray();

        this.emit({
          subEventType: "HEAP_SWAP",
          operation: "heapifyUp",
          nodeId: current.nodeId,
          priority: current.priority,
          activeIndex: parentIdx,
          parentIndex: parentIdx > 0 ? Math.floor((parentIdx - 1) / 2) : undefined,
          swappedIndices: [index, parentIdx],
          swapCount: this.totalSwaps,
          heapBefore,
          heapAfter,
          message: `Échange parent-enfant : ${current.nodeId} (${current.priority}) monte à l'indice [${parentIdx}], ${parent.nodeId} (${parent.priority}) descend à [${index}].`,
        });

        index = parentIdx;
      } else {
        this.emit({
          subEventType: "HEAP_NO_SWAP",
          operation: "heapifyUp",
          nodeId: current.nodeId,
          priority: current.priority,
          activeIndex: index,
          parentIndex: parentIdx,
          swapCount: this.totalSwaps,
          heapBefore: snapshot,
          heapAfter: snapshot,
          message: `Propriété du tas minimum respectée : ${current.nodeId} (${current.priority}) ≥ parent ${parent.nodeId} (${parent.priority}).`,
        });
        break;
      }
    }
  }

  public heapifyDown(startIndex: number, origin: HeapOperationType = "heapifyDown"): void {
    let index = startIndex;
    const length = this.heap.length;

    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;
      const childIndices = this.getChildIndices(index);

      if (childIndices.length === 0) break;

      const current = this.heap[index];
      if (left < length && this.isLess(this.heap[left], this.heap[smallest])) {
        smallest = left;
      }
      if (right < length && this.isLess(this.heap[right], this.heap[smallest])) {
        smallest = right;
      }

      const snapshot = this.toArray();
      const childrenDesc = childIndices
        .map((c) => `${this.heap[c].nodeId}(${this.heap[c].priority})[${c}]`)
        .join(" et ");

      this.emit({
        subEventType: "HEAP_COMPARE",
        operation: "heapifyDown",
        nodeId: current.nodeId,
        priority: current.priority,
        activeIndex: index,
        childIndices,
        swapCount: this.totalSwaps,
        heapBefore: snapshot,
        heapAfter: snapshot,
        message: `HeapifyDown (${origin}) : comparaison de ${current.nodeId} (${current.priority}) [${index}] avec ses enfants ${childrenDesc}.`,
      });

      if (smallest !== index) {
        const chosen = this.heap[smallest];
        const heapBefore = this.toArray();
        this.swap(index, smallest);
        this.totalSwaps++;
        const heapAfter = this.toArray();

        this.emit({
          subEventType: "HEAP_SWAP",
          operation: "heapifyDown",
          nodeId: current.nodeId,
          priority: current.priority,
          activeIndex: smallest,
          parentIndex: index,
          childIndices: this.getChildIndices(smallest),
          swappedIndices: [index, smallest],
          swapCount: this.totalSwaps,
          heapBefore,
          heapAfter,
          message: `Échange descente : ${chosen.nodeId} (${chosen.priority}) remonte à [${index}], ${current.nodeId} (${current.priority}) descend à [${smallest}].`,
        });

        index = smallest;
      } else {
        this.emit({
          subEventType: "HEAP_NO_SWAP",
          operation: "heapifyDown",
          nodeId: current.nodeId,
          priority: current.priority,
          activeIndex: index,
          childIndices,
          swapCount: this.totalSwaps,
          heapBefore: snapshot,
          heapAfter: snapshot,
          message: `Propriété du tas minimum rétablie à l'indice [${index}] pour ${current.nodeId} (${current.priority}).`,
        });
        break;
      }
    }
  }

  private getChildIndices(index: number): number[] {
    const indices: number[] = [];
    const left = 2 * index + 1;
    const right = 2 * index + 2;
    if (left < this.heap.length) indices.push(left);
    if (right < this.heap.length) indices.push(right);
    return indices;
  }

  private isLess(a: HeapEntry, b: HeapEntry): boolean {
    if (a.priority !== b.priority) return a.priority < b.priority;
    return a.nodeId.localeCompare(b.nodeId) < 0;
  }

  private swap(i: number, j: number): void {
    const tmp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = tmp;
    this.indexMap.set(this.heap[i].nodeId, i);
    this.indexMap.set(this.heap[j].nodeId, j);
  }

  private emit(event: HeapSubEvent): void {
    if (this.listener) {
      this.listener(event);
    }
  }
}
