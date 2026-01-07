package com.pucminas.ti.lumen;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
@ComponentScan(basePackages = "com.pucminas.ti.lumen")
public class LumenApplication {

	public static void main(String[] args) {
		SpringApplication.run(LumenApplication.class, args);
	}

}
