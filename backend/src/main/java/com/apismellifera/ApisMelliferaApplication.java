package com.apismellifera;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication()
@EnableMongoAuditing(auditorAwareRef = "auditorAwareImpl")
public class ApisMelliferaApplication {

	public static void main(String[] args) {
		SpringApplication.run(ApisMelliferaApplication.class, args);
	}

}
