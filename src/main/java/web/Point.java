package web;

import java.math.BigDecimal;
import java.util.List;
import java.util.regex.Pattern;

public record Point(BigDecimal x, BigDecimal y, BigDecimal r) {
    public static final List<String> Y_VALUES = List.of("-3", "-2", "-1", "0", "1", "2", "3", "4", "5");
    public static final List<String> RADII = List.of("1", "2", "3", "4", "5");
    public static final BigDecimal GRAPH_LIMIT = BigDecimal.valueOf(5);
    private static final Pattern DECIMAL = Pattern.compile("-?[0-9]+(?:\\.[0-9]+)?");

    public static Point fromForm(String xText, String yText, String rText) {
        BigDecimal x = number(xText, "X");
        if (x.compareTo(BigDecimal.valueOf(-3)) <= 0 || x.compareTo(BigDecimal.valueOf(5)) >= 0) {
            throw new IllegalArgumentException("X должен быть строго между −3 и 5.");
        }
        if (yText == null || !Y_VALUES.contains(yText)) {
            throw new IllegalArgumentException("Выберите одно значение Y от −3 до 5.");
        }
        return new Point(x, new BigDecimal(yText), radius(rText));
    }

    // На графике возможны дробные координаты и точки за пределами полей формы.
    public static Point fromGraph(String xText, String yText, String rText) {
        BigDecimal x = number(xText, "X");
        BigDecimal y = number(yText, "Y");
        if (x.abs().max(y.abs()).compareTo(GRAPH_LIMIT) > 0) {
            throw new IllegalArgumentException("Координаты на графике должны быть от −5 до 5.");
        }
        return new Point(x, y, radius(rText));
    }

    private static BigDecimal radius(String text) {
        if (text == null || !RADII.contains(text)) {
            throw new IllegalArgumentException("Выберите целый радиус от 1 до 5.");
        }
        return new BigDecimal(text);
    }

    private static BigDecimal number(String raw, String name) {
        String text = raw == null ? "" : raw.strip().replace(',', '.').replace('−', '-');
        if (text.length() > 32 || !DECIMAL.matcher(text).matches()) {
            throw new IllegalArgumentException("Введите число в поле " + name + ".");
        }
        return new BigDecimal(text).stripTrailingZeros();
    }
}
