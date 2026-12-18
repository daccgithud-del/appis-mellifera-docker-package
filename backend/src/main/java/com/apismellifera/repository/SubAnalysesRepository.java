package com.apismellifera.repository;

import com.apismellifera.entity.SubAnalyses;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SubAnalysesRepository extends MongoRepository<SubAnalyses, String> {
}
