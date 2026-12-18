package com.apismellifera.configuration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
@ConfigurationProperties(prefix = "modelo")
public class ModelProperties {

    private boolean cachear = true;

    private Map<String, String> rutas = new HashMap<>();

    public boolean isCachear() {
        return cachear;
    }

    public void setCachear(boolean cachear) {
        this.cachear = cachear;
    }

    public Map<String, String> getRutas() {
        return rutas;
    }

    public void setRutas(Map<String, String> rutas) {
        this.rutas = rutas;
    }
}