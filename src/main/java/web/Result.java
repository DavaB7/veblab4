package web;

import java.time.Instant;
import java.util.Locale;

public final class Result {
    private final Point point;
    private final boolean hit;
    private final Instant timestamp;
    private final long elapsedNanos;

    public Result(Point point, boolean hit, long elapsedNanos) {
        this.point = point;
        this.hit = hit;
        this.timestamp = Instant.now();
        this.elapsedNanos = elapsedNanos;
    }

    public String getX() {
        return point.x().toPlainString();
    }

    public String getY() {
        return point.y().toPlainString();
    }

    public String getR() {
        return point.r().toPlainString();
    }

    public boolean isHit() {
        return hit;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public String getDuration() {
        return String.format(Locale.ROOT, "%.3f", elapsedNanos / 1_000_000.0);
    }
}
