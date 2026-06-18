package com.example.backend.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.MapPropertySource;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class DotenvInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        Path dotenvPath = Paths.get(".env");
        if (!Files.exists(dotenvPath)) {
            // Check parent directory in case the user started from inside backend/
            dotenvPath = Paths.get("../.env");
        }

        if (Files.exists(dotenvPath)) {
            try {
                List<String> lines = Files.readAllLines(dotenvPath);
                Map<String, Object> dotenvProps = new HashMap<>();
                for (String line : lines) {
                    line = line.trim();
                    if (line.isEmpty() || line.startsWith("#")) continue;
                    int eqIndex = line.indexOf('=');
                    if (eqIndex > 0) {
                        String key = line.substring(0, eqIndex).trim();
                        String val = line.substring(eqIndex + 1).trim();
                        
                        // Strip quotes if present
                        if (val.startsWith("\"") && val.endsWith("\"") && val.length() >= 2) {
                            val = val.substring(1, val.length() - 1);
                        } else if (val.startsWith("'") && val.endsWith("'") && val.length() >= 2) {
                            val = val.substring(1, val.length() - 1);
                        }
                        dotenvProps.put(key, val);
                    }
                }
                applicationContext.getEnvironment().getPropertySources().addFirst(
                    new MapPropertySource("dotenvProperties", dotenvProps)
                );
                System.out.println("Loaded environment variables from: " + dotenvPath.toAbsolutePath().normalize());
            } catch (IOException e) {
                System.err.println("Failed to read .env file: " + e.getMessage());
            }
        } else {
            System.out.println("No .env file found. Falling back to system environment variables.");
        }
    }
}
