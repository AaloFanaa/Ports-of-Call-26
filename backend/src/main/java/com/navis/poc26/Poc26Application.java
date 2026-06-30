package com.navis.poc26;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class Poc26Application {

    public static void main(String[] args) {
        SpringApplication.run(Poc26Application.class, args);
    }
}
