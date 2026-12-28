package in.smartplay;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
@RestController
public class Learning {
    public static void main(String[] args) {
        SpringApplication.run(Learning.class, args);
    }
    @GetMapping("/health")
    String health() { return "ok"; }
}
