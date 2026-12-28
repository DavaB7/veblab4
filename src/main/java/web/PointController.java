package web;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;

@Controller
public class PointController {
    private final History history;

    public PointController(History history) {
        this.history = history;
    }

    @GetMapping("/")
    public String stats(Model model) {
        model.addAttribute("stats", history.stats());
        return "stats";
    }

    @PostMapping("/clear")
    public String clear() {
        history.clear();
        return "redirect:/";
    }

    @GetMapping("/points")
    public String points(Model model) {
        model.addAttribute("graphLimit", Point.GRAPH_LIMIT);
        model.addAttribute("yValues", Point.Y_VALUES);
        model.addAttribute("radii", Point.RADII);
        model.addAttribute("rows", history.results());
        return "points";
    }

    @PostMapping("/points")
    public String checkForm(@RequestParam MultiValueMap<String, String> params, Model model) {
        long start = System.nanoTime();
        Point point = Point.fromForm(one(params, "x"), one(params, "y"), one(params, "r"));
        return check(point, start, model);
    }

    @PostMapping("/graph")
    public String checkGraph(@RequestParam MultiValueMap<String, String> params, Model model) {
        long start = System.nanoTime();
        Point point = Point.fromGraph(one(params, "x"), one(params, "y"), one(params, "r"));
        return check(point, start, model);
    }

    private String check(Point point, long start, Model model) {
        boolean hit = Area.isHit(point);
        Result result = new Result(point, hit, System.nanoTime() - start);
        model.addAttribute("rows", history.add(result));
        return "points :: results";
    }

    private static String one(MultiValueMap<String, String> params, String key) {
        if (params.get(key) == null || params.get(key).size() != 1) {
            throw new IllegalArgumentException("Укажите одно значение " + key.toUpperCase() + ".");
        }
        return params.getFirst(key);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    public String invalid(IllegalArgumentException error, HttpServletResponse response) {
        response.setContentType("text/plain;charset=UTF-8");
        return error.getMessage();
    }
}
