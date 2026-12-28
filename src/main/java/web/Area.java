package web;

import java.math.BigDecimal;

public final class Area {
    private Area() {}

    public static boolean isHit(Point point) {
        BigDecimal x = point.x();
        BigDecimal y = point.y();
        BigDecimal r = point.r();

        boolean sector = x.signum() >= 0 && y.signum() >= 0
                && x.pow(2).add(y.pow(2)).compareTo(r.pow(2)) <= 0;
        boolean triangle = x.signum() <= 0 && y.signum() >= 0
                && y.compareTo(x.add(r)) <= 0;
        boolean rectangle = x.signum() <= 0 && y.signum() <= 0
                && x.add(x).compareTo(r.negate()) >= 0 && y.compareTo(r.negate()) >= 0;

        return sector || triangle || rectangle;
    }
}
