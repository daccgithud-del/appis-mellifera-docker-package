package com.apismellifera.repository;

import com.apismellifera.entity.Sample;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SampleRepository extends MongoRepository<Sample, String> {
    List<Sample> findByCreatedAt(String createdAt);
    boolean  existsByName(String name);
    List<Sample> findByEmailBeekeeper(String emailBeekeeper);
}
