package org.multicardiox.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
/**
 * The main class that starts the backend application using Spring Boot.
 */
public class BackEndApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackEndApplication.class, args);
		System.out.println("BackEndApplication started successfully.");
	}

}
