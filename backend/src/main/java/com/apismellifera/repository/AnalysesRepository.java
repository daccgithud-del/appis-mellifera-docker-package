package com.apismellifera.repository;

import com.apismellifera.entity.Analyses;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AnalysesRepository extends MongoRepository<Analyses, String> {
}
