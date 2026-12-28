package web;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

public final class History {
    private final Deque<Result> rows = new ArrayDeque<>();
    private int hits;
    private Instant lastClear;

    public record Stats(int total, int hits, int misses, Instant lastClear) {}

    public synchronized Stats stats() {
        return new Stats(rows.size(), hits, rows.size() - hits, lastClear);
    }

    public synchronized List<Result> results() {
        return List.copyOf(rows);
    }

    public synchronized List<Result> add(Result result) {
        rows.addFirst(result);
        if (result.isHit()) hits++;
        return results();
    }

    public synchronized void clear() {
        rows.clear();
        hits = 0;
        lastClear = Instant.now();
    }
}
